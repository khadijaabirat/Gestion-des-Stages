import Link from 'next/link';
import { fileUrl } from '@/lib/api';
import { Building } from 'lucide-react';
import Marquee from './Marquee';

type Partner = { id?: number; nom: string; logo?: string | null };

export default function Partners({ partners }: { partners?: Partner[] }) {
  if (!partners?.length) return null;

  function links(duplicate: boolean) {
    return partners?.map(partner => (
      <Link
        href={{ pathname: '/offres', query: { q: partner.nom } }}
        key={partner.id ?? partner.nom}
        prefetch={false}
        tabIndex={duplicate ? -1 : undefined}
        className="group flex shrink-0 items-center gap-3 text-3xl md:text-4xl font-heading font-black tracking-tight text-on-surface-variant transition-[color,transform] duration-500 hover:text-on-background motion-safe:hover:scale-[1.03]"
      >
        {partner.logo ? (
          <img src={fileUrl(partner.logo)} loading="lazy" decoding="async" alt=""
            className="w-14 h-12 object-contain grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500" />
        ) : (
          <Building aria-hidden="true" className="w-9 h-9 opacity-45" />
        )}
        {partner.nom}
      </Link>
    ));
  }

  return (
    <section className="partners-section max-w-[100vw] overflow-hidden mb-16 relative py-8">
      <h3 className="font-mono text-xs text-on-surface-variant text-center mb-7 font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-4">
        <span className="w-12 h-px bg-gradient-to-r from-transparent to-on-surface-variant/50" />
        Ils construisent l'avenir avec nous
        <span className="w-12 h-px bg-gradient-to-l from-transparent to-on-surface-variant/50" />
      </h3>
      <div className="marquee-container relative w-full bg-surface-container/20">
        <Marquee kind="partners" duplicate={links(true)}>
          {links(false)}
        </Marquee>
      </div>
    </section>
  );
}
