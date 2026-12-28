"use client";

import React, { useEffect, useRef, useState } from 'react';

/**
 * Opened in Safari from the iPhone app. Runs Telegram's normal sign-in (pop-ups
 * work in Safari), then hands the signed result back to the app through the
 * and4music:// link. The app's server login still verifies Telegram's signature.
 */
export default function TelegramAppSignIn() {
  const box = useRef<HTMLDivElement>(null);
  const [link, setLink] = useState<string | null>(null);

  useEffect(() => {
    const botName = process.env.NEXT_PUBLIC_TELEGRAM_BOT_NAME || 'fourandoneauthbot';
    (window as any).onTelegramAuth = (user: unknown) => {
      const json = JSON.stringify(user);
      const b64 = btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      const url = `and4music://auth?d=${b64}`;
      setLink(url);
      window.location.href = url;
    };
    if (box.current) {
      box.current.innerHTML = '';
      const script = document.createElement('script');
      script.src = 'https://telegram.org/js/telegram-widget.js?22';
      script.setAttribute('data-telegram-login', botName);
      script.setAttribute('data-size', 'large');
      script.setAttribute('data-radius', '20');
      script.setAttribute('data-onauth', 'onTelegramAuth(user)');
      script.setAttribute('data-request-access', 'write');
      script.async = true;
      box.current.appendChild(script);
    }
    return () => { delete (window as any).onTelegramAuth; };
  }, []);

  return (
    <div style={{ minHeight: '70vh', display: 'grid', placeItems: 'center', color: '#fff', textAlign: 'center', padding: 24 }}>
      <div>
        <h1 style={{ fontSize: 22, margin: '0 0 8px' }}>Log in to 4and.one</h1>
        <p style={{ opacity: 0.65, margin: '0 0 22px' }}>Sign in with Telegram, then you will return to the app.</p>
        <div ref={box} style={{ display: 'flex', justifyContent: 'center', minHeight: 48 }} />
        {link && (
          <p style={{ marginTop: 22 }}>
            <a href={link} style={{ display: 'inline-block', background: '#ef4444', color: '#fff', padding: '12px 22px', borderRadius: 14, fontWeight: 700, textDecoration: 'none' }}>
              Open the 4and.one app
            </a>
          </p>
        )}
      </div>
    </div>
  );
}
