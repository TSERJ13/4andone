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
    const t1 = setTimeout(() => setPhase('out'), 2800);
    const t2 = setTimeout(() => setPhase('off'), 3500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  if (phase === 'off') return null;

  return (
    <div className={`ns-root ${phase === 'out' ? 'ns-out' : ''}`} aria-hidden="true">
      <div className="ns-glow" />
      <div className="ns-stage">
        <div className="ns-halo" />
        <div className="ns-spin" />
        <div className="ns-card">
          <img src="/splash/badge.png" alt="" className="ns-badge" />
          <div className="ns-shine" />
        </div>
        <div className="ns-shadow" />
      </div>
      <style>{`
        .ns-root { position: fixed; inset: 0; z-index: 2147483000; background: #16191B; display: grid; place-items: center; transition: opacity .7s ease, transform .7s ease; perspective: 1000px; overflow: hidden; }
        .ns-root.ns-out { opacity: 0; transform: scale(1.06); pointer-events: none; }
        .ns-glow { position: absolute; inset: 0; background: radial-gradient(60% 45% at 50% 92%, rgba(34,170,100,.24), transparent 70%), radial-gradient(70% 50% at 50% 0%, rgba(160,170,185,.08), transparent 70%); animation: ns-glow-in 1.2s ease both; }
        .ns-stage { position: relative; width: min(64vw, 300px); aspect-ratio: 1; perspective: 900px; }
        .ns-card { position: absolute; inset: 0; border-radius: 50%; transform-style: preserve-3d; animation: ns-swing 1.5s cubic-bezier(.16,.9,.24,1) both, ns-float 3.4s ease-in-out 1.5s infinite; }
        .ns-badge { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
        .ns-shine { position: absolute; inset: 3%; border-radius: 50%; overflow: hidden; pointer-events: none; }
        .ns-shine::before { content: ""; position: absolute; top: -20%; bottom: -20%; width: 45%; left: 0; background: linear-gradient(105deg, transparent 0%, rgba(255,255,255,.0) 20%, rgba(255,255,255,.55) 50%, rgba(255,255,255,0) 80%, transparent 100%); transform: translateX(-160%) skewX(-12deg); animation: ns-sweep 1.3s ease-in-out .9s both; mix-blend-mode: overlay; }
        .ns-shadow { position: absolute; left: 12%; right: 12%; bottom: -16%; height: 8%; border-radius: 50%; background: radial-gradient(ellipse at center, rgba(0,0,0,.55), transparent 70%); animation: ns-shadow-in 1.2s ease .2s both; }
        .ns-halo { position: absolute; inset: -16%; border-radius: 50%; background: radial-gradient(circle, rgba(46,200,120,.38), transparent 66%); animation: ns-halo-in 1.4s ease both, ns-pulse 2.2s ease-in-out 1.4s infinite; }
        .ns-spin { position: absolute; inset: -5%; border-radius: 50%; padding: 2px; background: conic-gradient(from 0deg, transparent 0 55%, rgba(60,210,130,.95) 92%, transparent 100%); -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; animation: ns-fade-in .6s ease .5s both, ns-rot 1.8s linear infinite; }
        @keyframes ns-swing { 0% { transform: rotateY(-95deg) rotateX(18deg) scale(.55); opacity: 0; } 35% { opacity: 1; } 70% { transform: rotateY(10deg) rotateX(-3deg) scale(1.04); } 100% { transform: rotateY(0) rotateX(0) scale(1); opacity: 1; } }
        @keyframes ns-float { 0%,100% { transform: rotateY(-5deg) rotateX(2deg); } 50% { transform: rotateY(5deg) rotateX(-2deg); } }
        @keyframes ns-sweep { to { transform: translateX(380%) skewX(-12deg); } }
        @keyframes ns-shadow-in { from { opacity: 0; transform: scaleX(.4); } to { opacity: 1; transform: scaleX(1); } }
        @keyframes ns-halo-in { from { opacity: 0; transform: scale(.6); } to { opacity: .8; transform: scale(1); } }
        @keyframes ns-glow-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes ns-fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes ns-pulse { 0%,100% { opacity: .6; transform: scale(.97); } 50% { opacity: 1; transform: scale(1.05); } }
        @keyframes ns-rot { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
