"use client";

import React, { useEffect, useState } from 'react';
import { Download, Share, PlusSquare, Check } from 'lucide-react';

type Platform = 'android' | 'ios' | 'desktop';

const detect = (): Platform => {
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua) || (ua.includes('macintosh') && navigator.maxTouchPoints > 1)) return 'ios';
  if (/android/.test(ua)) return 'android';
  return 'desktop';
};

function Android() {
  return (
    <div className="dl-card">
      <div className="dl-badge">Android</div>
      <a href="/downloads/4andone.apk" download className="dl-btn"><Download size={20} /> Download the app</a>
      <ul className="dl-list">
        <li><Check size={15} /> Open the downloaded file</li>
        <li><Check size={15} /> Allow &ldquo;install from this source&rdquo; if asked</li>
        <li><Check size={15} /> Tap Install (&ldquo;Install anyway&rdquo; if Play Protect asks)</li>
      </ul>
    </div>
  );
}

function Ios() {
  return (
    <div className="dl-card">
      <div className="dl-badge">iPhone &amp; iPad</div>
      <p className="dl-lead">Add 4and.one to your Home Screen. It opens full screen like an app.</p>
      <ol className="dl-steps">
        <li><span>1</span> In Safari tap <b>Share</b> <Share size={16} /></li>
        <li><span>2</span> Choose <b>Add to Home Screen</b> <PlusSquare size={16} /></li>
        <li><span>3</span> Tap <b>Add</b></li>
      </ol>
    </div>
  );
}

export default function DownloadPage() {
  const [platform, setPlatform] = useState<Platform | null>(null);
  const [showOther, setShowOther] = useState(false);
  useEffect(() => { setPlatform(detect()); }, []);

  const main: 'android' | 'ios' = platform === 'ios' ? 'ios' : 'android';
  const other = main === 'ios' ? 'android' : 'ios';
  const render = (p: 'android' | 'ios') => (p === 'android' ? <Android key="a" /> : <Ios key="i" />);

  return (
    <div className="dl-page">
      <img src="/icons/icon-192x192.png" alt="" className="dl-logo" />
      <h1>Get the 4and.one app</h1>
      <p className="dl-sub">Your dance music, one tap from the Home Screen.</p>

      {platform && (
        <>
          {render(main)}
          {platform === 'desktop' ? render(other) : (
            <>
              <button type="button" className="dl-other" onClick={() => setShowOther(v => !v)}>
                {showOther ? 'Hide' : main === 'ios' ? 'Using Android?' : 'Using iPhone?'}
              </button>
              {showOther && render(other)}
            </>
          )}
        </>
      )}

      <style jsx>{`
        .dl-page { max-width: 440px; margin: 0 auto; padding: 28px 18px 140px; text-align: center; color: #fff; }
        .dl-logo { width: 84px; height: 84px; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,.5); }
        h1 { font-size: 24px; font-weight: 800; margin: 16px 0 4px; letter-spacing: -.01em; }
        .dl-sub { font-size: 14px; opacity: .65; margin: 0 0 22px; }
        .dl-card { text-align: left; background: #151515; border: 1px solid rgba(255,255,255,.09); border-radius: 18px; padding: 18px; margin-bottom: 14px; }
        .dl-badge { display: inline-block; font-size: 12px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; opacity: .6; margin-bottom: 12px; }
        .dl-lead { font-size: 14px; opacity: .8; margin: 0 0 14px; line-height: 1.45; }
        .dl-btn { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; height: 50px; border-radius: 14px; background: #ef4444; color: #fff; font-weight: 700; font-size: 16px; text-decoration: none; }
        .dl-list { list-style: none; padding: 0; margin: 14px 0 0; display: grid; gap: 8px; font-size: 13.5px; opacity: .8; }
        .dl-list li { display: flex; gap: 8px; align-items: flex-start; line-height: 1.35; }
        .dl-list :global(svg) { flex: none; margin-top: 2px; color: #22c55e; }
        .dl-steps { list-style: none; padding: 0; margin: 0; display: grid; gap: 10px; font-size: 14.5px; }
        .dl-steps li { display: flex; align-items: center; gap: 10px; }
        .dl-steps span { width: 24px; height: 24px; border-radius: 50%; background: #ef4444; display: grid; place-items: center; font-size: 12px; font-weight: 800; flex: none; }
        .dl-steps :global(svg) { opacity: .7; }
        .dl-other { background: none; border: 0; color: rgba(255,255,255,.6); font-size: 13.5px; text-decoration: underline; cursor: pointer; padding: 8px; margin-bottom: 8px; }
      `}</style>
    </div>
  );
}
