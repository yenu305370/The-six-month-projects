import { unstable_cache } from 'next/cache';
import { buildSeed } from './seed';

export const getCachedSeed = unstable_cache(
  async () => buildSeed(),
  ['seed-data-v1'],
  { revalidate: 300, tags: ['seed-data'] },
);
