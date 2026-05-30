// Firebase Realtime Database sync (no Auth — local password auth only)
// Works with firebase v9+ modular SDK

import type { BusinessData } from '../types';

// ─── Lazy imports to avoid bundler issues ─────────────────────────────────────
let _db: unknown = null;
let _initialized = false;

const firebaseConfig = {
  apiKey: 'AIzaSyBCFQjbRSZdLqvSdsinh043pHIC0a5tfr8',
  authDomain: 'andrik-94bb6.firebaseapp.com',
  databaseURL: 'https://andrik-94bb6-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'andrik-94bb6',
  storageBucket: 'andrik-94bb6.firebasestorage.app',
  messagingSenderId: '1041553409790',
  appId: '1:1041553409790:web:d5d65b5159e2d6db1907af',
};

export const businessId = 'default';
export const firebaseEnabled = true;
export const auth = null;

const DB_PATH = `businesses/${businessId}`;

async function getDB(): Promise<unknown> {
  if (_db) return _db;
  if (_initialized) return null;
  _initialized = true;
  try {
    // Dynamic imports so bundler doesn't fail if firebase isn't installed
    const { initializeApp, getApps, getApp } = await import('firebase/app');
    const { getDatabase } = await import('firebase/database');
    const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    _db = getDatabase(app);
    return _db;
  } catch {
    return null;
  }
}

// ─── Auth stubs (local password auth only) ────────────────────────────────────
export async function firebaseSignIn(_email: string, _password: string) { return null; }
export function firebaseCreateAuthErrorMessage(_error: unknown): string { return ''; }
export function firebaseAuthErrorMessage(_error: unknown): string { return ''; }
export async function firebaseCreateUser(_email: string, _password: string): Promise<null> { return null; }
export async function firebaseSignOut(): Promise<void> { return; }
export async function firebaseChangePassword(
  _email: string,
  _current: string,
  _next: string,
): Promise<void> { return; }

// ─── Read once ────────────────────────────────────────────────────────────────
export async function loadBusiness(): Promise<BusinessData | null> {
  try {
    const db = await getDB();
    if (!db) return null;
    const { ref, onValue, off } = await import('firebase/database');
    return await new Promise<BusinessData | null>((resolve) => {
      const dbRef = ref(db as Parameters<typeof ref>[0], DB_PATH);
      onValue(
        dbRef,
        (snapshot) => {
          off(dbRef);
          const val = snapshot.val() as BusinessData | null;
          resolve(val ?? null);
        },
        () => resolve(null),
        { onlyOnce: true },
      );
    });
  } catch {
    return null;
  }
}

// ─── Write ────────────────────────────────────────────────────────────────────
export async function saveBusiness(data: BusinessData): Promise<void> {
  try {
    const db = await getDB();
    if (!db) return;
    const { ref, set } = await import('firebase/database');
    const clean = JSON.parse(JSON.stringify(data)) as BusinessData;
    await set(ref(db as Parameters<typeof ref>[0], DB_PATH), clean);
  } catch {
    // ignore — local state still updated
  }
}

// ─── Real-time listener ───────────────────────────────────────────────────────
export function subscribeBusiness(
  onData: (data: BusinessData) => void,
): () => void {
  let unsubscribed = false;
  let cleanupFn: (() => void) | null = null;

  getDB().then(async (db) => {
    if (!db || unsubscribed) return;
    try {
      const { ref, onValue, off } = await import('firebase/database');
      const dbRef = ref(db as Parameters<typeof ref>[0], DB_PATH);
      onValue(
        dbRef,
        (snapshot) => {
          const val = snapshot.val() as BusinessData | null;
          if (val) onData(val);
        },
        () => {},
      );
      cleanupFn = () => off(dbRef);
    } catch {
      // ignore
    }
  }).catch(() => {});

  return () => {
    unsubscribed = true;
    cleanupFn?.();
  };
}

export async function updateBusinessField(path: string, value: unknown): Promise<void> {
  try {
    const db = await getDB();
    if (!db) return;
    const { ref, update } = await import('firebase/database');
    await update(ref(db as Parameters<typeof ref>[0], `${DB_PATH}/${path}`), value as Record<string, unknown>);
  } catch {}
}

export async function uploadBusinessImage(
  _uri: string,
  _folder: string,
): Promise<string | undefined> {
  return undefined;
}
