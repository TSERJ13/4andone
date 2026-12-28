"use client";

import { useEffect, useState } from 'react';
import { isAndroidApp } from '@/utils/nativePlatform';

/**
 * Android app only: a short, simple intro right after the system splash. The 3D logo fades in
 * and settles, then the screen fades out. Shown once per launch.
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
    const t1 = setTimeout(() => setPhase('out'), 1700);
    const t2 = setTimeout(() => setPhase('off'), 2300);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  if (phase === 'off') return null;

  return (
    <div className={`ns-root ${phase === 'out' ? 'ns-out' : ''}`} aria-hidden="true" style={{ background: '#303235' }}>
      <img src="/splash/screen.jpg" alt="" className="ns-img" />
      <style>{`
        .ns-root { position: fixed; inset: 0; z-index: 2147483000; overflow: hidden; transition: opacity .6s ease; }
        .ns-root.ns-out { opacity: 0; pointer-events: none; }
        .ns-img { width: 100%; height: 100%; object-fit: cover; display: block; animation: ns-in 1.2s cubic-bezier(.2,.8,.2,1) both; }
        @keyframes ns-in { from { opacity: 0; transform: scale(1.08); } to { opacity: 1; transform: scale(1); } }
      `}</style>
    </div>
  );
}
