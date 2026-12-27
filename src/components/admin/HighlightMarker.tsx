"use client";

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Play, Pause } from 'lucide-react';
import { resolvePlaybackUrl } from '@/components/audio/AudioProvider';
import { formatTimeInput } from '@/utils/pasoHighlights';

const BARS = 480;
const fmt = (s: number) => formatTimeInput(s) || '0:00';

/**
 * Waveform timeline. Click anywhere to listen from there; press "Mark" (or drag the dots) to put the
 * 2nd and 3rd highlight where they begin. In Final Mode a highlight starts 2 s earlier with a soft fade-in.
 */
export default function HighlightMarker({ file, audioUrl, h1, h2, h3, onMark, withFirst = false }: {
  file: File | null;
  audioUrl?: string;
  h1?: number;
  h2?: number;
  h3?: number;
  onMark: (which: 1 | 2 | 3, seconds: number | undefined) => void;
  /** Also mark the 1st highlight (by default the 1st is the start of the recording). */
  withFirst?: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [src, setSrc] = useState('');
  const [peaks, setPeaks] = useState<number[] | null>(null);
  const [length, setLength] = useState(0);
  const [now, setNow] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const dragRef = useRef<1 | 2 | 3 | null>(null);

  // Source: the picked file, or the saved track (signed address)
  useEffect(() => {
    let revoke = '';
    let cancelled = false;
    setFailed(false); setPeaks(null); setLength(0); setNow(0); setPlaying(false);
    if (file) { revoke = URL.createObjectURL(file); setSrc(revoke); }
    else if (audioUrl) resolvePlaybackUrl(audioUrl).then(u => { if (!cancelled) setSrc(u); }).catch(() => { if (!cancelled) setFailed(true); });
    else setSrc('');
    return () => { cancelled = true; if (revoke) URL.revokeObjectURL(revoke); };
  }, [file, audioUrl]);

  // Waveform (best effort: the timeline works without it)
  useEffect(() => {
    if (!src) return;
    let cancelled = false;
    (async () => {
      try {
        const bytes = await (await fetch(src)).arrayBuffer();
        const ctx = new OfflineAudioContext(1, 1, 44100);
        const audio = await ctx.decodeAudioData(bytes);
        if (cancelled) return;
        const data = audio.getChannelData(0);
        const step = Math.max(1, Math.floor(data.length / BARS));
        const out: number[] = [];
        for (let i = 0; i < BARS; i++) {
          let max = 0;
          const from = i * step, to = Math.min(data.length, from + step);
          for (let j = from; j < to; j += 8) max = Math.max(max, Math.abs(data[j]));
          out.push(max);
        }
        const top = Math.max(0.01, ...out);
        setPeaks(out.map(v => v / top));
        setLength(audio.duration);
      } catch { /* no waveform */ }
    })();
    return () => { cancelled = true; };
  }, [src]);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const w = c.clientWidth || 600, h = c.clientHeight || 90;
    c.width = w * 2; c.height = h * 2;
    const g = c.getContext('2d');
    if (!g) return;
    g.clearRect(0, 0, c.width, c.height);
    if (!peaks) return;
    const bw = c.width / peaks.length;
    g.fillStyle = 'rgba(255,255,255,.45)';
    peaks.forEach((p, i) => {
      const bh = Math.max(2, p * c.height * 0.9);
      g.fillRect(i * bw, (c.height - bh) / 2, Math.max(1, bw - 1), bh);
    });
  }, [peaks]);

  const total = length || audioRef.current?.duration || 0;
  const pct = (s?: number) => (s && total > 0 ? Math.min(100, (s / total) * 100) : null);
  const timeAt = useCallback((clientX: number) => {
    const r = barRef.current?.getBoundingClientRect();
    const dur = audioRef.current?.duration || length;
    if (!r || !dur) return 0;
    return Math.max(0, Math.min(dur, ((clientX - r.left) / r.width) * dur));
  }, [length]);

  const seekTo = (t: number) => { const a = audioRef.current; if (a) a.currentTime = t; };
  const toggle = () => { const a = audioRef.current; if (!a) return; if (a.paused) void a.play(); else a.pause(); };
  const mark = (which: 1 | 2 | 3) => { const t = audioRef.current?.currentTime ?? 0; if (t > 0) onMark(which, Math.round(t)); };

  if (!file && !audioUrl) return null;
  const COLORS = { 1: '#3b82f6', 2: '#f59e0b', 3: '#22c55e' } as const;
  const dot = (which: 1 | 2 | 3, value?: number) => {
    const left = pct(value);
    if (left === null) return null;
    return (
      <div key={which}
        onPointerDown={e => { e.stopPropagation(); dragRef.current = which; (e.target as HTMLElement).setPointerCapture(e.pointerId); }}
        onPointerMove={e => { if (dragRef.current === which) onMark(which, Math.round(timeAt(e.clientX))); }}
        onPointerUp={() => { dragRef.current = null; if (value) seekTo(Math.max(0, value - 2)); }}
        title={`${which}. highlight ${fmt(value || 0)}`}
        style={{ position: 'absolute', left: `${left}%`, top: 0, bottom: 0, width: 2, background: COLORS[which], cursor: 'ew-resize', transform: 'translateX(-1px)' }}>
        <div style={{ position: 'absolute', top: -9, left: -9, width: 20, height: 20, borderRadius: '50%', background: COLORS[which], color: '#000', fontWeight: 800, fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #000', touchAction: 'none' }}>{which}</div>
      </div>
    );
  };
  const btn: React.CSSProperties = { padding: '9px 14px', borderRadius: 10, border: '1px solid rgba(255,255,255,.2)', background: 'rgba(255,255,255,.07)', color: '#fff', fontWeight: 700, cursor: 'pointer', fontSize: 13 };
  return (
    <div style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <label style={{ color: '#ef4444' }}>Listen and mark the highlights</label>
      {failed && <span style={{ opacity: .7 }}>The audio could not be loaded for preview.</span>}
      <audio ref={audioRef} src={src || undefined} preload="auto"
        onTimeUpdate={e => setNow((e.target as HTMLAudioElement).currentTime)}
        onLoadedMetadata={e => setLength(l => l || (e.target as HTMLAudioElement).duration)}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
      <div ref={barRef} onClick={e => seekTo(timeAt(e.clientX))}
        style={{ position: 'relative', height: 90, borderRadius: 12, background: 'rgba(0,0,0,.55)', border: '1px solid rgba(255,255,255,.12)', cursor: 'pointer', marginTop: 8 }}>
        <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
        {pct(now) !== null && <div style={{ position: 'absolute', left: `${pct(now)}%`, top: 0, bottom: 0, width: 2, background: '#ef4444', pointerEvents: 'none' }} />}
        {withFirst && dot(1, h1)}{dot(2, h2)}{dot(3, h3)}
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" style={btn} onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <Pause size={16} /> : <Play size={16} />}</button>
        <span style={{ fontVariantNumeric: 'tabular-nums', opacity: .85, minWidth: 90 }}>{fmt(now)} / {fmt(total)}</span>
        {withFirst && <button type="button" style={{ ...btn, borderColor: COLORS[1] }} onClick={() => mark(1)}>● Mark 1st here</button>}
        <button type="button" style={{ ...btn, borderColor: '#f59e0b' }} onClick={() => mark(2)}>● Mark 2nd here</button>
        <button type="button" style={{ ...btn, borderColor: '#22c55e' }} onClick={() => mark(3)}>● Mark 3rd here</button>
        {withFirst && h1 ? <button type="button" style={btn} onClick={() => onMark(1, undefined)}>Clear 1st</button> : null}
        {h2 ? <button type="button" style={btn} onClick={() => onMark(2, undefined)}>Clear 2nd</button> : null}
        {h3 ? <button type="button" style={btn} onClick={() => onMark(3, undefined)}>Clear 3rd</button> : null}
      </div>
      <span style={{ fontSize: 12, opacity: .65 }}>Click the wave to listen from there. Drag a dot to fine-tune it. In Final Mode a highlight starts 2 seconds earlier with a soft fade-in.</span>
    </div>
  );
}
