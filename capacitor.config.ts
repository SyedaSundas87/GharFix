import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.gharfix.app',
  appName: 'GharFix',
  webDir: 'dist',
  server: {
    // Ensures the WebView origin is https://localhost (matches CORS allowlist in server.ts)
    androidScheme: 'https',
    // Allow the WebView to navigate/fetch from our Cloud Run backend
    allowNavigation: ['khidmatgar-cjq6e42ila-el.a.run.app', 'n8ndigitalstudio.duckdns.org'],
  },
};

export default config;

