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
    <div className={`ns-root ${phase === 'out' ? 'ns-out' : ''}`} aria-hidden="true" style={{ background: '#181A1C' }}>
      <img src="/splash/logo-3d.jpg" alt="" className="ns-img" />
      <style>{`
        .ns-root { position: fixed; inset: 0; z-index: 2147483000; overflow: hidden; transition: opacity .6s ease; }
        .ns-root.ns-out { opacity: 0; pointer-events: none; }
        .ns-root::after { content: ""; position: absolute; inset: 0; background: radial-gradient(70% 40% at 50% 100%, rgba(34,150,90,.16), transparent 70%); }
        .ns-img { position: absolute; left: 50%; top: 50%; width: min(88vw, 440px); aspect-ratio: 1; object-fit: cover; margin: calc(min(88vw, 440px) / -2) 0 0 calc(min(88vw, 440px) / -2); -webkit-mask-image: radial-gradient(closest-side, #000 66%, transparent 100%); mask-image: radial-gradient(closest-side, #000 66%, transparent 100%); animation: ns-in 1.2s cubic-bezier(.2,.8,.2,1) both; }
        @keyframes ns-in { from { opacity: 0; transform: scale(.92); } to { opacity: 1; transform: scale(1); } }
      `}</style>
    </div>
  );
}
