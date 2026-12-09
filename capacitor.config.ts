import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'ph.csetutor.app',
  appName: 'CSE-Jhong',
  webDir: 'dist',
  android: {
    backgroundColor: '#F8F8FA',
  },
  plugins: {
    StatusBar: {
      style: 'DEFAULT',
      backgroundColor: '#0F766E',
    },
  },
};

export default config;
