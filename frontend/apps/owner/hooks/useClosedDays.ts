import type { ClosedDay } from '@tellthebarber/shared';
import { useEffect, useState } from 'react';
import { subscribeToClosedDays } from '../services/scheduleService';

export function useClosedDays() {
  const [closedDays, setClosedDays] = useState<ClosedDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToClosedDays(
      (nextClosedDays) => {
        setClosedDays(nextClosedDays);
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

  return { closedDays, loading, error };
}
