import type { ExpoConfig } from 'expo/config';

// One codebase, two apps. Pick which one to build with APP_VARIANT=client | tech
// (see README.md / eas.json). Everything that differs between the apps lives here.
const variant: 'client' | 'tech' = process.env.APP_VARIANT === 'tech' ? 'tech' : 'client';

const V = {
  client: {
    name: process.env.APP_NAME || 'Tadalal',
    slug: 'tadalal-client',
    id: process.env.APP_ID_CLIENT || 'com.tadalal.client',
    scheme: 'tadalal',
    icon: './assets/icon-client.png',
    fg: './assets/adaptive-client.png',
    bg: '#FFFFFF',
    projectId: process.env.EAS_PROJECT_ID_CLIENT,
  },
  tech: {
    name: process.env.APP_NAME || 'Tadalal Technician',
    slug: 'tadalal-technician',
    id: process.env.APP_ID_TECH || 'com.tadalal.technician',
    scheme: 'tadalal-tech',
    icon: './assets/icon-tech.png',
    fg: './assets/adaptive-tech.png',
    bg: '#0F2552',
    projectId: process.env.EAS_PROJECT_ID_TECH,
  },
}[variant];

const config: ExpoConfig = {
  name: V.name,
  slug: V.slug,
  version: '1.0.0',
  orientation: 'portrait',
  icon: V.icon,
  scheme: V.scheme,
  userInterfaceStyle: 'light',
  ios: {
    supportsTablet: false,
    bundleIdentifier: V.id,
    infoPlist: { ITSAppUsesNonExemptEncryption: false },
  },
  android: {
    package: V.id,
    adaptiveIcon: { foregroundImage: V.fg, backgroundColor: V.bg },
    permissions: ['ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION', 'CAMERA'],
  },
  plugins: [
    'expo-router',
    ['expo-splash-screen', { image: './assets/splash.png', imageWidth: 220, backgroundColor: V.bg, resizeMode: 'contain' }],
    'expo-secure-store',
    [
      'expo-location',
      {
        locationWhenInUsePermission:
          variant === 'tech'
            ? 'Tadalal uses your location to show nearby jobs and to let the client follow you while you are on the way.'
            : 'Tadalal uses your location to fill in your address.',
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission: 'Tadalal needs your photos so you can attach pictures to an order.',
        cameraPermission: 'Tadalal needs the camera so you can take pictures for an order.',
      },
    ],
  ],
  experiments: { typedRoutes: false },
  extra: {
    variant,
    // Your server (HTTPS), e.g. https://tadalal.example.com or https://example.com/tadalal
    apiBase: process.env.API_BASE || '',
    // Company code (slug). Leave empty to let the user type it on first launch.
    companyCode: process.env.COMPANY_CODE || '',
    // "1" = users cannot change the server/company inside the app (white-label build)
    lockServer: process.env.LOCK_SERVER === '1',
    ...(V.projectId ? { eas: { projectId: V.projectId } } : {}),
  },
};

export default config;
