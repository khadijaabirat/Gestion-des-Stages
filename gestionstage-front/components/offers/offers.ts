import { companySearchTerm, demoCompanyName } from '@/lib/demoCompanies';

export function displayOffer<T extends { entreprise?: { nom: string } | null }>(offer: T): T {
  const company = offer.entreprise;
  if (!company) return offer;
  const nom = demoCompanyName(company.nom);
  if (nom === company.nom) return offer;
  return { ...offer, entreprise: { ...company, nom } };
}

export type Listing = {
  id: number;
  titre: string;
  description: string;
  localisation: string;
  duree: number;
  date_debut: string | null;
  date_expiration: string | null;
  statut: 'published' | 'draft' | 'closed' | 'expired';
  latitude?: number | string | null;
  longitude?: number | string | null;
  entreprise?: {
    nom: string;
    photo?: string | null;
    est_valide: boolean;
    is_blocked: boolean;
    description?: string | null;
    site_web?: string | null;
  } | null;
};

export type Results = {
  initialOffers: Listing[];
  initialPagination?: {total: number; current_page: number; last_page: number};
  unavailable?: boolean;
};

const frenchDate = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
});

export function displayDate(value: string) {
  const date = new Date(value.slice(0, 10));
  return Number.isNaN(date.getTime()) ? '' : frenchDate.format(date);
}

// Preserve the catalogue context on a return trip without accepting a redirect URL.
export function catalogueQuery(query: {get(name: string): string | null}) {
  const result = new URLSearchParams();
  for (const key of ['q', 'localisation', 'duree', 'sort', 'vue', 'page']) {
    const value = query.get(key);
    if (value) result.set(key, key === 'q' ? demoCompanyName(value) : value);
  }
  return result;
}

export function withQuery(path: string, params: URLSearchParams) {
  const query = params.toString();
  return query ? path + '?' + query : path;
}

export function offerParams(query: URLSearchParams) {
  const params = new URLSearchParams();
  if (query.get('vue') === 'map') params.set('per_page', 'all');
  else params.set('page', String(Math.max(1, parseInt(query.get('page') || '', 10) || 1)));
  if (query.get('sort') === 'date_debut') params.set('sort', 'date_debut');
  for (const key of ['q', 'localisation', 'duree']) {
    const value = query.get(key)?.trim();
    if (!value) continue;
    if (key === 'q') params.set('search', companySearchTerm(value));
    else params.set(key, value);
  }
  return params;
}
