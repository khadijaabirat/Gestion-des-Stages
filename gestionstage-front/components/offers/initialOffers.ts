import { serverApi } from '@/lib/api';
import { displayOffer, offerParams } from './offers';

export type CatalogueProps = { searchParams: Record<string, string | string[] | undefined> };

export async function initialOffers({searchParams}: CatalogueProps) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (typeof value === 'string') query.set(key, value);
    else if (value?.length) query.set(key, value[0]);
  }
  const initialQuery = offerParams(query).toString();
  try {
    const res = await fetch(serverApi() + '/offres-stage?' + initialQuery, {
      cache: 'no-store', signal: AbortSignal.timeout(10000),
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const {data, meta} = await res.json();
      if (Array.isArray(data)) return {
        initialOffers: data.map(item => displayOffer(item)),
        initialQuery,
        initialPagination: { total: meta?.total ?? data.length, last_page: meta?.last_page || 1 },
      };
    }
  } catch {
    // The client retries the same query if the internal API is unavailable.
  }
  return {initialOffers: []};
}
