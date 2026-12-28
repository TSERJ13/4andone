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
