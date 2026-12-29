import type { DocumentData, Unsubscribe } from 'firebase/firestore';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import { COLLECTIONS, type Service } from '@tellthebarber/shared';
import { getFirebaseFirestore } from './firebase';

export interface ServiceInput {
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  isActive: boolean;
}

function toService(id: string, data: DocumentData): Service {
  return {
    id,
    name: String(data.name ?? ''),
    description: String(data.description ?? ''),
    price: Number(data.price ?? 0),
    durationMinutes: Number(data.durationMinutes ?? 0),
    isActive: Boolean(data.isActive ?? true),
    createdAt: String(data.createdAt ?? ''),
    updatedAt: String(data.updatedAt ?? ''),
  };
}

export function subscribeToServices(
  onData: (services: Service[]) => void,
  onError: (message: string) => void,
): Unsubscribe {
  const servicesQuery = query(
    collection(getFirebaseFirestore(), COLLECTIONS.services),
    orderBy('name', 'asc'),
  );

  return onSnapshot(
    servicesQuery,
    (snapshot) => {
      onData(snapshot.docs.map((item) => toService(item.id, item.data())));
    },
    (error) => onError(error.message),
  );
}

export async function createService(input: ServiceInput): Promise<void> {
  const now = new Date().toISOString();

  await addDoc(collection(getFirebaseFirestore(), COLLECTIONS.services), {
    ...input,
    createdAt: now,
    updatedAt: now,
  });
}

export async function updateService(id: string, input: ServiceInput): Promise<void> {
  await updateDoc(doc(getFirebaseFirestore(), COLLECTIONS.services, id), {
    ...input,
    updatedAt: new Date().toISOString(),
  });
}

export async function setServiceActive(id: string, isActive: boolean): Promise<void> {
  await updateDoc(doc(getFirebaseFirestore(), COLLECTIONS.services, id), {
    isActive,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteService(id: string): Promise<void> {
  await deleteDoc(doc(getFirebaseFirestore(), COLLECTIONS.services, id));
}
