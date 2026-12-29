import type { DocumentData, Unsubscribe } from 'firebase/firestore';
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import {
  COLLECTIONS,
  type Appointment,
  type AppointmentStatus,
  type BookedService,
} from '@tellthebarber/shared';
import { getFirebaseFirestore } from './firebase';

interface RawDocument {
  id: string;
  data: DocumentData;
}

interface UserRecord {
  id: string;
  name: string;
  phone: string;
  appointmentIds: string[];
}

interface ServiceRecord {
  id: string;
  name: string;
  price: number;
  durationMinutes: number;
}

interface LookupIndex {
  usersById: Map<string, UserRecord>;
  usersByPhone: Map<string, UserRecord>;
  usersByAppointmentId: Map<string, UserRecord>;
  servicesById: Map<string, ServiceRecord>;
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function firstString(...values: unknown[]): string {
  for (const value of values) {
    const text = asString(value);
    if (text) {
      return text;
    }
  }

  return '';
}

function normalizePhone(value: unknown): string {
  return asString(value).replace(/\D/g, '');
}

function toStringList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => {
      if (typeof item === 'string') {
        return item;
      }

      if (item && typeof item === 'object') {
        const record = item as Record<string, unknown>;
        return firstString(record.id, record.appointmentId);
      }

      return '';
    })
    .filter(Boolean);
}

function toUserRecord(id: string, data: DocumentData): UserRecord {
  return {
    id,
    name: firstString(data.name, data.displayName),
    phone: firstString(data.phoneNumber, data.phone, data.contact, id),
    appointmentIds: toStringList(data.appointments ?? data.appointmentIds),
  };
}

function toServiceRecord(id: string, data: DocumentData): ServiceRecord {
  return {
    id,
    name: firstString(data.name),
    price: Number(data.price ?? 0),
    durationMinutes: Number(data.durationMinutes ?? 0),
  };
}

function createLookupIndex(
  users: UserRecord[],
  services: ServiceRecord[],
): LookupIndex {
  const usersById = new Map<string, UserRecord>();
  const usersByPhone = new Map<string, UserRecord>();
  const usersByAppointmentId = new Map<string, UserRecord>();
  const servicesById = new Map<string, ServiceRecord>();

  for (const user of users) {
    usersById.set(user.id, user);

    const phone = normalizePhone(user.phone);
    if (phone) {
      usersByPhone.set(phone, user);
    }

    for (const appointmentId of user.appointmentIds) {
      if (!usersByAppointmentId.has(appointmentId)) {
        usersByAppointmentId.set(appointmentId, user);
      }
    }
  }

  for (const service of services) {
    servicesById.set(service.id, service);
  }

  return {
    usersById,
    usersByPhone,
    usersByAppointmentId,
    servicesById,
  };
}

function findUser(
  id: string,
  data: DocumentData,
  lookups: LookupIndex,
): UserRecord | undefined {
  const explicitIds = [data.customerId, data.userId, data.uid];

  for (const value of explicitIds) {
    const user = lookups.usersById.get(asString(value));
    if (user) {
      return user;
    }
  }

  const contact = normalizePhone(
    firstString(
      data.contact,
      data.customerPhoneNumber,
      data.customerPhone,
      data.phoneNumber,
      data.phone,
    ),
  );

  if (contact) {
    const user = lookups.usersByPhone.get(contact);
    if (user) {
      return user;
    }
  }

  return lookups.usersByAppointmentId.get(id);
}

function getServiceSource(data: DocumentData): unknown {
  if (Array.isArray(data.services)) {
    return data.services;
  }

  if (Array.isArray(data.serviceIds)) {
    return data.serviceIds;
  }

  if (data.serviceId || data.service) {
    return [data.serviceId ?? data.service];
  }

  return [];
}

function toBookedServices(
  value: unknown,
  servicesById: Map<string, ServiceRecord>,
): BookedService[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item): BookedService | null => {
      if (typeof item === 'string') {
        const service = servicesById.get(item);
        if (!service) {
          return null;
        }

        return {
          serviceId: service.id,
          name: service.name,
          price: service.price,
          durationMinutes: service.durationMinutes,
        };
      }

      if (!item || typeof item !== 'object') {
        return null;
      }

      const record = item as Record<string, unknown>;
      const serviceId = firstString(record.serviceId, record.id);
      const service = serviceId ? servicesById.get(serviceId) : undefined;
      const name = firstString(record.name, service?.name);

      if (!serviceId && !name) {
        return null;
      }

      return {
        serviceId,
        name,
        price: Number(record.price ?? service?.price ?? 0),
        durationMinutes: Number(
          record.durationMinutes ?? service?.durationMinutes ?? 0,
        ),
      };
    })
    .filter((service): service is BookedService => service !== null);
}

function toAppointmentStatus(value: unknown): AppointmentStatus {
  const status = asString(value).toLowerCase();

  if (
    status === 'pending' ||
    status === 'confirmed' ||
    status === 'cancelled' ||
    status === 'completed'
  ) {
    return status;
  }

  return 'pending';
}

function toAppointment(
  id: string,
  data: DocumentData,
  lookups: LookupIndex,
): Appointment {
  const user = findUser(id, data, lookups);
  const customerPhoneNumber = firstString(
    data.contact,
    data.customerPhoneNumber,
    data.customerPhone,
    data.phoneNumber,
    data.phone,
    user?.phone,
    user?.id,
  );
  const services = toBookedServices(getServiceSource(data), lookups.servicesById);

  return {
    id,
    customerId: firstString(user?.id, data.customerId, data.userId, data.uid, customerPhoneNumber),
    customerName: firstString(data.name, data.customerName, user?.name),
    customerPhoneNumber,
    date: firstString(data.date, data.appointmentDate),
    startTime: firstString(data.startTime, data.time),
    endTime: firstString(data.endTime),
    services,
    totalPrice: Number(
      data.totalPrice ??
        services.reduce((total, service) => total + service.price, 0),
    ),
    totalDurationMinutes: Number(
      data.totalDurationMinutes ??
        services.reduce((total, service) => total + service.durationMinutes, 0),
    ),
    status: toAppointmentStatus(data.status),
    notes: firstString(data.notes),
    createdAt: firstString(data.createdAt),
    updatedAt: firstString(data.updatedAt),
  };
}

function subscribeToLookups(
  onChange: (lookups: LookupIndex) => void,
): Unsubscribe {
  let users: UserRecord[] = [];
  let services: ServiceRecord[] = [];

  const emit = () => {
    onChange(createLookupIndex(users, services));
  };

  const unsubscribeUsers = onSnapshot(
    collection(getFirebaseFirestore(), COLLECTIONS.users),
    (snapshot) => {
      users = snapshot.docs.map((item) => toUserRecord(item.id, item.data()));
      emit();
    },
    (error) => {
      console.log('USERS ERROR', error.code, error.message);
    },
  );

  const unsubscribeServices = onSnapshot(
    collection(getFirebaseFirestore(), COLLECTIONS.services),
    (snapshot) => {
      services = snapshot.docs.map((item) => toServiceRecord(item.id, item.data()));
      emit();
    },
    (error) => {
      console.log('SERVICES ERROR', error.code, error.message);
    },
  );

  return () => {
    unsubscribeUsers();
    unsubscribeServices();
  };
}

export function subscribeToAppointments(
  onData: (appointments: Appointment[]) => void,
  onError: (message: string) => void,
): Unsubscribe {
  const appointmentsQuery = query(
    collection(getFirebaseFirestore(), COLLECTIONS.appointments),
    orderBy('date', 'asc'),
  );
  let appointmentDocs: RawDocument[] = [];
  let hasAppointments = false;
  let lookups = createLookupIndex([], []);

  const emit = () => {
    if (!hasAppointments) {
      return;
    }

    onData(
      appointmentDocs.map((item) => toAppointment(item.id, item.data, lookups)),
    );
  };

  const unsubscribeAppointments = onSnapshot(
    appointmentsQuery,
    (snapshot) => {
      appointmentDocs = snapshot.docs.map((item) => ({
        id: item.id,
        data: item.data(),
      }));
      hasAppointments = true;
      emit();
    },
    (error) => {
      console.log('APPOINTMENTS ERROR', error.code, error.message);
      onError(error.message);
    },
  );

  const unsubscribeLookups = subscribeToLookups((nextLookups) => {
    lookups = nextLookups;
    emit();
  });

  return () => {
    unsubscribeAppointments();
    unsubscribeLookups();
  };
}

export function subscribeToAppointment(
  id: string,
  onData: (appointment: Appointment | null) => void,
  onError: (message: string) => void,
): Unsubscribe {
  let appointmentDoc: RawDocument | null | undefined;
  let lookups = createLookupIndex([], []);

  const emit = () => {
    if (appointmentDoc === undefined) {
      return;
    }

    if (!appointmentDoc) {
      onData(null);
      return;
    }

    onData(toAppointment(appointmentDoc.id, appointmentDoc.data, lookups));
  };

  const unsubscribeAppointment = onSnapshot(
    doc(getFirebaseFirestore(), COLLECTIONS.appointments, id),
    (snapshot) => {
      appointmentDoc = snapshot.exists()
        ? { id: snapshot.id, data: snapshot.data() }
        : null;
      emit();
    },
    (error) => {
      console.log('APPOINTMENT ERROR', error.code, error.message);
      onError(error.message);
    },
  );

  const unsubscribeLookups = subscribeToLookups((nextLookups) => {
    lookups = nextLookups;
    emit();
  });

  return () => {
    unsubscribeAppointment();
    unsubscribeLookups();
  };
}

export async function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus,
): Promise<void> {
  await updateDoc(doc(getFirebaseFirestore(), COLLECTIONS.appointments, id), {
    status,
    updatedAt: new Date().toISOString(),
  });
}
