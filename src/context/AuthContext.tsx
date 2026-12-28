"use client";

import React, { createContext, useContext, useState, useEffect, useLayoutEffect, useRef } from 'react';
import { saveSessionToken, sessionFetch } from '@/utils/userSession';
import { isIosApp, isNativeApp } from '@/utils/nativePlatform';

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
  is_premium?: boolean;
  subscription_id?: string | null;
}

interface AuthContextType {
  user: TelegramUser | null;
  isAuthenticated: boolean;
  isPremium: boolean;
  login: (user: TelegramUser) => void;
  logout: () => void;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  isSubscriptionModalOpen: boolean;
  setIsSubscriptionModalOpen: (open: boolean) => void;
  activatePremium: (subscriptionId: string) => Promise<void>;
  cancelSubscription: () => Promise<void>;
  /** Changes each time the server session (httpOnly cookie) is (re)established. */
  sessionVersion: number;
  /** Re-read Premium from the server (e.g. right after an invite or promo gave Premium). */
  refreshPremium: (override?: { active: boolean; subscriptionId?: string | null }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<TelegramUser | null>(null);
  const [isPremium, setIsPremium] = useState(false);
  // iPhone app: every Premium feature is open to everyone (payments are not offered there)
  const [iosApp, setIosApp] = useState(false);
  useEffect(() => { setIosApp(isIosApp()); }, []);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
  const [sessionVersion, setSessionVersion] = useState(0);

  // Prove the Telegram login to the server (it checks Telegram's signature
  // with the bot token) and get the httpOnly session cookie that unlocks this
  // account's own data — listening history, profile — on any device.
  const establishServerSession = async (userData: TelegramUser) => {
    try {
      const existing = await sessionFetch('/api/user/session', { cache: 'no-store' });
      if (existing.ok && (await existing.json()).telegramId === userData.id) {
        setSessionVersion(v => v + 1);
        return;
      }
      const initData = (window as unknown as { Telegram?: { WebApp?: { initData?: string } } }).Telegram?.WebApp?.initData;
      // Send every proof we have: Mini App initData and the Login Widget data
      const body = typeof initData === 'string' && initData.includes('hash=')
        ? { initData, user: userData }
        : { user: userData };
      const res = await fetch('/api/user/session', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const data = await res.json().catch(() => null);
        saveSessionToken(data?.token);
        setSessionVersion(v => v + 1);
      } else if (res.status === 503) {
        saveSessionToken(null);
      } else if (res.status === 401) {
        console.warn('[4and.one] Telegram sign-in could not be verified — sign in again to sync your history');
      }
    } catch {
      // offline — the next visit tries again
    }
  };

  // Subscription status from the server (expiry-aware, auto-renews verified
  // PayPal subscriptions). Returns null when it could not be read (offline,
  // server not configured) — callers then keep what they have.
  const fetchPremiumStatus = async (telegramId: number): Promise<{ active: boolean; subscriptionId: string | null } | null> => {
    try {
      let res = await sessionFetch(`/api/user/premium?tid=${encodeURIComponent(String(telegramId))}`, { cache: 'no-store' });
      if (res.status === 401) {
        res = await fetch(`/api/user/premium?tid=${encodeURIComponent(String(telegramId))}`, { cache: 'no-store' });
      }
      if (!res.ok) return null;
      const data = await res.json();
      return { active: !!data.active, subscriptionId: data.subscriptionId ?? null };
    } catch {
      return null;
    }
  };

  // Server-side, PayPal-verified activation. 'unavailable' = the server can't
  // verify right now (not configured / offline) → keep the local premium.
  const activateOnServer = async (telegramId: number, subscriptionId: string): Promise<'active' | 'rejected' | 'unavailable'> => {
    try {
      const res = await sessionFetch('/api/subscription/activate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ telegramId, subscriptionId }),
      });
      if (res.ok) return 'active';
      if ([400, 401, 402, 403, 409].includes(res.status)) return 'rejected';
      return 'unavailable';
    } catch {
      return 'unavailable';
    }
  };

  // Restore user from storage synchronously before paint so the UI never flickers between unauthenticated and authenticated
  useIsoLayoutEffect(() => {
    try {
      const savedUser = localStorage.getItem('4andone-user');
      if (savedUser) {
        const parsedUser = JSON.parse(savedUser);
        if (parsedUser && parsedUser.id) {
          setUser(parsedUser);
          setIsPremium(!!parsedUser.is_premium);
          setIsLoading(false);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    const savedUser = localStorage.getItem('4andone-user');
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        setIsPremium(!!parsedUser.is_premium);
        const sessionReady = establishServerSession(parsedUser);
        // The saved copy can be stale (subscription expired, or granted from the
        // admin panel on another device) — re-check the real status quietly.
        if (parsedUser.id) {
          sessionReady.then(() => fetchPremiumStatus(parsedUser.id)).then(async (status) => {
            if (!status) return; // offline: keep the saved value
            // Paid in this browser but not recorded on the server yet (e.g. the
            // server could not verify at purchase time) → try to record it now.
            if (!status.active && parsedUser.is_premium && typeof parsedUser.subscription_id === 'string'
                && parsedUser.subscription_id.startsWith('I-')) {
              const result = await activateOnServer(parsedUser.id, parsedUser.subscription_id);
              if (result === 'active') {
                const verified = await fetchPremiumStatus(parsedUser.id);
                if (verified?.active) { setIsPremium(true); return; }
              }
            }
            const refreshed = { ...parsedUser, is_premium: status.active, subscription_id: status.subscriptionId ?? undefined };
            setUser(refreshed);
            setIsPremium(status.active);
            try { localStorage.setItem('4andone-user', JSON.stringify(refreshed)); } catch { /* ignore */ }
          });
        }
      } catch {}
    } else if (typeof window !== 'undefined' && (window as any).Telegram?.WebApp?.initDataUnsafe?.user) {
      // Auto-detect & auto-login Telegram WebApp user seamlessly with zero clicks!
      const tgUser = (window as any).Telegram.WebApp.initDataUnsafe.user;
      if (tgUser && tgUser.id) {
        const autoUser: TelegramUser = {
          id: tgUser.id,
          first_name: tgUser.first_name || 'Dancer',
          last_name: tgUser.last_name || '',
          username: tgUser.username || '',
          photo_url: tgUser.photo_url || '',
          auth_date: Math.floor(Date.now() / 1000),
          hash: 'telegram_webapp_auto',
          is_premium: false
        };
        login(autoUser);
      }
    }
    setIsLoading(false);
  }, []);

  const loginRef = useRef<(u: TelegramUser) => Promise<void> | void>(() => {});
  // iPhone app: Safari finished the Telegram sign-in and the native layer hands the signed data over
  useEffect(() => {
    if (!isNativeApp()) return;
    const w = window as unknown as { __pendingTgAuth?: string; __nativeTelegramAuth?: () => void };
    const consume = () => {
      const d = w.__pendingTgAuth;
      w.__pendingTgAuth = undefined;
      if (!d) return;
      try {
        const b64 = d.replace(/-/g, '+').replace(/_/g, '/');
        const json = decodeURIComponent(escape(atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4))));
        const u = JSON.parse(json);
        if (u && u.id && u.hash && u.auth_date) void loginRef.current(u as TelegramUser);
      } catch { /* ignore a malformed link */ }
    };
    w.__nativeTelegramAuth = consume;
    consume();
    return () => { if (w.__nativeTelegramAuth === consume) w.__nativeTelegramAuth = undefined; };
  }, []);

  const login = async (userData: TelegramUser) => {
    await establishServerSession(userData);
    const status = await fetchPremiumStatus(userData.id);
    userData = { ...userData, is_premium: !!status?.active, subscription_id: status?.subscriptionId };

    setUser(userData);
    setIsPremium(!!userData.is_premium);
    localStorage.setItem('4andone-user', JSON.stringify(userData));
    setIsAuthModalOpen(false);


    // Record the profile/visit (server-side; premium columns are not writable here)
    try {
      const country = await fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(3000) })
        .then(r => r.json())
        .catch(() => null);

      await sessionFetch('/api/user/sync', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          telegram_id: userData.id,
          first_name: userData.first_name,
          last_name: userData.last_name ?? null,
          username: userData.username ?? null,
          photo_url: userData.photo_url ?? null,
          country_code: country?.country_code ?? null,
          country_name: country?.country_name ?? null,
        }),
      });
    } catch {
      // Non-critical — don't block login
    }
  };

  const refreshPremium = async (override?: { active: boolean; subscriptionId?: string | null }) => {
    if (!user) return;
    if (override) {
      const immediate = { ...user, is_premium: override.active, subscription_id: override.subscriptionId ?? undefined };
      setUser(immediate);
      setIsPremium(override.active);
      try { localStorage.setItem('4andone-user', JSON.stringify(immediate)); } catch { /* ignore */ }
    }
    const status = await fetchPremiumStatus(user.id);
    if (!status) return;
    const refreshed = { ...user, is_premium: status.active, subscription_id: status.subscriptionId ?? undefined };
    setUser(refreshed);
    setIsPremium(status.active);
    try { localStorage.setItem('4andone-user', JSON.stringify(refreshed)); } catch { /* ignore */ }
  };

  const activatePremium = async (subscriptionId: string) => {
    if (!user) throw new Error('Sign in before subscribing.');
    const result = await activateOnServer(user.id, subscriptionId);
    if (result !== 'active') throw new Error('Payment could not be verified yet. Please retry or contact support.');
    await refreshPremium();
    setIsSubscriptionModalOpen(false);
  };

  const cancelSubscription = async () => {
    if (!user) throw new Error('Sign in to manage your subscription.');
    const response = await sessionFetch('/api/subscription/cancel', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ telegramId: user.id }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Cancellation failed. Please retry.');
    await refreshPremium();
  };

  loginRef.current = login;

  const logout = () => {
    setUser(null);
    setIsPremium(false);
    localStorage.removeItem('4andone-user');
    fetch('/api/user/session', { method: 'DELETE' }).catch(() => {});
    saveSessionToken(null);
    try {
      localStorage.removeItem('4andone_liked_tracks');
      // Also clear user-scoped keys
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('4andone_liked_tracks') || key.startsWith('4andone_recent_cloud_')) {
          localStorage.removeItem(key);
        }
      });
    } catch (e) {}
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isPremium: isPremium || iosApp,
      login,
      logout,
      isLoading,
      isAuthModalOpen,
      setIsAuthModalOpen,
      isSubscriptionModalOpen,
      setIsSubscriptionModalOpen,
      activatePremium,
      cancelSubscription,
      sessionVersion,
      refreshPremium
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
