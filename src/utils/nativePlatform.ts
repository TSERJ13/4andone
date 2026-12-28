/** True only inside the iPhone/iPad app (Capacitor iOS shell). The website and Android are unaffected. */
export const isIosApp = (): boolean => {
  if (typeof window === 'undefined') return false;
  const cap = (window as { Capacitor?: { getPlatform?: () => string; isNativePlatform?: () => boolean } }).Capacitor;
  try {
    return !!cap?.isNativePlatform?.() && cap.getPlatform?.() === 'ios';
  } catch {
    return false;
  }
};

/** True inside the Android app (Capacitor Android shell). */
export const isAndroidApp = (): boolean => {
  if (typeof window === 'undefined') return false;
  const cap = (window as { Capacitor?: { getPlatform?: () => string; isNativePlatform?: () => boolean } }).Capacitor;
  try {
    return !!cap?.isNativePlatform?.() && cap.getPlatform?.() === 'android';
  } catch {
    return false;
  }
};

/** True inside either native app. */
export const isNativeApp = (): boolean => isIosApp() || isAndroidApp();

/** Opens a page in the phone's real browser (Safari / Chrome), outside the app. */
export const openInSystemBrowser = (url: string): void => {
  const w = window as { Capacitor?: { Plugins?: { BackgroundAudio?: { openBrowser?: (o: { url: string }) => Promise<unknown> } } } };
  const plugin = w.Capacitor?.Plugins?.BackgroundAudio;
  if (isAndroidApp() && plugin?.openBrowser) {
    plugin.openBrowser({ url }).catch(() => window.open(url, '_blank'));
    return;
  }
  window.open(url, '_blank');
};
