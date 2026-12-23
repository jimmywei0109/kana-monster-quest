import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.kanamonster.quest',
  appName: '假名小怪獸：日語冒險',
  webDir: 'dist',
  android: {
    backgroundColor: '#FFF9F0',
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;
