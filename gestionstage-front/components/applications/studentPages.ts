import { apiFetch, extractArray } from '@/lib/api';

export async function studentPages<T extends {id: number}>(
  endpoint: '/cvs' | '/candidatures',
  signal: AbortSignal,
  until?: (item: T) => boolean,
): Promise<T[]> {
  const items = new Map<number, T>();
  let last = 1;
  for (let page = 1; page <= last; page++) {
    const response = await apiFetch(endpoint + '?page=' + page, {signal});
    if (!response.ok) throw new Error('Chargement impossible. Réessayez dans un instant.');
    const result = await response.json();
    for (const item of extractArray(result) as T[]) {
      items.set(item.id, item);
      if (until?.(item)) return [item];
    }
    last = result.data?.last_page ?? result.meta?.last_page ?? 1;
  }
  return Array.from(items.values());
}
