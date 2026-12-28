"use client";

import { useEffect, useState } from 'react';
import { isAndroidApp } from '@/utils/nativePlatform';

/**
 * Android app only: a short intro right after the system splash. Plain dark background,
 * the 3D logo fades in out of a soft blur with a gentle glow, then everything fades out.
 * Shown once per launch.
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
    const t2 = setTimeout(() => setPhase('off'), 2700);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  if (phase === 'off') return null;

  return (
    <div className={`ns-root ${phase === 'out' ? 'ns-out' : ''}`} aria-hidden="true">
      <div className="ns-glow" />
      <img src="/splash/logo.png" alt="" className="ns-logo" />
      <style>{`
        .ns-root { position: fixed; inset: 0; z-index: 2147483000; background: #181A1C; display: grid; place-items: center; overflow: hidden; transition: opacity .7s ease; }
        .ns-root.ns-out { opacity: 0; pointer-events: none; }
        .ns-glow { position: absolute; left: 50%; top: 50%; width: 90vmin; height: 90vmin; margin: -45vmin 0 0 -45vmin; border-radius: 50%; background: radial-gradient(circle, rgba(46,190,115,.13), transparent 70%); animation: ns-glow 1.8s ease-out both; }
        .ns-logo { position: relative; width: min(66vw, 340px); height: auto; animation: ns-logo 1.5s cubic-bezier(.22,.9,.3,1) both; }
        @keyframes ns-logo { 0% { opacity: 0; filter: blur(14px); transform: scale(.92); } 60% { opacity: 1; } 100% { opacity: 1; filter: blur(0); transform: scale(1); } }
        @keyframes ns-glow { 0% { opacity: 0; transform: scale(.7); } 100% { opacity: 1; transform: scale(1); } }
      `}</style>
    </div>
  );
}
