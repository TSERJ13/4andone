"use client";

import { useEffect, useState } from 'react';
import { isAndroidApp } from '@/utils/nativePlatform';

/**
 * Android app only: a short intro right after the system splash. Plain dark background,
 * the 3D logo slowly fades in and grows, then everything fades out.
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
    const t1 = setTimeout(() => setPhase('out'), 2800);
    const t2 = setTimeout(() => setPhase('off'), 3500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  if (phase === 'off') return null;

  return (
    <div className={`ns-root ${phase === 'out' ? 'ns-out' : ''}`} aria-hidden="true">
      <img src="/splash/logo.png" alt="" className="ns-logo" />
      <style>{`
        .ns-root { position: fixed; inset: 0; z-index: 2147483000; background: #181A1C; display: grid; place-items: center; overflow: hidden; transition: opacity .7s ease; }
        .ns-root.ns-out { opacity: 0; pointer-events: none; }
        .ns-logo { position: relative; width: min(66vw, 340px); height: auto; animation: ns-logo 2.8s cubic-bezier(.25,.6,.3,1) both; }
        @keyframes ns-logo { 0% { opacity: 0; transform: scale(.68); } 18% { opacity: 1; } 100% { opacity: 1; transform: scale(1); } }
      `}</style>
    </div>
  );
}
