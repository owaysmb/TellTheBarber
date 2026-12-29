import type { WorkingHoursDocument } from '@tellthebarber/shared';
import { useEffect, useState } from 'react';
import { DEFAULT_WORKING_HOURS } from '../constants/schedule';
import { subscribeToWorkingHours } from '../services/scheduleService';

export function useWorkingHours() {
  const [workingHours, setWorkingHours] =
    useState<WorkingHoursDocument>(DEFAULT_WORKING_HOURS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToWorkingHours(
      (nextWorkingHours) => {
        setWorkingHours(nextWorkingHours);
        setError(null);
        setLoading(false);
      },
      (message) => {
        setError(message);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, []);

  return { workingHours, loading, error };
}
