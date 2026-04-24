import { z } from 'zod';

export function createSortSchema<K extends string>(
  allowed: readonly K[],
  defaultSortBy: K,
  defaultOrder: 'asc' | 'desc' = 'desc',
) {
  if (allowed.length === 0) {
    throw new Error('allowed must not be empty');
  }
  const tuple = allowed as unknown as [K, ...K[]];
  return z.object({
    sortBy: z.enum(tuple).default(defaultSortBy),
    order: z.enum(['asc', 'desc']).default(defaultOrder),
  });
}
