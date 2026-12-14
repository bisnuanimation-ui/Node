import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.chromatypestudio.app',
  appName: 'Chromatype Studio',
  webDir: 'dist',
  server: {
    url: 'https://chromatype-studio-2.ai.studio',
    cleartext: true,
  },
};

export default config;
