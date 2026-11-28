import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.kathmandu.smp.shop',
  appName: 'Kathmandu SMP Shop',
  webDir: 'dist',
  // Keep the Android wrapper on the production HTTPS origin so Supabase
  // Google OAuth uses the same redirect origin as the working website.
  server: {
    url: 'https://kathmandu-shop.pages.dev',
    cleartext: false
  },
  android: {
    allowMixedContent: false
  }
};

export default config;
