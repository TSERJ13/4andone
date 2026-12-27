"use client";

import React from 'react';
import { X, Repeat } from 'lucide-react';
import { useAudio } from './AudioProvider';
import { highlightSegments, isPasoDoble } from '@/utils/pasoHighlights';

/** True for a Paso Doble: its player button is the highlight chooser ("H"), not Final Mode. */
export const needsHighlightChoice = (track: any): boolean => isPasoDoble(track);

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/**
 * Highlight chooser for Paso Doble. A highlight is a part of the recording: it plays on its own,
 * and with Repeat on it loops. (This is not Final Mode: no 1:45 timer, no fade-out.)
 */
export default function PasoFinalPicker({ onClose, inline = false }: { onClose: () => void; inline?: boolean }) {
  const { currentTrack, playHighlight, highlightSegment, isRepeat } = useAudio();
  const parts = highlightSegments(currentTrack as any);
  if (parts.length === 0) return null;
  const activeN = highlightSegment?.n ?? 0;
  return (
    <div className="paso-picker" style={inline ? { position: 'static' } : undefined} role="dialog" aria-label="Choose a highlight" onClick={e => e.stopPropagation()}>
      <div className="paso-picker-head">
        <strong>Highlights</strong>
        <button type="button" onClick={onClose} aria-label="Close"><X size={16} /></button>
      </div>
      <div className="paso-picker-list">
        <button type="button" className={activeN === 0 ? 'on' : ''} onClick={() => { onClose(); playHighlight(null); }}>
          <span className="paso-picker-n">▶</span>
          <span className="paso-picker-name">Whole track</span>
          <span className="paso-picker-t">from start to end</span>
        </button>
        {parts.map(part => (
          <button key={part.n} type="button" className={activeN === part.n ? 'on' : ''} onClick={() => { onClose(); playHighlight({ n: part.n, start: part.start, end: part.end }); }}>
            <span className="paso-picker-n">H{part.n}</span>
            <span className="paso-picker-name">Highlight {part.n}</span>
            <span className="paso-picker-t">{clock(part.start)} – {clock(part.end)}</span>
          </button>
        ))}
      </div>
      <p className="paso-picker-hint"><Repeat size={12} /> Turn on Repeat to loop the chosen highlight.{isRepeat ? ' (Repeat is on)' : ''}</p>
      <style jsx>{`
        .paso-picker {
          position: absolute; z-index: 60; min-width: 270px; padding: 12px;
          background: #1b1b1b; color: #fff; border: 1px solid rgba(255,255,255,.14);
          border-radius: 16px; box-shadow: 0 14px 36px rgba(0,0,0,.55);
        }
        .paso-picker-head { display: flex; justify-content: space-between; align-items: center; font-size: 14px; margin: 2px 4px 10px; }
        .paso-picker-head button { background: none; border: 0; color: inherit; opacity: .7; cursor: pointer; display: flex; }
        .paso-picker-list { display: flex; flex-direction: column; gap: 6px; }
        .paso-picker-list button {
          display: flex; align-items: center; gap: 12px; padding: 11px 12px; border-radius: 12px; cursor: pointer;
          background: rgba(255,255,255,.06); border: 1px solid transparent; color: #fff; font-size: 15px; text-align: left;
        }
        .paso-picker-list button:hover { background: rgba(255,255,255,.12); }
        .paso-picker-list button.on { background: rgba(239,68,68,.18); border-color: rgba(239,68,68,.6); }
        .paso-picker-n { display: inline-flex; min-width: 30px; height: 30px; border-radius: 50%; background: #ef4444; align-items: center; justify-content: center; font-weight: 800; font-size: 12px; }
        .paso-picker-name { font-weight: 600; }
        .paso-picker-t { margin-left: auto; opacity: .7; font-variant-numeric: tabular-nums; font-size: 12.5px; }
        .paso-picker-hint { display: flex; align-items: center; gap: 6px; margin: 10px 4px 2px; font-size: 12px; opacity: .6; }
      `}</style>
    </div>
  );
}
