import type { CapacitorConfig } from '@capacitor/cli';
const config: CapacitorConfig = {
  appId: 'se.matplaneraren.app',
  appName: 'Matplaneraren',
  webDir: 'dist',
  android: { allowMixedContent: false },
};
export default config;