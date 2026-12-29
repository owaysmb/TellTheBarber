import type { Appointment } from '@tellthebarber/shared';
import { useEffect, useMemo, useState } from 'react';
import { subscribeToAppointments } from '../services/appointmentsService';

function compareAppointments(first: Appointment, second: Appointment): number {
  return `${first.date} ${first.startTime}`.localeCompare(`${second.date} ${second.startTime}`);
}

export function useAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToAppointments(
      (nextAppointments) => {
        setAppointments([...nextAppointments].sort(compareAppointments));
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

  const sortedAppointments = useMemo(
    () => [...appointments].sort(compareAppointments),
    [appointments],
  );

  return { appointments: sortedAppointments, loading, error };
}
