"use client";

import { useEffect } from 'react';

type CapacitorWindow = Window & {
  Capacitor?: {
    isNativePlatform?: () => boolean;
    Plugins?: { BackgroundAudio?: { start: (o: { title?: string; text?: string }) => Promise<unknown>; stop: () => Promise<unknown> } };
  };
};

/**
 * Only does something inside the Android app: while any audio is playing it asks the app to run a
 * foreground service, so the music keeps playing with the screen off or the app in the background.
 * Also asks the system to keep downloaded tracks (browser storage) from being cleared when space is low.
 */
export default function NativeAppBridge() {
  useEffect(() => {
    const cap = (window as CapacitorWindow).Capacitor;
    if (!cap?.isNativePlatform?.()) return;

    navigator.storage?.persist?.().catch(() => { /* not supported */ });

    let running = false;
    let stopTimer: ReturnType<typeof setTimeout> | undefined;
    const bg = () => (window as CapacitorWindow).Capacitor?.Plugins?.BackgroundAudio;

    const anyPlaying = () => Array.from(document.querySelectorAll('audio, video')).some(m => !(m as HTMLMediaElement).paused && !(m as HTMLMediaElement).ended);

    const onPlay = () => {
      if (stopTimer) { clearTimeout(stopTimer); stopTimer = undefined; }
      if (running) return;
      running = true;
      const title = navigator.mediaSession?.metadata?.title || '4and.one';
      const text = navigator.mediaSession?.metadata?.artist || 'Playing';
      bg()?.start({ title, text }).catch(() => { running = false; });
    };
    const onStopLike = () => {
      if (stopTimer) clearTimeout(stopTimer);
      // Between two songs (and Final Mode rests) the element pauses briefly: stop only after a calm 20 s.
      stopTimer = setTimeout(() => {
        stopTimer = undefined;
        if (anyPlaying()) return;
        running = false;
        bg()?.stop().catch(() => { /* ignore */ });
      }, 20000);
    };

    document.addEventListener('playing', onPlay, true);
    document.addEventListener('pause', onStopLike, true);
    document.addEventListener('ended', onStopLike, true);
    if (anyPlaying()) onPlay();
    return () => {
      document.removeEventListener('playing', onPlay, true);
      document.removeEventListener('pause', onStopLike, true);
      document.removeEventListener('ended', onStopLike, true);
      if (stopTimer) clearTimeout(stopTimer);
    };
  }, []);
  return null;
}
