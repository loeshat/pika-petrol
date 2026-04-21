import type { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Pika Petrol',
  slug: 'pika-petrol',
  version: '1.0.0',
  orientation: 'portrait',
  scheme: 'pikapetrol',
  userInterfaceStyle: 'light',
  icon: './assets/icon.png',
  splash: {
    image: './assets/splash.png',
    resizeMode: 'contain',
    backgroundColor: '#F7F0E2',
  },
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'com.pikapetrol.app',
  },
  android: {
    package: 'com.pikapetrol.app',
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#F7F0E2',
    },
  },
  web: {
    bundler: 'metro',
    output: 'static',
  },
  plugins: [
    './plugins/fix-android-build',
    'expo-router',
    'expo-sqlite',
    [
      'expo-splash-screen',
      {
        backgroundColor: '#F7F0E2',
        image: './assets/splash.png',
        imageWidth: 200,
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  newArchEnabled: true,
  extra: {
    eas: {
      projectId: 'YOUR_EAS_PROJECT_ID',
    },
  },
});
