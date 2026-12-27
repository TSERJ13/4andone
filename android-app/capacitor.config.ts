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
  android: { allowMixedContent: false },
  backgroundColor: '#000000',
};

export default config;
