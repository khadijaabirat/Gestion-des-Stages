import { cache } from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, RefreshCw, WifiOff } from 'lucide-react';
import { serverApi } from '@/lib/api';
import { displayOffer, type Listing } from './offers';
import OfferDetailContent from './OfferDetailContent';

type PageProps = {params: {id: string}};

// Share the public resource between metadata and the page for this request only.
const getOffer = cache(async (id: string): Promise<Listing | null> => {
  if (!/^\d+$/.test(id)) notFound();
  const response = await fetch(serverApi() + '/offres-stage/' + id, {
    cache: 'no-store', headers: {Accept: 'application/json'}, signal: AbortSignal.timeout(10000)
  }).catch(() => null);
  if (response?.status === 404 || response?.status === 403) notFound();
  if (!response?.ok) return null;
  const body = await response.json().catch(() => null);
  return body?.data?.id ? displayOffer(body.data) : null;
});

export async function generateMetadata({params}: PageProps) {
  const offer = await getOffer(params.id);
  if (!offer) return {title: 'Offre indisponible | NexusIntern', robots: {index: false}};
  return {
    title: [offer.titre, offer.entreprise?.nom, 'NexusIntern'].filter(Boolean).join(' | '),
    description: offer.description.replace(/\s+/g, ' ').slice(0, 160)
  };
}

export default async function OfferPage({params, catalogue}: PageProps & {catalogue: string}) {
  const offer = await getOffer(params.id);
  if (!offer) return <main className="max-w-4xl mx-auto px-6 pt-32 pb-24 min-h-[60vh] text-center space-y-5">
    <section className="flex flex-col items-center gap-5" role="alert">
      <WifiOff size={30}/>
      <h1 className="font-heading text-3xl font-bold">Impossible de charger cette offre</h1>
      <p>La connexion au service a échoué. Réessayez dans un instant.</p>
      <a href={catalogue + '/' + params.id} className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-white font-semibold"><RefreshCw className="text-white" size={17}/>Réessayer</a>
      <Link href={catalogue} className="inline-flex items-center gap-2 font-semibold"><ArrowLeft size={17}/>Retour aux offres</Link>
    </section>
  </main>;
  const detail = <OfferDetailContent key={offer.id} offerId={params.id} initialData={offer} catalogue={catalogue}/>;
  return catalogue === '/offres' ? <div className="pt-24 min-h-screen">{detail}</div> : detail;
}
