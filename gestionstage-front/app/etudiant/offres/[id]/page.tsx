import OfferPage from '@/components/offers/OfferPage';

export const metadata = {
  title: 'Détail de l’offre | NexusIntern',
  description: 'Détails et candidature pour cette offre de stage'
};

export default function OfferDetailPage({params}: {params: {id: string}}) {
  return <OfferPage params={params} catalogue="/etudiant/offres"/>;
}
