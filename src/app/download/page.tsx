"use client";

import React, { useEffect, useState } from 'react';
import { Download, Copy, Check } from 'lucide-react';

type Platform = 'android' | 'ios' | 'desktop';

const detect = (): Platform => {
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua) || (ua.includes('macintosh') && navigator.maxTouchPoints > 1)) return 'ios';
  if (/android/.test(ua)) return 'android';
  return 'desktop';
};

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

  return (
    <div className="dl-page">
      <img src="/icons/android-app-icon.png" alt="4and.one" className="dl-logo" />
      <h1>4and.one</h1>
      <p className="dl-sub">App for Android</p>

      <a href="/downloads/4andone.apk" download className="dl-btn" onClick={() => { fetch('/api/app-download', { method: 'POST', keepalive: true }).catch(() => {}); }}>
        <Download size={19} /> Download
      </a>
      <p className="dl-meta">Version 2.8 · 5 MB</p>

      <p className="dl-hint">
        Open the downloaded file and tap Install. If Play Protect asks, choose <b>Install anyway</b>.
      </p>

      {platform === 'ios' && <p className="dl-note">On iPhone, use 4and.one in Safari.</p>}
      {platform === 'desktop' && (
        <p className="dl-note">
          Open this page on your Android phone.{' '}
          <button type="button" className="dl-copy" onClick={copyLink}>
            {copied ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy link</>}
          </button>
        </p>
      )}

      <style>{`
        .dl-page { max-width: 360px; margin: 0 auto; padding: 72px 24px 150px; text-align: center; color: #fff; }
        .dl-logo { width: 96px; height: 96px; border-radius: 22px; box-shadow: 0 10px 30px rgba(0,0,0,.5); }
        .dl-page h1 { font-size: 26px; font-weight: 800; margin: 18px 0 2px; letter-spacing: -.02em; }
        .dl-sub { font-size: 14px; opacity: .55; margin: 0 0 30px; }
        .dl-btn { display: flex; align-items: center; justify-content: center; gap: 9px; height: 52px; border-radius: 14px; background: #ef4444; color: #fff; font-weight: 700; font-size: 16px; text-decoration: none; transition: transform .12s ease; }
        .dl-btn:active { transform: scale(.98); }
        .dl-meta { font-size: 12.5px; opacity: .4; margin: 10px 0 26px; }
        .dl-hint { font-size: 13px; line-height: 1.5; opacity: .55; margin: 0; }
        .dl-hint b { font-weight: 600; opacity: .9; }
        .dl-note { font-size: 13px; opacity: .6; margin: 22px 0 0; }
        .dl-copy { display: inline-flex; align-items: center; gap: 5px; border: 0; background: rgba(255,255,255,.1); color: #fff; font-size: 12px; font-weight: 600; padding: 5px 10px; border-radius: 999px; cursor: pointer; vertical-align: middle; }
      `}</style>
    </div>
  );
}
