import { initialOffers, type CatalogueProps } from '@/components/offers/initialOffers';
import OffersContent from '@/components/offers/OffersContent';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Offres de Stage - NexusIntern',
  description: 'Explorez et découvrez les meilleures opportunités de stage',
};

export default async function OffersPage(props: CatalogueProps) {
  const data = await initialOffers(props);
  return <OffersContent {...data} />;
}
