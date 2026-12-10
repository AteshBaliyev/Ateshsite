import { cert, getApps, initializeApp, type App, type ServiceAccount } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import type { Bucket } from '@google-cloud/storage';
import { firebaseConfig } from '@/lib/firebase';

const ADMIN_APP_NAME = 'atesh-firebase-admin';

function normalizePrivateKey(key: string): string {
  return key.includes('\\n') ? key.replace(/\\n/g, '\n') : key;
}

/**
 * Parses Firebase Service Account credentials from JSON, Base64-encoded JSON, or discrete env variables.
 */
export function parseServiceAccount(): ServiceAccount | null {
  const rawKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY?.trim();

  if (rawKey) {
    try {
      const jsonStr = rawKey.startsWith('{')
        ? rawKey
        : Buffer.from(rawKey, 'base64').toString('utf8');
      const parsed = JSON.parse(jsonStr) as {
        project_id?: string;
        projectId?: string;
        client_email?: string;
        clientEmail?: string;
        private_key?: string;
        privateKey?: string;
      };

      const projectId = parsed.project_id || parsed.projectId || firebaseConfig.projectId;
      const clientEmail = parsed.client_email || parsed.clientEmail;
      const privateKey = parsed.private_key || parsed.privateKey;

      if (clientEmail && privateKey) {
        return {
          projectId,
          clientEmail,
          privateKey: normalizePrivateKey(privateKey),
        };
      }
    } catch (err) {
      console.error('FIREBASE_SERVICE_ACCOUNT_KEY parse xətası:', err);
    }
  }

  const envClientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const envPrivateKey = process.env.FIREBASE_PRIVATE_KEY?.trim();

  if (envClientEmail && envPrivateKey) {
    return {
      projectId: process.env.FIREBASE_PROJECT_ID?.trim() || firebaseConfig.projectId,
      clientEmail: envClientEmail,
      privateKey: normalizePrivateKey(envPrivateKey),
    };
  }

  return null;
}

export function isFirebaseAdminConfigured(): boolean {
  return parseServiceAccount() !== null;
}

export function getAdminApp(): App | null {
  const existing = getApps().find((a) => a.name === ADMIN_APP_NAME);
  if (existing) return existing;

  const serviceAccount = parseServiceAccount();
  if (!serviceAccount) return null;

  return initializeApp(
    {
      credential: cert(serviceAccount),
      storageBucket: firebaseConfig.storageBucket,
    },
    ADMIN_APP_NAME
  );
}

let adminFirestoreConfigured = false;

export function getAdminFirestore(): Firestore | null {
  const app = getAdminApp();
  if (!app) return null;
  const db = getFirestore(app);
  if (!adminFirestoreConfigured) {
    adminFirestoreConfigured = true;
    try {
      db.settings({ ignoreUndefinedProperties: true });
    } catch {
      // Settings already applied across hot reloads
    }
  }
  return db;
}

export function getAdminStorageBucket(): Bucket | null {
  const app = getAdminApp();
  if (!app) return null;
  return getStorage(app).bucket(firebaseConfig.storageBucket);
}
