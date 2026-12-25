import { initialOffers, type CatalogueProps } from '@/components/offers/initialOffers';
import OffersContent from '@/components/offers/OffersContent';

export const metadata = {
  title: 'Rechercher une offre de stage au Maroc | NexusIntern',
  description: 'Filtrez les offres de stage par ville, durée et compétences, puis consultez les missions et les conditions de candidature.',
};

export default async function OffersPage(props: CatalogueProps) {
  const data = await initialOffers(props);
  return <div className="pt-24 min-h-screen"><OffersContent {...data} /></div>;
}
