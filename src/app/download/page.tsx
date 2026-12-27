import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Download the app · 4and.one',
  description: 'Install 4and.one on your phone: Android app (APK) or iPhone home-screen app.',
};

export default function DownloadPage() {
  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '32px 20px 140px', color: '#fff' }}>
      <h1 style={{ fontSize: 30, fontWeight: 800, margin: '0 0 8px' }}>Get the 4and.one app</h1>
      <p style={{ opacity: 0.7, margin: '0 0 28px' }}>The app opens the same 4and.one you use in the browser, so it is always up to date.</p>

      <section style={{ background: '#161616', border: '1px solid rgba(255,255,255,.1)', borderRadius: 16, padding: 20, marginBottom: 16 }}>
        <h2 style={{ fontSize: 20, margin: '0 0 6px' }}>Android</h2>
        <p style={{ opacity: 0.75, margin: '0 0 14px' }}>Download the file and open it. If Android asks, allow installing from this source (Chrome or Files).</p>
        <a href="/downloads/4andone.apk" download
          style={{ display: 'inline-block', background: '#ef4444', color: '#fff', padding: '12px 20px', borderRadius: 999, fontWeight: 700, textDecoration: 'none' }}>
          Download for Android (.apk)
        </a>
      </section>

      <section style={{ background: '#161616', border: '1px solid rgba(255,255,255,.1)', borderRadius: 16, padding: 20 }}>
        <h2 style={{ fontSize: 20, margin: '0 0 6px' }}>iPhone</h2>
        <p style={{ opacity: 0.75, margin: 0 }}>Open 4and.one in Safari, tap the Share button, then <strong>Add to Home Screen</strong>.</p>
      </section>
    </div>
  );
}
