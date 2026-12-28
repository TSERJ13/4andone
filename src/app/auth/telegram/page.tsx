"use client";

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, TelegramUser } from '@/context/AuthContext';

/**
 * Landing page of Telegram's redirect-style sign-in (used inside the phone app,
 * where the usual pop-up window cannot work). Telegram sends the signed user
 * data in the address; we hand it to the same login the widget uses — the
 * server still verifies Telegram's signature.
 */
export default function TelegramAuthReturn() {
  const router = useRouter();
  const { login } = useAuth();
  const done = useRef(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (done.current) return;
    done.current = true;
    const q = new URLSearchParams(window.location.search);
    const id = Number(q.get('id'));
    const hash = q.get('hash');
    const authDate = Number(q.get('auth_date'));
    if (!id || !hash || !authDate) { setFailed(true); return; }
    const user: TelegramUser = {
      id,
      first_name: q.get('first_name') || '',
      last_name: q.get('last_name') || undefined,
      username: q.get('username') || undefined,
      photo_url: q.get('photo_url') || undefined,
      auth_date: authDate,
      hash,
    };
    Promise.resolve(login(user)).then(() => router.replace('/')).catch(() => setFailed(true));
  }, [login, router]);

  return (
    <div style={{ minHeight: '60vh', display: 'grid', placeItems: 'center', color: '#fff', textAlign: 'center', padding: 24 }}>
      {failed ? (
        <div>
          <p>Sign-in did not complete.</p>
          <p><a href="/" style={{ color: '#3ea6ff' }}>Back to 4and.one</a></p>
        </div>
      ) : (
        <p>Signing you in…</p>
      )}
    </div>
  );
}
