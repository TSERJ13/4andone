"use client";

import React, { useEffect, useState } from 'react';
import { Download, WifiOff, Headphones, Zap, ShieldCheck, Smartphone, Copy, Check } from 'lucide-react';

type Platform = 'android' | 'ios' | 'desktop';

const detect = (): Platform => {
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua) || (ua.includes('macintosh') && navigator.maxTouchPoints > 1)) return 'ios';
  if (/android/.test(ua)) return 'android';
  return 'desktop';
};

const AndroidLogo = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="#3ddc84" aria-hidden="true">
    <path d="M17.6 9.48l1.84-3.18a.38.38 0 0 0-.66-.38l-1.86 3.22a11.5 11.5 0 0 0-9.84 0L5.22 5.92a.38.38 0 0 0-.66.38L6.4 9.48A10.78 10.78 0 0 0 1 18h22a10.78 10.78 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z" />
  </svg>
);

const FEATURES = [
  { icon: <Headphones size={20} />, title: 'Plays with the screen off', text: 'Keep dancing — music continues in your pocket, even when the phone is locked.' },
  { icon: <WifiOff size={20} />, title: 'Offline downloads', text: 'Save tracks to the phone and play them anywhere, without internet.' },
  { icon: <Zap size={20} />, title: 'Final Mode & speed control', text: 'Competition-style programs with automatic fades, at the tempo you choose.' },
  { icon: <ShieldCheck size={20} />, title: 'Always up to date', text: 'New music and features appear automatically — no need to reinstall.' },
];

const STEPS = [
  { n: 1, title: 'Download', text: 'Tap the green button to download the file (3 MB).' },
  { n: 2, title: 'Open the file', text: 'Open it from the notification or the Downloads folder. If asked, allow “Install from this source”.' },
  { n: 3, title: 'Install & dance', text: 'If Play Protect warns you, choose “Install anyway”. Then open 4and.one from your Home Screen.' },
];

export default function DownloadPage() {
  const [platform, setPlatform] = useState<Platform | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => { setPlatform(detect()); }, []);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/download`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard blocked */ }
  };

  const onAndroid = platform === 'android';

  return (
    <div className="dl-page">
      <div className="dl-glow" aria-hidden="true" />

      <header className="dl-hero">
        <img src="/icons/icon-192x192.png" alt="4and.one" className="dl-logo" />
        <h1>4and.one for Android</h1>
        <p className="dl-sub">Your dance music, one tap from the Home Screen.</p>
      </header>

      <section className="dl-card" aria-label="Download for Android">
        <div className="dl-card-top">
          <span className="dl-chip"><AndroidLogo /> Android</span>
          <span className="dl-meta">Version 1.2 · 3 MB</span>
        </div>
        <a href="/downloads/4andone.apk" download className="dl-btn">
          <Download size={21} /> Download the app
        </a>
        {platform && !onAndroid && (
          <div className="dl-other">
            <Smartphone size={16} />
            <span>
              {platform === 'ios'
                ? 'This app is for Android phones. On iPhone, use 4and.one in Safari.'
                : 'Open this page on your Android phone to install.'}
            </span>
            {platform === 'desktop' && (
              <button type="button" className="dl-copy" onClick={copyLink}>
                {copied ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy link</>}
              </button>
            )}
          </div>
        )}
      </section>

      <section className="dl-section" aria-label="How to install">
        <h2>Install in 3 steps</h2>
        <ol className="dl-steps">
          {STEPS.map(s => (
            <li key={s.n}>
              <span className="dl-num">{s.n}</span>
              <div><b>{s.title}</b><p>{s.text}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section className="dl-section" aria-label="What you get">
        <h2>Why use the app</h2>
        <div className="dl-grid">
          {FEATURES.map(f => (
            <div className="dl-feat" key={f.title}>
              <span className="dl-ico">{f.icon}</span>
              <b>{f.title}</b>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <p className="dl-foot">The file is signed by 4and.one. Questions? <a href="/privacy">Privacy</a></p>

      <style>{`
        .dl-page { position: relative; max-width: 520px; margin: 0 auto; padding: 34px 18px 150px; color: #fff; overflow: hidden; }
        .dl-glow { position: absolute; top: -120px; left: 50%; width: 520px; height: 420px; transform: translateX(-50%); background: radial-gradient(closest-side, rgba(239,68,68,.32), rgba(239,68,68,0)); pointer-events: none; }
        .dl-hero { position: relative; text-align: center; margin-bottom: 26px; }
        .dl-logo { width: 96px; height: 96px; border-radius: 24px; box-shadow: 0 14px 40px rgba(0,0,0,.55), 0 0 0 1px rgba(255,255,255,.08); }
        .dl-page h1 { font-size: 28px; font-weight: 800; margin: 18px 0 6px; letter-spacing: -.02em; }
        .dl-sub { font-size: 15px; opacity: .65; margin: 0; }

        .dl-card { position: relative; background: linear-gradient(180deg, #1b1b1b, #121212); border: 1px solid rgba(255,255,255,.1); border-radius: 22px; padding: 20px; box-shadow: 0 18px 50px rgba(0,0,0,.45); }
        .dl-card-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
        .dl-chip { display: inline-flex; align-items: center; gap: 8px; font-weight: 700; font-size: 14px; padding: 7px 12px; border-radius: 999px; background: rgba(61,220,132,.12); border: 1px solid rgba(61,220,132,.25); }
        .dl-meta { font-size: 13px; opacity: .55; }
        .dl-btn { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; height: 56px; border-radius: 16px; background: linear-gradient(180deg, #f05252, #dc2626); color: #fff; font-weight: 800; font-size: 17px; text-decoration: none; box-shadow: 0 10px 28px rgba(239,68,68,.35); transition: transform .12s ease, box-shadow .12s ease; }
        .dl-btn:active { transform: scale(.98); box-shadow: 0 4px 14px rgba(239,68,68,.35); }
        .dl-other { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 14px; padding: 11px 13px; border-radius: 12px; background: rgba(255,255,255,.06); font-size: 13px; line-height: 1.4; }
        .dl-other span { flex: 1 1 200px; opacity: .8; }
        .dl-copy { display: inline-flex; align-items: center; gap: 6px; border: 0; background: rgba(255,255,255,.12); color: #fff; font-size: 12.5px; font-weight: 700; padding: 7px 11px; border-radius: 999px; cursor: pointer; }

        .dl-section { margin-top: 34px; }
        .dl-section h2 { font-size: 13px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; opacity: .5; margin: 0 0 14px 2px; }
        .dl-steps { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
        .dl-steps li { display: flex; gap: 14px; align-items: flex-start; background: #141414; border: 1px solid rgba(255,255,255,.07); border-radius: 16px; padding: 14px; }
        .dl-num { flex: none; width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; font-weight: 800; font-size: 14px; background: rgba(239,68,68,.16); color: #f87171; }
        .dl-steps b { font-size: 15px; }
        .dl-steps p { margin: 3px 0 0; font-size: 13.5px; line-height: 1.45; opacity: .62; }

        .dl-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .dl-feat { background: #141414; border: 1px solid rgba(255,255,255,.07); border-radius: 16px; padding: 14px; }
        .dl-ico { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 12px; background: rgba(239,68,68,.14); color: #f87171; margin-bottom: 10px; }
        .dl-feat b { display: block; font-size: 14px; line-height: 1.25; }
        .dl-feat p { margin: 5px 0 0; font-size: 12.5px; line-height: 1.45; opacity: .6; }
        @media (max-width: 380px) { .dl-grid { grid-template-columns: 1fr; } }

        .dl-foot { text-align: center; font-size: 12.5px; opacity: .45; margin-top: 30px; }
        .dl-foot a { color: inherit; text-decoration: underline; }
      `}</style>
    </div>
  );
}
