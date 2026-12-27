"use client";

import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';

type Platform = 'android' | 'ios' | 'desktop';

const detect = (): Platform => {
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua) || (ua.includes('macintosh') && navigator.maxTouchPoints > 1)) return 'ios';
  if (/android/.test(ua)) return 'android';
  return 'desktop';
};

const AndroidLogo = () => (
  <svg viewBox="0 0 24 24" width="30" height="30" fill="#3ddc84" aria-hidden="true">
    <path d="M17.6 9.48l1.84-3.18a.38.38 0 0 0-.66-.38l-1.86 3.22a11.5 11.5 0 0 0-9.84 0L5.22 5.92a.38.38 0 0 0-.66.38L6.4 9.48A10.78 10.78 0 0 0 1 18h22a10.78 10.78 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z" />
  </svg>
);

const AppleLogo = () => (
  <svg viewBox="0 0 24 24" width="30" height="30" fill="#ffffff" aria-hidden="true">
    <path d="M16.37 1.43c0 1.14-.46 2.22-1.2 3.01-.8.84-2.1 1.5-3.17 1.41-.13-1.1.42-2.25 1.15-3.01.8-.85 2.18-1.47 3.22-1.41zM20.5 17.1c-.55 1.27-.82 1.83-1.53 2.95-1 1.56-2.4 3.5-4.14 3.52-1.55.02-1.95-1-4.05-.99-2.1.01-2.54 1.01-4.09.99-1.74-.02-3.07-1.77-4.07-3.33-2.8-4.37-3.1-9.5-1.37-12.24 1.23-1.94 3.17-3.08 4.99-3.08 1.86 0 3.02 1.02 4.56 1.02 1.49 0 2.4-1.02 4.55-1.02 1.62 0 3.34.88 4.57 2.4-4.01 2.2-3.36 7.93.58 9.78z" />
  </svg>
);

export default function DownloadPage() {
  const [platform, setPlatform] = useState<Platform | null>(null);
  useEffect(() => { setPlatform(detect()); }, []);
  const iosFirst = platform === 'ios';

  const android = (
    <div key="android" className={`dl-card ${platform === 'android' ? 'dl-mine' : ''}`}>
      <div className="dl-head">
        <AndroidLogo />
        <div>
          <h2>Android</h2>
          <p>APK · ready to install</p>
        </div>
      </div>
      <a href="/downloads/4andone.apk" download className="dl-btn"><Download size={19} /> Download</a>
      <p className="dl-hint">Open the file and allow &ldquo;install from this source&rdquo; if asked. If Play Protect warns, choose &ldquo;Install anyway&rdquo;.</p>
    </div>
  );

  const ios = (
    <div key="ios" className={`dl-card ${platform === 'ios' ? 'dl-mine' : ''}`}>
      <div className="dl-head">
        <AppleLogo />
        <div>
          <h2>iPhone &amp; iPad</h2>
          <p>iOS app</p>
        </div>
        <span className="dl-soon">Soon</span>
      </div>
      <button type="button" className="dl-btn dl-btn-off" disabled>Coming soon</button>
      <p className="dl-hint">Meanwhile: in Safari tap <b>Share</b> → <b>Add to Home Screen</b>.</p>
    </div>
  );

  return (
    <div className="dl-page">
      <img src="/icons/icon-192x192.png" alt="" className="dl-logo" />
      <h1>Get the 4and.one app</h1>
      <p className="dl-sub">Your dance music, one tap from the Home Screen.</p>
      {iosFirst ? [ios, android] : [android, ios]}

      <style>{`
        .dl-page { max-width: 440px; margin: 0 auto; padding: 28px 18px 140px; text-align: center; color: #fff; }
        .dl-logo { width: 84px; height: 84px; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,.5); }
        .dl-page h1 { font-size: 24px; font-weight: 800; margin: 16px 0 4px; letter-spacing: -.01em; }
        .dl-sub { font-size: 14px; opacity: .65; margin: 0 0 22px; }
        .dl-card { text-align: left; background: #151515; border: 1px solid rgba(255,255,255,.09); border-radius: 18px; padding: 18px; margin-bottom: 14px; }
        .dl-card.dl-mine { border-color: rgba(239,68,68,.55); }
        .dl-head { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }
        .dl-head h2 { font-size: 18px; font-weight: 700; margin: 0; }
        .dl-head p { font-size: 13px; opacity: .6; margin: 2px 0 0; }
        .dl-soon { margin-left: auto; font-size: 11px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; padding: 5px 10px; border-radius: 999px; background: rgba(255,255,255,.12); }
        .dl-btn { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; height: 48px; border-radius: 14px; background: #ef4444; color: #fff; font-weight: 700; font-size: 16px; text-decoration: none; border: 0; }
        .dl-btn-off { background: rgba(255,255,255,.1); color: rgba(255,255,255,.5); cursor: default; }
        .dl-hint { font-size: 13px; opacity: .6; line-height: 1.45; margin: 12px 0 0; }
      `}</style>
    </div>
  );
}
