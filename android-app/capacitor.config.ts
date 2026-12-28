import type { CapacitorConfig } from '@capacitor/cli';

// The app is a shell around the live site, so every website update reaches the app without a new APK.
const config: CapacitorConfig = {
  appId: 'one.and4.music',
  appName: '4and.one',
  webDir: 'www',
  server: {
    url: 'https://www.4and.one',
    cleartext: false,
  },
  android: { allowMixedContent: false, adjustMarginsForEdgeToEdge: 'auto' },
  backgroundColor: '#16191B',
  plugins: {
    SplashScreen: { launchShowDuration: 1800, launchAutoHide: true, launchFadeOutDuration: 400, backgroundColor: '#16191B', showSpinner: false },
  },
};

export default config;
