import { serverApi } from '@/lib/api';
import { demoCompanyName } from '@/lib/demoCompanies';
import { LandingMotion, PartnerBand } from '@/components/home/LandingMotion';
import '@fontsource/instrument-serif/latin-400-italic.css';
import 'lenis/dist/lenis.css';
import './landing.css';
import Hero from '@/components/home/Hero';
import Stats from '@/components/home/Stats';
import ProcessRoadmap from '@/components/home/ProcessRoadmap';
import Partners from '@/components/home/Partners';
import TopEntreprises from '@/components/home/TopEntreprises';
import FeaturedOpportunities from '@/components/home/FeaturedOpportunities';
import SmartMatching from '@/components/home/SmartMatching';
import GlobalEcosystem from '@/components/home/GlobalEcosystem';
import ProMentorship from '@/components/home/ProMentorship';
import Testimonials from '@/components/home/Testimonials';
import CTA from '@/components/home/CTA';
import CustomCursor from '@/components/ui/CustomCursor';

export const dynamic = 'force-dynamic';

async function getHomeData() {
  try {
    const res = await fetch(serverApi() + '/home/data', {
      cache: 'no-store', signal: AbortSignal.timeout(8000),
      headers: { 'Accept': 'application/json' },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (error) {
    console.error('Error fetching home data:', error);
    return null;
  }
}

export default async function HomePage() {
  const data = await getHomeData();
  const cityCount = data?.cities?.length;
  const partners = data?.partners?.map((partner: { nom: string }) => ({
    ...partner, nom: demoCompanyName(partner.nom),
  }));
  const offers = data?.recent_offres?.map((offer: { entreprise: string }) => ({
    ...offer, entreprise: demoCompanyName(offer.entreprise),
  }));

  return (
    <>
      <CustomCursor />
      <LandingMotion>
        <Hero cityCount={cityCount} count={data?.stats?.offres} featured={offers?.[0]} />
        <Stats stats={data?.stats} cityCount={cityCount} />
        <ProcessRoadmap />
        {partners?.length > 0 && <PartnerBand><Partners partners={partners} /></PartnerBand>}
        <TopEntreprises entreprises={partners} />
        <FeaturedOpportunities offres={offers} total={data?.stats?.offres} />
        <SmartMatching />
        <GlobalEcosystem />
        <Testimonials />
        <ProMentorship />
        <CTA />
      </LandingMotion>
    </>
  );
}
