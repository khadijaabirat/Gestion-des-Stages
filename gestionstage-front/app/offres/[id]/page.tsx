import OfferPage from '@/components/offers/OfferPage';

export { generateMetadata } from '@/components/offers/OfferPage';

export default function PublicOfferDetailPage({params}: {params: {id: string}}) {
  return <OfferPage params={params} catalogue="/offres"/>;
}
