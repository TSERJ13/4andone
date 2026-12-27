"use client";

import React from 'react';
import { X } from 'lucide-react';
import { useAudio } from './AudioProvider';
import { highlightOptions, hasMarkedHighlights, withLead } from '@/utils/pasoHighlights';

/** True when Final Mode on this track should ask which highlight to dance (a Paso Doble with marked highlights). */
export const needsHighlightChoice = (track: any): boolean => hasMarkedHighlights(track);

/**
 * "Which part?" chooser for Paso Doble. Highlight 1 is the start of the recording; 2 and 3 are the times marked in the admin.
 */
export default function PasoFinalPicker({ onClose, inline = false }: { onClose: () => void; inline?: boolean }) {
  const { currentTrack, startFinalAt } = useAudio();
  const options = highlightOptions(currentTrack as any);
  if (options.length === 0) return null;
  const label = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
  return (
    <div className="paso-picker" style={inline ? { position: 'static' } : undefined} role="dialog" aria-label="Choose the Paso Doble highlight" onClick={e => e.stopPropagation()}>
      <div className="paso-picker-head">
        <strong>Final · choose the part</strong>
        <button type="button" onClick={onClose} aria-label="Close"><X size={16} /></button>
      </div>
      <div className="paso-picker-list">
        {options.map(option => (
          <button
            key={option.n}
            type="button"
            onClick={() => { onClose(); startFinalAt(withLead(option.start)); }}
          >
            <span className="paso-picker-n">{option.n}</span>
            <span>Highlight {option.n}</span>
            <span className="paso-picker-t">{option.start === 0 ? 'from the start' : `from ${label(option.start)}`}</span>
          </button>
        ))}
      </div>
      <style jsx>{`
        .paso-picker {
          position: absolute; z-index: 60; min-width: 230px; padding: 10px;
          background: #181818; color: #fff; border: 1px solid rgba(255,255,255,.14);
          border-radius: 14px; box-shadow: 0 12px 32px rgba(0,0,0,.5);
        }
        .paso-picker-head { display: flex; justify-content: space-between; align-items: center; font-size: 13px; margin: 2px 4px 8px; }
        .paso-picker-head button { background: none; border: 0; color: inherit; opacity: .7; cursor: pointer; display: flex; }
        .paso-picker-list { display: flex; flex-direction: column; gap: 6px; }
        .paso-picker-list button {
          display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 10px; cursor: pointer;
          background: rgba(239,68,68,.12); border: 1px solid rgba(239,68,68,.35); color: #fff; font-size: 14px; text-align: left;
        }
        .paso-picker-list button:hover { background: rgba(239,68,68,.25); }
        .paso-picker-n { display: inline-flex; width: 22px; height: 22px; border-radius: 50%; background: #ef4444; align-items: center; justify-content: center; font-weight: 800; font-size: 12px; }
        .paso-picker-t { margin-left: auto; opacity: .7; font-variant-numeric: tabular-nums; font-size: 12px; }
      `}</style>
    </div>
  );
}
