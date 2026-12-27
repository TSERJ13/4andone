"use client";

import React, { useEffect, useState } from 'react';
import { Smartphone, Share, PlusSquare, Download, MoreVertical } from 'lucide-react';

type Platform = 'android' | 'ios' | 'desktop';

const detect = (): Platform => {
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua) || (ua.includes('macintosh') && navigator.maxTouchPoints > 1)) return 'ios';
  if (/android/.test(ua)) return 'android';
  return 'desktop';
};

const card: React.CSSProperties = { background: '#161616', border: '1px solid rgba(255,255,255,.1)', borderRadius: 18, padding: 22, marginBottom: 16 };
const primaryBtn: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 8, background: '#ef4444', color: '#fff', padding: '13px 22px', borderRadius: 999, fontWeight: 700, textDecoration: 'none', border: 0, cursor: 'pointer', fontSize: 16 };
const ghostBtn: React.CSSProperties = { ...primaryBtn, background: 'rgba(255,255,255,.1)' };

function AndroidCard({ highlight }: { highlight: boolean }) {
  return (
    <section style={{ ...card, borderColor: highlight ? 'rgba(239,68,68,.6)' : card.border as string }}>
      <h2 style={{ fontSize: 20, margin: '0 0 6px' }}>Android app</h2>
      <p style={{ opacity: 0.75, margin: '0 0 14px' }}>Download the file and open it. If Android asks, allow installing from this source, then tap Install. If Play Protect warns, choose &ldquo;Install anyway&rdquo;.</p>
      <a href="/downloads/4andone.apk" download style={primaryBtn}><Download size={18} /> Download for Android (.apk)</a>
      <p style={{ opacity: 0.5, fontSize: 13, margin: '12px 0 0' }}>Or install the web app: browser menu <MoreVertical size={12} style={{ verticalAlign: 'middle' }} /> → Install app.</p>
    </section>
  );
}

function IosCard({ highlight }: { highlight: boolean }) {
  const steps = [
    { icon: <Share size={18} />, text: <>Open 4and.one in <strong>Safari</strong> and tap the <strong>Share</strong> button</> },
    { icon: <PlusSquare size={18} />, text: <>Choose <strong>Add to Home Screen</strong></> },
    { icon: null, text: <>Tap <strong>Add</strong>. The 4and.one icon appears on your Home Screen and opens full screen like an app.</> },
  ];
  return (
    <section style={{ ...card, borderColor: highlight ? 'rgba(239,68,68,.6)' : card.border as string }}>
      <h2 style={{ fontSize: 20, margin: '0 0 6px' }}>iPhone &amp; iPad</h2>
      <p style={{ opacity: 0.75, margin: '0 0 14px' }}>No App Store needed. Add 4and.one to your Home Screen:</p>
      <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 10 }}>
        {steps.map((s, i) => (
          <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ width: 28, height: 28, borderRadius: '50%', background: '#ef4444', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 13, flex: 'none' }}>{i + 1}</span>
            <span style={{ flex: 1 }}>{s.text}</span>
            {s.icon && <span style={{ opacity: 0.7 }}>{s.icon}</span>}
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function DownloadPage() {
  const [platform, setPlatform] = useState<Platform | null>(null);
  useEffect(() => { setPlatform(detect()); }, []);

  const ordered: Platform[] = platform === 'ios' ? ['ios', 'android'] : ['android', 'ios'];

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '32px 20px 140px', color: '#fff' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
        <Smartphone size={28} />
        <h1 style={{ fontSize: 30, fontWeight: 800, margin: 0 }}>Download the app</h1>
      </div>
      <p style={{ opacity: 0.7, margin: '0 0 24px' }}>
        {platform === 'ios' ? 'We detected an iPhone or iPad. Here is how to get the app:'
          : platform === 'android' ? 'We detected an Android phone. Here is your app:'
          : 'Get 4and.one on your phone:'}
      </p>
      {platform && ordered.map(p => p === 'android'
        ? <AndroidCard key={p} highlight={platform === 'android'} />
        : <IosCard key={p} highlight={platform === 'ios'} />)}
    </div>
  );
}
