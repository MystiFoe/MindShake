import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

/**
 * MindShake AI - Secure Firebase Configuration
 * 
 * This module uses a multi-layered retrieval strategy:
 * 1. process.env (Vite 'define' injection)
 * 2. import.meta.env (Vite native environment)
 * 3. Hardcoded fallbacks (MigSak Project Defaults)
 */

const getSafeEnv = (key: string, fallback: string): string => {
  // Layer 1: Global process.env (Reliable for build-time injection)
  try {
    if (typeof process !== 'undefined' && process.env && (process.env as any)[key]) {
      return (process.env as any)[key];
    }
  } catch (e) {}

  // Layer 2: import.meta.env (Vite native)
  try {
    const meta = import.meta as any;
    if (meta && meta.env && meta.env[key]) {
      return meta.env[key];
    }
  } catch (e) {}

  // Layer 3: Project Defaults (Ensures the app always runs)
  return fallback;
};

const firebaseConfig = {
  apiKey: getSafeEnv('VITE_FIREBASE_API_KEY', 'AIzaSyBMTOkcQlEgXwi32PaZV50UUMqEXMEhzss'),
  authDomain: getSafeEnv('VITE_FIREBASE_AUTH_DOMAIN', 'mindshake-ai.firebaseapp.com'),
  projectId: getSafeEnv('VITE_FIREBASE_PROJECT_ID', 'mindshake-ai'),
  storageBucket: getSafeEnv('VITE_FIREBASE_STORAGE_BUCKET', 'mindshake-ai.firebasestorage.app'),
  messagingSenderId: getSafeEnv('VITE_FIREBASE_MESSAGING_SENDER_ID', '129292727856'),
  appId: getSafeEnv('VITE_FIREBASE_APP_ID', '1:129292727856:web:ee360ba1b0adb37c0f1ff5')
};

// Initialize Firebase with the resolved configuration
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Log status for MigSak diagnostic logs
console.debug('Neural Link initialized: Firebase SDK Active');
