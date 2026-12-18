import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.gharfix.app',
  appName: 'GharFix',
  webDir: 'dist',
  server: {
    // Ensures the WebView origin is https://localhost (matches CORS allowlist in server.ts)
    androidScheme: 'https',
    // Allow the WebView to call the GharFix backend on Vercel
    allowNavigation: ['gharfix-eight.vercel.app'],
  },
};

export default config;

