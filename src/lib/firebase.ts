import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore/lite';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'AIzaSyC72uvmePsixZe_Qkm6YKZMxPRJjRrdIhQ',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'atesh-83b0d.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'atesh-83b0d',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'atesh-83b0d.firebasestorage.app',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '518164971998',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '1:518164971998:web:448f938694dc29abb15d4f',
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || 'G-EVM9L1SGV4',
};

/**
 * Initialize Firebase App safely for both Server (Node.js) and Browser environments.
 */
export function getFirebaseApp(): FirebaseApp {
  return getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
}

/**
 * Returns stateless Firestore Lite client (optimal for Next.js App Router / Vercel Serverless).
 */
export function getFirestoreDb(): Firestore {
  return getFirestore(getFirebaseApp());
}

/**
 * Returns Firebase Storage instance bound to configured bucket.
 */
export function getFirebaseStorage(): FirebaseStorage {
  return getStorage(getFirebaseApp());
}

/**
 * Initializes Firebase Analytics exclusively in supported browser environments.
 */
export async function initFirebaseAnalytics(): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const { isSupported, getAnalytics } = await import('firebase/analytics');
    if (await isSupported()) {
      getAnalytics(getFirebaseApp());
    }
  } catch {
    // Ignore analytics errors when blocked by browser privacy extensions
  }
}
