import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy – 4and.one',
  description: 'How 4and.one handles your data.',
};

const wrap: React.CSSProperties = { maxWidth: 760, margin: '0 auto', padding: '32px 20px 80px', color: '#eaeaea', lineHeight: 1.65, fontSize: 16 };
const h2: React.CSSProperties = { fontSize: 20, margin: '28px 0 8px', color: '#fff' };

export default function PrivacyPage() {
  return (
    <main style={wrap}>
      <h1 style={{ fontSize: 30, color: '#fff' }}>Privacy Policy</h1>
      <p>Last updated: December 2026. This policy applies to the 4and.one website (www.4and.one) and the 4and.one apps for Android and iPhone, which show the same service.</p>

      <h2 style={h2}>What we collect</h2>
      <ul>
        <li><strong>Account information</strong> – if you sign in: your email address and display name.</li>
        <li><strong>Your activity</strong> – tracks you play, favourites, playlists and listening history, so they appear on all your devices.</li>
        <li><strong>Downloaded tracks</strong> – saved only on your own device for offline listening. You can delete them at any time in the app.</li>
        <li><strong>Technical data</strong> – basic technical information (such as device type and errors) needed to run and protect the service.</li>
      </ul>

      <h2 style={h2}>What we do not do</h2>
      <ul>
        <li>We do not sell your personal data.</li>
        <li>We do not show advertising and do not use your data for advertising.</li>
        <li>We do not track you across other companies&apos; apps or websites.</li>
      </ul>

      <h2 style={h2}>How we use it</h2>
      <p>To provide the music service, keep your library and history in sync, handle your subscription or access, keep the service secure, and improve it.</p>

      <h2 style={h2}>Service providers</h2>
      <p>We use trusted providers to run the service, such as hosting and database services (Vercel and Supabase) and a payment provider for paid access. They process data only to provide their service to us. We do not store full payment card details.</p>

      <h2 style={h2}>Your choices</h2>
      <p>You can view and change your account information, remove downloads and history, or ask us to delete your account and data by contacting us below.</p>

      <h2 style={h2}>Children</h2>
      <p>The service is not directed to children under 13.</p>

      <h2 style={h2}>Contact</h2>
      <p>Questions or deletion requests: <a href="mailto:4andonestudio@gmail.com" style={{ color: '#ff5a5f' }}>4andonestudio@gmail.com</a></p>
    </main>
  );
}
