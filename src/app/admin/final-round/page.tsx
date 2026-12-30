"use client";

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Check, CheckCircle2, Pause, Play, Plus, Search, Smartphone, Trash2 } from 'lucide-react';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import ConfirmModal from '@/components/admin/ConfirmModal';
import { useStudio, Track } from '@/components/admin/StudioProvider';
import { useAudioControls } from '@/components/audio/AudioProvider';
import { useFlash } from '@/hooks/useFlash';
import { adminDb } from '@/lib/admin-db';
import { APP_DANCES, AppDance, appDance, danceCounts, pickerTracks } from '@/utils/finalRound';
import { formatDuration } from '@/utils/format';

type Playlist = { id: string; name: string; active: boolean; tracks: Set<string> };
const PAGE = 1000; // the server returns at most this many rows at once
const SHOWN = 100;

const loadPlaylists = async (): Promise<Playlist[]> => {
  const lists = await adminDb.from('fr_playlists').select('id,name,active').order('created_at');
  if (lists.error) throw new Error(lists.error.message);
  const byId = new Map<string, Playlist>((lists.data || []).map((p: Omit<Playlist, 'tracks'>) => [p.id, { ...p, tracks: new Set<string>() }]));
  for (let from = 0; ; from += PAGE) {
    const rows = await adminDb.from('fr_playlist_tracks').select('playlist_id,track_id')
      .order('playlist_id').order('track_id').range(from, from + PAGE - 1);
    if (rows.error) throw new Error(rows.error.message);
    for (const r of rows.data || []) byId.get(r.playlist_id)?.tracks.add(r.track_id);
    if ((rows.data || []).length < PAGE) break;
  }
  return [...byId.values()];
};

export default function FinalRoundPage() {
  const { tracks } = useStudio();
  const { togglePlay, isPlaying, trackId: playingId, loadTrack } = useAudioControls();
  const [feedback, say] = useFlash();
  const [lists, setLists] = useState<Playlist[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState<ReadonlySet<string>>(new Set());
  const [deleting, setDeleting] = useState(false);
  const [query, setQuery] = useState('');
  const [dance, setDance] = useState<AppDance | null>(null);
  const [onlyIn, setOnlyIn] = useState(false);
  const [limit, setLimit] = useState(SHOWN);

  const load = useCallback(() => loadPlaylists().then(
    all => { setLists(all); setFailed(false); },
    () => setFailed(true),
  ), []);
  useEffect(() => { void load(); }, [load]);

  const open = lists?.find(p => p.id === openId) ?? null;
  const byId = useMemo(() => new Map(tracks.map(t => [t.id, t])), [tracks]);
  const tracksOf = (p: Playlist) => [...p.tracks].map(id => byId.get(id)).filter((t): t is Track => !!t);
  const counts = open ? danceCounts(tracksOf(open)) : null;
  const found = open ? pickerTracks(tracks, { query, dance, only: onlyIn ? open.tracks : null }) : [];

  /** One change at a time per row or playlist; the screen changes only after the server has agreed. */
  const run = async (key: string, action: () => PromiseLike<{ error: { message: string } | null }>, done: () => void) => {
    if (busy.has(key)) return;
    setBusy(b => new Set(b).add(key));
    const { error } = await action();
    setBusy(b => { const next = new Set(b); next.delete(key); return next; });
    if (error) say('error', `Not saved: ${error.message}`);
    else done();
  };
  const change = (id: string, f: (p: Playlist) => Playlist) => setLists(all => (all || []).map(p => (p.id === id ? f(p) : p)));

  const show = (p: Playlist) => {
    setOpenId(p.id); setName(p.name); setQuery(''); setDance(null); setOnlyIn(p.tracks.size > 0); setLimit(SHOWN);
  };

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const wanted = newName.trim();
    if (!wanted) return;
    let row: Omit<Playlist, 'tracks'> | null = null;
    void run('new', async () => {
      const r = await adminDb.from('fr_playlists').insert({ name: wanted }).select('id,name,active').single();
      row = r.data;
      return r;
    }, () => {
      if (!row) return;
      const made: Playlist = { ...(row as Omit<Playlist, 'tracks'>), tracks: new Set() };
      setLists(all => [...(all || []), made]);
      setNewName('');
      show(made);
    });
  };

  const rename = (p: Playlist) => {
    const wanted = name.trim();
    if (!wanted || wanted === p.name) { setName(p.name); return; }
    void run(p.id, () => adminDb.from('fr_playlists').update({ name: wanted }).eq('id', p.id),
      () => { change(p.id, x => ({ ...x, name: wanted })); say('ok', 'Name saved'); });
  };

  const setActive = (p: Playlist, active: boolean) => run(p.id,
    () => adminDb.from('fr_playlists').update({ active }).eq('id', p.id),
    () => { change(p.id, x => ({ ...x, active })); say('ok', active ? `“${p.name}” is in the app` : `“${p.name}” is hidden from the app`); });

  const toggleTrack = (p: Playlist, t: Track) => {
    const has = p.tracks.has(t.id);
    void run(t.id,
      () => has
        ? adminDb.from('fr_playlist_tracks').delete().eq('playlist_id', p.id).eq('track_id', t.id)
        : adminDb.from('fr_playlist_tracks').upsert({ playlist_id: p.id, track_id: t.id }, { onConflict: 'playlist_id,track_id' }),
      () => change(p.id, x => {
        const next = new Set(x.tracks);
        if (has) next.delete(t.id); else next.add(t.id);
        return { ...x, tracks: next };
      }));
  };

  const remove = (p: Playlist) => run(p.id,
    () => adminDb.from('fr_playlists').delete().eq('id', p.id),
    () => { setLists(all => (all || []).filter(x => x.id !== p.id)); setOpenId(null); say('ok', `Deleted “${p.name}”`); });

  const play = (t: Track) => (playingId === t.id ? togglePlay() : loadTrack(t));

  return (
    <div className="fr-page">
      <AdminPageHeader icon={<Smartphone size={22} />} title="Final Round App"
        subtitle="Playlists for the phone app. The app gets only the playlists that are switched on and downloads their tracks to the phone." />
      {feedback && (
        <div className={`fr-feedback ${feedback.kind}`} role={feedback.kind === 'error' ? 'alert' : 'status'}>
          {feedback.kind === 'error' ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}<span>{feedback.text}</span>
        </div>
      )}
      {failed && (
        <div className="fr-feedback error" role="alert">
          <AlertTriangle size={16} /><span>Playlists could not be loaded.</span>
          <button type="button" className="ap-btn" onClick={() => void load()}>Try again</button>
        </div>
      )}

      {lists && (
        <form className="fr-new" onSubmit={create}>
          <input value={newName} maxLength={60} onChange={e => setNewName(e.target.value)} placeholder="New playlist name" aria-label="New playlist name" />
          <button type="submit" className="ap-btn primary" disabled={!newName.trim() || busy.has('new')}><Plus size={16} /> Create playlist</button>
        </form>
      )}
      {!lists && !failed && <p className="fr-empty">Loading…</p>}
      {lists?.length === 0 && <p className="fr-empty">No playlists yet. Without one, the app plays a metronome.</p>}

      <div className="fr-lists">
        {lists?.map(p => (
          <div key={p.id} className={`fr-card ${p.id === openId ? 'active' : ''}`}>
            <button type="button" className="fr-open" onClick={() => show(p)} aria-pressed={p.id === openId}>
              <strong>{p.name}</strong>
              <span>{p.tracks.size} {p.tracks.size === 1 ? 'track' : 'tracks'}</span>
            </button>
            <label className="fr-switch">
              <input type="checkbox" role="switch" checked={p.active} disabled={busy.has(p.id)} onChange={e => void setActive(p, e.target.checked)}
                aria-label={`${p.name}: show in the app`} />
              <span>{p.active ? 'In the app' : 'Hidden'}</span>
            </label>
          </div>
        ))}
      </div>

      {open && counts && (
        <section className="fr-editor">
          <div className="fr-head">
            <input className="fr-name" value={name} maxLength={60} aria-label="Playlist name" onChange={e => setName(e.target.value)}
              onBlur={() => rename(open)} onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
            <button type="button" className="ap-btn" onClick={() => setDeleting(true)}><Trash2 size={16} /> Delete playlist</button>
          </div>

          <div className="fr-dances">
            <button type="button" className={dance === null ? 'on' : ''} aria-pressed={dance === null} onClick={() => { setDance(null); setLimit(SHOWN); }}>All dances</button>
            {APP_DANCES.map(d => (
              <button key={d} type="button" className={`${dance === d ? 'on' : ''} ${counts[d] === 0 ? 'none' : ''}`} aria-pressed={dance === d}
                title={counts[d] === 0 ? 'No tracks: the app plays a metronome' : undefined}
                onClick={() => { setDance(d); setLimit(SHOWN); }}>{d} <b>{counts[d]}</b></button>
            ))}
          </div>

          <div className="fr-tools">
            <div className="fr-search"><Search size={16} />
              <input value={query} onChange={e => { setQuery(e.target.value); setLimit(SHOWN); }} placeholder="Search title or artist" aria-label="Search title or artist" />
            </div>
            <label className="fr-check"><input type="checkbox" checked={onlyIn} onChange={e => { setOnlyIn(e.target.checked); setLimit(SHOWN); }} /> Only tracks in this playlist</label>
            <span className="fr-count">{found.length} tracks</span>
          </div>

          <ul className="fr-tracks">
            {found.slice(0, limit).map(t => {
              const has = open.tracks.has(t.id), playing = isPlaying && playingId === t.id;
              return (
                <li key={t.id} className={has ? 'in' : ''}>
                  <button type="button" className="fr-play" onClick={() => play(t)} aria-label={`${playing ? 'Pause' : 'Play'} ${t.title}`}>{playing ? <Pause size={16} /> : <Play size={16} />}</button>
                  <div className="fr-text"><strong>{t.title}</strong><span>{t.artist}</span></div>
                  <span className="fr-meta">{appDance(t)}</span>
                  <span className="fr-meta fr-dur">{t.duration ? formatDuration(t.duration) : ''}</span>
                  <button type="button" className={`fr-add ${has ? 'on' : ''}`} aria-pressed={has} disabled={busy.has(t.id)} onClick={() => toggleTrack(open, t)}
                    aria-label={`${has ? 'Remove' : 'Add'} ${t.title}`}>{has ? <><Check size={15} /> Added</> : <><Plus size={15} /> Add</>}</button>
                </li>
              );
            })}
          </ul>
          {found.length === 0 && <p className="fr-empty">{onlyIn ? 'Nothing here yet. Turn off “Only tracks in this playlist” to add some.' : 'No tracks found.'}</p>}
          {found.length > limit && <button type="button" className="ap-btn" onClick={() => setLimit(n => n + SHOWN)}>Show more</button>}
        </section>
      )}

      <ConfirmModal isOpen={deleting && !!open} onClose={() => setDeleting(false)} title="Delete playlist"
        message={open ? `“${open.name}” will be deleted and its music removed from the app. The tracks stay in the library.` : ''}
        confirmText="Delete" onConfirm={() => { setDeleting(false); if (open) void remove(open); }} />

      <style jsx>{`
        .fr-page { padding: 8px 4px 80px; max-width: 1100px; width: 100%; box-sizing: border-box; min-width: 0; }
        .fr-feedback { display: flex; align-items: center; gap: 10px; padding: 11px 16px; border-radius: 12px; margin-bottom: 16px; font-size: 14px; font-weight: 600; }
        .fr-feedback.ok { background: rgba(34,197,94,.14); color: #4ade80; }
        .fr-feedback.error { background: rgba(239,68,68,.14); color: #f87171; }
        .fr-new { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 18px; }
        input:not([type='checkbox']) { background: none; border: 0; color: #fff; font-family: inherit; font-size: 14px; }
        .fr-new input { flex: 1; min-width: 200px; background: rgba(255,255,255,.06); border-radius: 12px; padding: 12px 14px; }
        button:focus-visible, input:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
        button:disabled { opacity: .5; cursor: default; }
        .fr-lists { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 10px; margin-bottom: 24px; }
        .fr-card { background: rgba(255,255,255,.04); border: 1px solid transparent; border-radius: 14px; min-width: 0; }
        .fr-card.active { border-color: var(--primary); }
        .fr-open { display: block; width: 100%; text-align: left; background: none; border: 0; color: #fff; padding: 14px 16px 8px; cursor: pointer; }
        .fr-open strong { display: block; font-size: 16px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .fr-open span { opacity: .65; font-size: 13px; }
        .fr-switch, .fr-check { display: flex; gap: 8px; align-items: center; font-size: 14px; cursor: pointer; }
        .fr-switch { padding: 6px 16px 14px; }
        .fr-switch input, .fr-check input { accent-color: var(--primary); width: 17px; height: 17px; }
        .fr-head { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; margin-bottom: 14px; }
        input.fr-name { flex: 1; min-width: 200px; font-size: 22px; font-weight: 800; border-bottom: 1px solid rgba(255,255,255,.2); padding: 6px 0; }
        .fr-dances { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
        .fr-dances button { background: rgba(255,255,255,.06); border: 1px solid transparent; color: #fff; border-radius: 10px; padding: 9px 12px; font-size: 13px; cursor: pointer; }
        .fr-dances button.on { border-color: var(--primary); background: rgba(29,185,84,.14); }
        .fr-dances button b { margin-left: 4px; color: #4ade80; }
        .fr-dances button.none b { color: #fbbf24; }
        .fr-tools { display: flex; gap: 14px; align-items: center; flex-wrap: wrap; margin-bottom: 12px; }
        .fr-search { display: flex; align-items: center; gap: 8px; background: rgba(255,255,255,.06); border-radius: 12px; padding: 0 12px; flex: 1; min-width: 200px; }
        .fr-search input { padding: 12px 0; width: 100%; outline: 0; }
        .fr-search:focus-within { outline: 2px solid var(--primary); }
        .fr-count { opacity: .65; font-size: 13px; }
        .fr-tracks { list-style: none; margin: 0 0 14px; padding: 0; display: flex; flex-direction: column; gap: 6px; }
        .fr-tracks li { display: grid; grid-template-columns: 40px minmax(0, 1fr) 120px 50px 100px; gap: 12px; align-items: center; background: rgba(255,255,255,.04); border-radius: 12px; padding: 8px 12px; }
        .fr-tracks li.in { background: rgba(29,185,84,.1); }
        .fr-play { width: 40px; height: 40px; border-radius: 50%; border: 0; background: rgba(255,255,255,.1); color: #fff; display: grid; place-items: center; cursor: pointer; }
        .fr-text { min-width: 0; }
        .fr-text strong, .fr-text span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .fr-text strong { font-size: 14px; }
        .fr-text span, .fr-meta { opacity: .65; font-size: 13px; }
        .fr-dur { font-variant-numeric: tabular-nums; }
        .fr-add { display: flex; align-items: center; justify-content: center; gap: 5px; min-height: 40px; border-radius: 10px; border: 1px solid rgba(255,255,255,.2); background: none; color: #fff; font-weight: 700; font-size: 13px; cursor: pointer; }
        .fr-add.on { background: var(--primary); border-color: var(--primary); color: #000; }
        .fr-empty { opacity: .7; padding: 14px 2px; }
        @media (max-width: 720px) {
          .fr-tracks li { grid-template-columns: 40px minmax(0, 1fr) 92px; }
          .fr-meta { display: none; }
        }
      `}</style>
    </div>
  );
}
