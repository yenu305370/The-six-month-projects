export interface Page<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
}

export function toPage<T>(
  items: readonly T[],
  limit = 50,
  offset = 0,
): Page<T> {
  return {
    data: items.slice(offset, offset + limit),
    total: items.length,
    limit,
    offset,
  };
}
