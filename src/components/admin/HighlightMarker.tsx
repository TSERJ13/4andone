"use client";

import React, { useEffect, useRef, useState } from 'react';
import { resolvePlaybackUrl } from '@/components/audio/AudioProvider';
import { formatTimeInput } from '@/utils/pasoHighlights';

/**
 * Listen to the track and press a button at the moment a highlight begins: no typing times by hand.
 * The player starts a little BEFORE the marked time, so the mark is the exact beat the highlight enters.
 */
export default function HighlightMarker({ file, audioUrl, onMark }: {
  file: File | null;
  audioUrl?: string;
  onMark: (which: 2 | 3, seconds: number) => void;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [src, setSrc] = useState('');
  const [now, setNow] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let revoke = '';
    let cancelled = false;
    setFailed(false);
    if (file) {
      revoke = URL.createObjectURL(file);
      setSrc(revoke);
    } else if (audioUrl) {
      resolvePlaybackUrl(audioUrl).then(url => { if (!cancelled) setSrc(url); }).catch(() => { if (!cancelled) setFailed(true); });
    } else setSrc('');
    return () => { cancelled = true; if (revoke) URL.revokeObjectURL(revoke); };
  }, [file, audioUrl]);

  if (!file && !audioUrl) return null;
  const mark = (which: 2 | 3) => {
    const t = audioRef.current?.currentTime ?? 0;
    if (t > 0) onMark(which, Math.round(t));
  };
  const nudge = (delta: number) => {
    const a = audioRef.current;
    if (a) a.currentTime = Math.max(0, a.currentTime + delta);
  };
  const btn: React.CSSProperties = { padding: '10px 14px', borderRadius: 10, border: '1px solid rgba(239,68,68,.5)', background: 'rgba(239,68,68,.15)', color: '#fff', fontWeight: 700, cursor: 'pointer', fontSize: 13 };
  const small: React.CSSProperties = { ...btn, padding: '8px 10px', border: '1px solid rgba(255,255,255,.2)', background: 'rgba(255,255,255,.06)', fontWeight: 600 };
  return (
    <div style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: 10 }}>
      <label style={{ color: '#ef4444' }}>Listen and mark the highlights</label>
      {failed ? <span style={{ opacity: .7 }}>The audio could not be loaded for preview.</span> : (
        <audio ref={audioRef} src={src || undefined} controls preload="auto" style={{ width: '100%' }}
          onTimeUpdate={e => setNow((e.target as HTMLAudioElement).currentTime)} />
      )}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" style={small} onClick={() => nudge(-5)}>-5s</button>
        <button type="button" style={small} onClick={() => nudge(5)}>+5s</button>
        <span style={{ fontVariantNumeric: 'tabular-nums', opacity: .8, minWidth: 48 }}>{formatTimeInput(now) || '0:00'}</span>
        <button type="button" style={btn} onClick={() => mark(2)}>Mark 2nd highlight here</button>
        <button type="button" style={btn} onClick={() => mark(3)}>Mark 3rd highlight here</button>
      </div>
      <span style={{ fontSize: 12, opacity: .65 }}>When played in Final Mode, a highlight starts 2 seconds earlier with a soft fade-in.</span>
    </div>
  );
}
