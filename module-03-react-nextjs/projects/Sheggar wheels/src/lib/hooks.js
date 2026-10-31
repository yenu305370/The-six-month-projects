'use client';
// Reads seeded data during rendering, then uses TanStack Query for browser-storage data.
import { useQuery } from '@tanstack/react-query';
import { initializeSeedData, withSeedSnapshot } from './db';
import { useSeedData } from '@/components/SeedDataProvider';

export function useDb(selector, deps = [], { serverSnapshot = true } = {}) {
  const seedData = useSeedData();
  const query = useQuery({
    queryKey: ['browser-data', selector.toString(), ...deps],
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    initialDataUpdatedAt: 0,
    queryFn: () => {
      if (typeof window === 'undefined') return undefined;
      initializeSeedData();
      return selector();
    },
    initialData: serverSnapshot && seedData
      ? withSeedSnapshot(seedData, selector)
      : undefined,
  });

  return { ready: !query.isPending, data: query.data, error: query.error };
}
