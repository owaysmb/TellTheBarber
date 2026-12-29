import {
  getFirebaseApp,
  getFirebaseAuth,
  getFirebaseFirestore,
  isFirebaseConfigured,
} from '@tellthebarber/shared';

export { getFirebaseApp, getFirebaseAuth, getFirebaseFirestore, isFirebaseConfigured };

export function assertFirebaseConfigured(): void {
  if (!isFirebaseConfigured) {
    throw new Error(
      'Firebase is not configured. Add the EXPO_PUBLIC_FIREBASE_* values to frontend/apps/owner/.env.',
    );
  }
}
