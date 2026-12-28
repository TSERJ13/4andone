"use client";

import React, { useEffect, useRef, useState } from 'react';
import { useAuth, TelegramUser } from '@/context/AuthContext';
import { Send } from 'lucide-react';
import { isNativeApp, openInSystemBrowser } from '@/utils/nativePlatform';

export const TelegramLogin: React.FC = () => {
  const { login } = useAuth();
  const scriptContainerRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [iosApp, setIosApp] = useState(false);
  useEffect(() => { setIosApp(isNativeApp()); }, []);

  useEffect(() => {
    const botName = process.env.NEXT_PUBLIC_TELEGRAM_BOT_NAME || 'fourandoneauthbot';
    
    // Define the callback function globally so Telegram can call it
    (window as any).onTelegramAuth = (user: TelegramUser) => {
      login(user);
    };

    if (scriptContainerRef.current && !iosApp) {
      scriptContainerRef.current.innerHTML = '';
      const script = document.createElement('script');
      script.src = "https://telegram.org/js/telegram-widget.js?22";
      script.setAttribute('data-telegram-login', botName);
      script.setAttribute('data-size', 'large');
      script.setAttribute('data-radius', '20');
      script.setAttribute('data-onauth', 'onTelegramAuth(user)');
      script.setAttribute('data-request-access', 'write');
      script.async = true;

      scriptContainerRef.current.appendChild(script);

      // Ready = the widget's iframe is in the DOM (script onload fires before
      // the iframe exists, so it would hide the placeholder too early).
      const observer = new MutationObserver(() => {
        if (scriptContainerRef.current?.querySelector('iframe')) {
          setIsLoaded(true);
        }
      });

      observer.observe(scriptContainerRef.current, { childList: true, subtree: true });

      // Fallback for slow networks: reveal whatever is there after 4s
      const timer = setTimeout(() => setIsLoaded(true), 4000);

      return () => {
        observer.disconnect();
        clearTimeout(timer);
        delete (window as any).onTelegramAuth;
      };
    }

    return () => {
      delete (window as any).onTelegramAuth;
    };
  }, [login, iosApp]);

  // Native apps: the Telegram widget cannot work inside the app, so sign-in
  // happens in the phone's browser and comes back through and4music://auth.
  if (iosApp) {
    return (
      <div className="telegram-login-wrapper">
        <button
          type="button"
          onClick={() => openInSystemBrowser(`${window.location.origin}/auth/telegram-app`)}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 10, height: 46, padding: '0 22px', borderRadius: 23, border: 0, background: '#2AABEE', color: '#fff', fontWeight: 700, fontSize: 15, cursor: 'pointer' }}
        >
          <Send size={18} /> Log in with Telegram
        </button>
      </div>
    );
  }

  return (
    <div className="telegram-login-wrapper">
      {!isLoaded && (
        <div className="telegram-instant-placeholder">
          <Send size={16} className="animate-pulse text-sky-400" />
          <span>Connecting Telegram...</span>
        </div>
      )}
      <div 
        ref={scriptContainerRef} 
        id="telegram-script-container" 
        className={`centered-widget ${isLoaded ? 'widget-ready' : 'widget-loading'}`} 
      />
      <style jsx>{`
        .telegram-login-wrapper {
          display: flex;
          justify-content: center;
          align-items: center;
          width: 100%;
          min-height: 48px;
          position: relative;
        }
        .telegram-instant-placeholder {
          position: absolute;
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(36, 161, 222, 0.15);
          border: 1px solid rgba(36, 161, 222, 0.3);
          color: #38bdf8;
          font-size: 13px;
          font-weight: 600;
          padding: 10px 20px;
          border-radius: 20px;
          box-shadow: 0 4px 15px rgba(36, 161, 222, 0.2);
          z-index: 1;
        }
        .centered-widget {
          display: flex;
          justify-content: center;
          align-items: center;
          min-width: 200px;
          min-height: 44px;
          background: transparent !important;
          border-radius: 20px;
          overflow: hidden;
          transition: opacity 0.2s ease;
        }
        .widget-loading {
          opacity: 0;
        }
        .widget-ready {
          opacity: 1;
        }
      `}</style>
    </div>
  );
};
