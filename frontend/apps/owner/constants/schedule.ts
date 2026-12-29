import type { WeeklySchedule, WorkingHoursDocument } from '@tellthebarber/shared';

export const DEFAULT_WEEKLY_SCHEDULE: WeeklySchedule = {
  monday: { isWorking: true, openTime: '09:00', closeTime: '18:00', breaks: [] },
  tuesday: { isWorking: true, openTime: '09:00', closeTime: '18:00', breaks: [] },
  wednesday: { isWorking: true, openTime: '09:00', closeTime: '18:00', breaks: [] },
  thursday: { isWorking: true, openTime: '09:00', closeTime: '18:00', breaks: [] },
  friday: { isWorking: true, openTime: '09:00', closeTime: '18:00', breaks: [] },
  saturday: { isWorking: true, openTime: '09:00', closeTime: '18:00', breaks: [] },
  sunday: { isWorking: false, openTime: '09:00', closeTime: '18:00', breaks: [] },
};

export const DEFAULT_WORKING_HOURS: WorkingHoursDocument = {
  schedule: DEFAULT_WEEKLY_SCHEDULE,
  slotIntervalMinutes: 30,
  bufferMinutes: 10,
  bookingWindowDays: 14,
  updatedAt: '',
};
