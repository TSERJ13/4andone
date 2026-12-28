"use client";

import { useEffect, useState } from 'react';
import { isAndroidApp } from '@/utils/nativePlatform';

/**
 * Android app only: a short animated intro right after the system splash, same dark
 * background and round logo badge so the two blend into each other. Shown once per launch.
 */
export default function NativeSplash() {
  const [phase, setPhase] = useState<'off' | 'in' | 'out'>('off');

  useEffect(() => {
    if (!isAndroidApp()) return;
    try {
      if (sessionStorage.getItem('4and-splash')) return;
      sessionStorage.setItem('4and-splash', '1');
    } catch { /* storage blocked: still show once */ }
    setPhase('in');
    const t1 = setTimeout(() => setPhase('out'), 2000);
    const t2 = setTimeout(() => setPhase('off'), 2600);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  if (phase === 'off') return null;

  return (
    <div className={`ns-root ${phase === 'out' ? 'ns-out' : ''}`} aria-hidden="true">
      <div className="ns-glow" />
      <div className="ns-stage">
        <div className="ns-halo" />
        <div className="ns-spin" />
        <img src="/splash/badge.png" alt="" className="ns-badge" />
      </div>
      <style>{`
        .ns-root { position: fixed; inset: 0; z-index: 2147483000; background: #16191B; display: grid; place-items: center; transition: opacity .6s ease; }
        .ns-root.ns-out { opacity: 0; pointer-events: none; }
        .ns-glow { position: absolute; inset: 0; background: radial-gradient(60% 45% at 50% 92%, rgba(34,170,100,.22), transparent 70%), radial-gradient(70% 50% at 50% 0%, rgba(160,170,185,.07), transparent 70%); }
        .ns-stage { position: relative; width: min(64vw, 300px); aspect-ratio: 1; }
        .ns-badge { position: absolute; inset: 0; width: 100%; height: 100%; animation: ns-pop .9s cubic-bezier(.2,.8,.2,1) both; }
        .ns-halo { position: absolute; inset: -14%; border-radius: 50%; background: radial-gradient(circle, rgba(46,200,120,.35), transparent 68%); animation: ns-pulse 1.8s ease-in-out infinite; }
        .ns-spin { position: absolute; inset: -5%; border-radius: 50%; padding: 2px; background: conic-gradient(from 0deg, transparent 0 55%, rgba(60,210,130,.0) 55%, rgba(60,210,130,.95) 92%, transparent 100%); -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; animation: ns-rot 1.6s linear infinite; }
        @keyframes ns-pop { 0% { transform: scale(.82); opacity: 0; } 60% { opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
        @keyframes ns-pulse { 0%,100% { opacity: .55; transform: scale(.96); } 50% { opacity: 1; transform: scale(1.04); } }
        @keyframes ns-rot { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
