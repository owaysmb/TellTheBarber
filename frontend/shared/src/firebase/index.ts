import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
import {
  connectAuthEmulator,
  getAuth,
  initializeAuth,
  type Auth,
  type Persistence,
} from 'firebase/auth';
import {
  connectFirestoreEmulator,
  getFirestore,
  type Firestore,
} from 'firebase/firestore';

const { getReactNativePersistence } = firebaseAuth as typeof firebaseAuth & {
  getReactNativePersistence: (storage: typeof AsyncStorage) => Persistence;
};

declare const process: { env: Record<string, string | undefined> };

export const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? '',
};

export const useFirebaseEmulators =
  process.env.EXPO_PUBLIC_USE_FIREBASE_EMULATORS === 'true';

export const firebaseEmulatorConfig = {
  host: process.env.EXPO_PUBLIC_FIREBASE_EMULATOR_HOST ?? 'localhost',
  authPort: process.env.EXPO_PUBLIC_FIREBASE_AUTH_EMULATOR_PORT ?? '9099',
  firestorePort: process.env.EXPO_PUBLIC_FIREBASE_FIRESTORE_EMULATOR_PORT ?? '8082',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId,
);

export function getFirebaseApp(): FirebaseApp {
  const existingApps = getApps();
  return existingApps.length > 0 ? getApp() : initializeApp(firebaseConfig);
}

let cachedAuth: Auth | undefined;
let authEmulatorConnected = false;

export function getFirebaseAuth(): Auth {
  if (!cachedAuth) {
    const app = getFirebaseApp();

    try {
      cachedAuth = initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage),
      });
    } catch {
      cachedAuth = getAuth(app);
    }
  }

  if (useFirebaseEmulators && !authEmulatorConnected) {
    connectAuthEmulator(
      cachedAuth,
      `http://${firebaseEmulatorConfig.host}:${firebaseEmulatorConfig.authPort}`,
      { disableWarnings: true },
    );
    authEmulatorConnected = true;
  }

  return cachedAuth;
}

let cachedFirestore: Firestore | undefined;
let firestoreEmulatorConnected = false;

export function getFirebaseFirestore(): Firestore {
  if (!cachedFirestore) {
    cachedFirestore = getFirestore(getFirebaseApp());
  }

  if (useFirebaseEmulators && !firestoreEmulatorConnected) {
    connectFirestoreEmulator(
      cachedFirestore,
      firebaseEmulatorConfig.host,
      Number(firebaseEmulatorConfig.firestorePort),
    );
    firestoreEmulatorConnected = true;
  }

  return cachedFirestore;
}
