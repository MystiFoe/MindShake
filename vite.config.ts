
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, (process as any).cwd(), '');
  
  return {
    plugins: [react()],
    define: {
      'process.env': {
        ...env,
        API_KEY: process.env.API_KEY || env.API_KEY,
      }
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            'react-vendor': ['react', 'react-dom', 'react-window'],
            'firebase-vendor': ['firebase/app', 'firebase/auth'],
            'sentry-vendor': ['@sentry/react'],
            'analytics-vendor': ['posthog-js'],
          }
        }
      },
      chunkSizeWarningLimit: 600,
      sourcemap: false,
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: mode === 'production',
          drop_debugger: true
        }
      }
    },
    server: {
      port: 3000,
      open: true
    }
  };
});
