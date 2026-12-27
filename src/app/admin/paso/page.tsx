"use client";

import React, { useMemo, useState } from 'react';
import { Trophy, Search, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useStudio, Track } from '@/components/admin/StudioProvider';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import HighlightMarker from '@/components/admin/HighlightMarker';
import { useFlash } from '@/hooks/useFlash';
import { formatTimeInput, pasoHighlights, withHighlightTags, isPasoDoble } from '@/utils/pasoHighlights';

type Marks = { h1?: number; h2?: number; h3?: number };

export default function PasoHighlightsPage() {
  const { tracks, updateTrack } = useStudio();
  const [feedback, say] = useFlash();
  const [query, setQuery] = useState('');
  const [onlyUnmarked, setOnlyUnmarked] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [marks, setMarks] = useState<Marks>({});
  const [saving, setSaving] = useState(false);

  const pasoTracks = useMemo(() => tracks.filter(t => isPasoDoble(t)), [tracks]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pasoTracks.filter(t => {
      const m = pasoHighlights(t);
      if (onlyUnmarked && (m.h2 || m.h3)) return false;
      return !q || `${t.title} ${t.artist} ${t.album || ''}`.toLowerCase().includes(q);
    });
  }, [pasoTracks, query, onlyUnmarked]);
  const selected: Track | undefined = pasoTracks.find(t => t.id === selectedId);

  const pick = (t: Track) => { setSelectedId(t.id); setMarks(pasoHighlights(t)); };
  const mark = (which: 1 | 2 | 3, sec: number | undefined) => setMarks(m => ({ ...m, [`h${which}`]: sec }));

  const problem = (): string | null => {
    const { h2, h3 } = marks;
    if (h3 && h2 && h3 <= h2) return 'The 3rd highlight must come after the 2nd.';
    return null;
  };
  const save = async () => {
    if (!selected) return;
    const bad = problem();
    if (bad) { say('error', bad); return; }
    setSaving(true);
    try {
      await updateTrack(selected.id, { tags: withHighlightTags(selected.tags || [], marks.h2, marks.h3) });
      say('ok', `Saved highlights for “${selected.title}”`);
    } catch (e) {
      say('error', (e as Error)?.message || 'Could not save');
    } finally { setSaving(false); }
  };

  return (
    <div className="paso-page">
      <AdminPageHeader icon={<Trophy size={22} />} title="Paso Doble Highlights"
        subtitle="The 1st highlight is always the start of the track. Play the track and mark where the 2nd and 3rd begin. Final Mode lets dancers start from any of them." />
      {feedback && (
        <div className={`p-feedback ${feedback.kind}`} role={feedback.kind === 'error' ? 'alert' : 'status'}>
          {feedback.kind === 'error' ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}<span>{feedback.text}</span>
        </div>
      )}

      {selected && (
        <section className="p-editor">
          <div className="p-editor-head">
            <div><strong>{selected.title}</strong><span>{selected.artist}</span></div>
            <button type="button" className="p-close" onClick={() => setSelectedId(null)}>Close</button>
          </div>
          <HighlightMarker key={selected.id} file={null} audioUrl={selected.audioUrl}
            h2={marks.h2} h3={marks.h3} onMark={mark} />
          <div className="p-times">
            <span style={{ color: '#3b82f6' }}>1st: start (automatic)</span>
            <span style={{ color: '#f59e0b' }}>2nd: {formatTimeInput(marks.h2) || '—'}</span>
            <span style={{ color: '#22c55e' }}>3rd: {formatTimeInput(marks.h3) || '—'}</span>
            <button type="button" className="p-save" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save highlights'}</button>
          </div>
        </section>
      )}

      <div className="p-tools">
        <div className="p-search"><Search size={16} />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search Paso Doble tracks…" />
        </div>
        <label className="p-check"><input type="checkbox" checked={onlyUnmarked} onChange={e => setOnlyUnmarked(e.target.checked)} /> Not marked yet</label>
        <span className="p-count">{shown.length} / {pasoTracks.length} tracks</span>
      </div>

      <div className="p-list">
        {shown.map(t => {
          const m = pasoHighlights(t);
          const done = !!(m.h2 || m.h3);
          return (
            <button key={t.id} type="button" className={`p-row ${t.id === selectedId ? 'active' : ''}`} onClick={() => pick(t)}>
              <span className="p-title">{t.title}</span>
              <span className="p-artist">{t.artist}</span>
              <span className="p-dur">{formatTimeInput(t.duration) || ''}</span>
              <span className={`p-badge ${done ? 'done' : ''}`}>{done ? `2nd ${formatTimeInput(m.h2) || '—'} · 3rd ${formatTimeInput(m.h3) || '—'}` : 'not marked'}</span>
            </button>
          );
        })}
        {shown.length === 0 && <p className="p-empty">No Paso Doble tracks found.</p>}
      </div>

      <style jsx>{`
        .paso-page { padding: 8px 4px 80px; max-width: 1100px; width: 100%; box-sizing: border-box; min-width: 0; }
        .p-editor, .p-list, .p-tools { box-sizing: border-box; max-width: 100%; }
        .p-row { min-width: 0; box-sizing: border-box; width: 100%; }
        .p-feedback { display: flex; align-items: center; gap: 10px; padding: 11px 16px; border-radius: 12px; margin-bottom: 16px; font-size: 14px; font-weight: 600; }
        .p-feedback.ok { background: rgba(34,197,94,.14); color: #4ade80; }
        .p-feedback.error { background: rgba(239,68,68,.14); color: #f87171; }
        .p-editor { background: rgba(239,68,68,.06); border: 1px solid rgba(239,68,68,.3); border-radius: 18px; padding: 18px; margin-bottom: 22px; display: flex; flex-direction: column; gap: 12px; }
        .p-editor-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
        .p-editor-head strong { display: block; font-size: 17px; }
        .p-editor-head span { opacity: .65; font-size: 13px; }
        .p-close { background: rgba(255,255,255,.08); color: #fff; border: 0; padding: 8px 14px; border-radius: 10px; cursor: pointer; }
        .p-times { display: flex; gap: 18px; flex-wrap: wrap; align-items: center; font-weight: 700; font-variant-numeric: tabular-nums; }
        .p-save { margin-left: auto; background: #ef4444; color: #fff; border: 0; padding: 11px 22px; border-radius: 12px; font-weight: 800; cursor: pointer; }
        .p-save:disabled { opacity: .6; cursor: default; }
        .p-tools { display: flex; gap: 14px; align-items: center; flex-wrap: wrap; margin-bottom: 14px; }
        .p-search { display: flex; align-items: center; gap: 8px; background: rgba(255,255,255,.06); border-radius: 12px; padding: 0 12px; flex: 1; min-width: 220px; }
        .p-search input { background: none; border: 0; outline: 0; color: #fff; padding: 12px 0; width: 100%; font-size: 14px; }
        .p-check { display: flex; gap: 8px; align-items: center; font-size: 14px; opacity: .85; }
        .p-count { opacity: .6; font-size: 13px; }
        .p-list { display: flex; flex-direction: column; gap: 6px; }
        .p-row { display: grid; grid-template-columns: 2fr 1.4fr 60px 1.6fr; gap: 12px; align-items: center; text-align: left; background: rgba(255,255,255,.04); border: 1px solid transparent; color: #fff; padding: 12px 14px; border-radius: 12px; cursor: pointer; }
        .p-row:hover { background: rgba(255,255,255,.08); }
        .p-row.active { border-color: #ef4444; background: rgba(239,68,68,.1); }
        .p-title { font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .p-artist { opacity: .65; font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .p-dur { opacity: .6; font-variant-numeric: tabular-nums; font-size: 13px; }
        .p-badge { font-size: 12px; opacity: .6; }
        .p-badge.done { color: #4ade80; opacity: 1; font-weight: 700; }
        .p-empty { opacity: .6; padding: 24px 4px; }
        @media (max-width: 720px) { .p-row { grid-template-columns: 1fr; gap: 2px; } .p-dur { display: none; } }
      `}</style>
    </div>
  );
}
