import type { DocumentData, Unsubscribe } from 'firebase/firestore';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import {
  COLLECTIONS,
  WEEKDAYS,
  WORKING_HOURS_DOCUMENT_ID,
  type BreakPeriod,
  type ClosedDay,
  type DailyWorkingHours,
  type Weekday,
  type WeeklySchedule,
  type WorkingHoursDocument,
} from '@tellthebarber/shared';
import { DEFAULT_WEEKLY_SCHEDULE, DEFAULT_WORKING_HOURS } from '../constants/schedule';
import { getFirebaseFirestore } from './firebase';

function toBreaks(value: unknown): BreakPeriod[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map((item) => {
    const breakItem = item as Partial<BreakPeriod>;
    return {
      startTime: String(breakItem.startTime ?? ''),
      endTime: String(breakItem.endTime ?? ''),
    };
  });
}

function toDailyWorkingHours(day: Weekday, value: unknown): DailyWorkingHours {
  const fallback = DEFAULT_WEEKLY_SCHEDULE[day];
  const item = (value ?? {}) as Partial<DailyWorkingHours>;

  return {
    isWorking: Boolean(item.isWorking ?? fallback.isWorking),
    openTime: String(item.openTime ?? fallback.openTime),
    closeTime: String(item.closeTime ?? fallback.closeTime),
    breaks: toBreaks(item.breaks),
  };
}

function toWeeklySchedule(value: unknown): WeeklySchedule {
  const source = (value ?? {}) as Record<string, unknown>;

  return WEEKDAYS.reduce<WeeklySchedule>((schedule, day) => {
    schedule[day] = toDailyWorkingHours(day, source[day]);
    return schedule;
  }, {} as WeeklySchedule);
}

function toWorkingHours(data: DocumentData): WorkingHoursDocument {
  return {
    schedule: toWeeklySchedule(data.schedule),
    slotIntervalMinutes: Number(
      data.slotIntervalMinutes ?? DEFAULT_WORKING_HOURS.slotIntervalMinutes,
    ),
    bufferMinutes: Number(data.bufferMinutes ?? DEFAULT_WORKING_HOURS.bufferMinutes),
    bookingWindowDays: Number(
      data.bookingWindowDays ?? DEFAULT_WORKING_HOURS.bookingWindowDays,
    ),
    updatedAt: String(data.updatedAt ?? ''),
  };
}

export function subscribeToWorkingHours(
  onData: (workingHours: WorkingHoursDocument) => void,
  onError: (message: string) => void,
): Unsubscribe {
  const reference = doc(
    getFirebaseFirestore(),
    COLLECTIONS.workingHours,
    WORKING_HOURS_DOCUMENT_ID,
  );

  return onSnapshot(
    reference,
    (snapshot) => {
      onData(snapshot.exists() ? toWorkingHours(snapshot.data()) : DEFAULT_WORKING_HOURS);
    },
    (error) => onError(error.message),
  );
}

export async function saveWorkingHours(
  workingHours: Omit<WorkingHoursDocument, 'updatedAt'>,
): Promise<void> {
  await setDoc(
    doc(getFirebaseFirestore(), COLLECTIONS.workingHours, WORKING_HOURS_DOCUMENT_ID),
    {
      ...workingHours,
      updatedAt: new Date().toISOString(),
    },
  );
}

export function subscribeToClosedDays(
  onData: (closedDays: ClosedDay[]) => void,
  onError: (message: string) => void,
): Unsubscribe {
  const closedDaysQuery = query(
    collection(getFirebaseFirestore(), COLLECTIONS.closedDays),
    orderBy('date', 'asc'),
  );

  return onSnapshot(
    closedDaysQuery,
    (snapshot) => {
      onData(
        snapshot.docs.map((item) => ({
          date: String(item.data().date ?? item.id),
          reason: String(item.data().reason ?? ''),
          createdAt: String(item.data().createdAt ?? ''),
        })),
      );
    },
    (error) => onError(error.message),
  );
}

export async function addClosedDay(date: string, reason: string): Promise<void> {
  await setDoc(doc(getFirebaseFirestore(), COLLECTIONS.closedDays, date), {
    date,
    reason: reason.trim(),
    createdAt: new Date().toISOString(),
  });
}

export async function removeClosedDay(date: string): Promise<void> {
  await deleteDoc(doc(getFirebaseFirestore(), COLLECTIONS.closedDays, date));
}
