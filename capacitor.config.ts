import type { CapacitorConfig } from '@capacitor/cli';
const config: CapacitorConfig = {
  appId: 'se.matplaneraren.app',
  appName: 'Matplaneraren',
  webDir: 'dist',
  android: { allowMixedContent: false },
  plugins: { SplashScreen: { launchShowDuration: 1500, backgroundColor: '#F7F8F6', showSpinner: false } },
};
export default config;