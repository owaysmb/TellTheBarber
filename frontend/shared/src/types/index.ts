export type Weekday =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export const WEEKDAYS: Weekday[] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
];

export interface BreakPeriod {
  startTime: string;
  endTime: string;
}

export interface DailyWorkingHours {
  isWorking: boolean;
  openTime: string;
  closeTime: string;
  breaks: BreakPeriod[];
}

export type WeeklySchedule = Record<Weekday, DailyWorkingHours>;

export interface WorkingHoursDocument {
  schedule: WeeklySchedule;
  slotIntervalMinutes: number;
  bufferMinutes: number;
  bookingWindowDays: number;
  updatedAt: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ClosedDay {
  date: string;
  reason: string;
  createdAt: string;
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export interface BookedService {
  serviceId: string;
  name: string;
  price: number;
  durationMinutes: number;
}

export interface Appointment {
  id: string;
  customerId: string;
  customerName: string;
  customerPhoneNumber: string;
  date: string;
  startTime: string;
  endTime: string;
  services: BookedService[];
  totalPrice: number;
  totalDurationMinutes: number;
  status: AppointmentStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface AvailabilitySlot {
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

export interface AvailabilityDay {
  date: string;
  isClosed: boolean;
  slots: AvailabilitySlot[];
}

export type UserRole = 'customer' | 'owner';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phoneNumber: string;
  role: UserRole;
  createdAt: string;
}

export const COLLECTIONS = {
  users: 'users',
  services: 'services',
  appointments: 'appointments',
  workingHours: 'workingHours',
  closedDays: 'closedDays',
  availability: 'availability',
} as const;

export const WORKING_HOURS_DOCUMENT_ID = 'main';
