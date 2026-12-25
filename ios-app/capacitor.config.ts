import type { CapacitorConfig } from '@capacitor/cli';

// Bundle ID: keep identical in App Store Connect / Codemagic.
// Android package is io.github.choitea.teakipedia; iOS uses the same reverse-DNS id.
const config: CapacitorConfig = {
  appId: 'io.github.choitea.teakipedia',
  appName: '티키피디아',
  webDir: 'www',
  backgroundColor: '#1B3B2B',
  ios: {
    contentInset: 'always',
    allowsLinkPreview: false,
    scrollEnabled: true,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: '#1B3B2B',
      showSpinner: false,
    },
    StatusBar: { style: 'DARK', backgroundColor: '#1B3B2B' },
    LocalNotifications: { smallIcon: 'ic_stat_icon_config_sample', iconColor: '#1B3B2B' },
  },
};
export default config;
