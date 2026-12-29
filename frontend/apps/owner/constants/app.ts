import type { AppointmentStatus, Weekday } from '@tellthebarber/shared';

export const WEEKDAY_LABELS: Record<Weekday, string> = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  sunday: 'Sunday',
};

export const STATUS_LABELS: Record<AppointmentStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
  completed: 'Completed',
};

export const STATUS_TONES: Record<
  AppointmentStatus,
  'success' | 'warning' | 'danger' | 'info'
> = {
  pending: 'warning',
  confirmed: 'info',
  cancelled: 'danger',
  completed: 'success',
};

export const APPOINTMENT_FILTERS: { label: string; value: AppointmentStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Confirmed', value: 'confirmed' },
  { label: 'Completed', value: 'completed' },
  { label: 'Cancelled', value: 'cancelled' },
];

export const CURRENCY_LABEL = 'JD';
