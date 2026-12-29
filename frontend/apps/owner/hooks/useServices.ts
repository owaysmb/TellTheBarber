import type { Service } from '@tellthebarber/shared';
import { useEffect, useState } from 'react';
import { subscribeToServices } from '../services/servicesService';

export function useServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToServices(
      (nextServices) => {
        setServices(nextServices);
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

  return { services, loading, error };
}
