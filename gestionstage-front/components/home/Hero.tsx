'use client';

import { Component, type ReactNode, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { useLandingScroll } from './LandingMotion';
import { Play, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import MagneticButton from '../ui/MagneticButton';

const Globe3D = dynamic(() => import('./Globe3D'), { ssr: false });

class GlobeBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

type HeroProps = {
  cityCount?: number;
  count?: number;
  featured?: { id: number; titre: string; entreprise: string; localisation: string };
};

export default function Hero({ cityCount, count, featured }: HeroProps) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const [loadGlobe, setLoadGlobe] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const host = stage.current;
    if (!host || !window.WebGL2RenderingContext) return;
    const network = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (network?.saveData) return;
    if (!window.IntersectionObserver) { setLoadGlobe(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setLoadGlobe(true);
      observer.disconnect();
    }, { rootMargin: '180px' });
    observer.observe(host);
    return () => observer.disconnect();
  }, []);
  const scrollTo = useLandingScroll();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);
  const glowY = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const [reading, setReading] = useState(false);

  return (
    <section ref={sectionRef} className="career-intro" aria-labelledby="intro-heading">
      <motion.div className="intro-glow" aria-hidden="true" style={reduced ? undefined : { y: glowY }} />
      <div className="intro-copy">
        <h1 id="intro-heading" className="font-heading">
          <span className="hero-metal">Accélérez votre ascension </span>
          <em className="intro-glint">professionnelle.</em>
        </h1>
        <p className="hero-subtitle">
          Connectez-vous aux meilleures entreprises et décrochez votre prochain stage.
        </p>
        <div className="intro-buttons">
          <MagneticButton onClick={() => router.push('/offres')} className="intro-primary group">
            Explorer les offres
            <ArrowRight size={18} aria-hidden="true" className="motion-safe:group-hover:translate-x-1 transition-transform" />
          </MagneticButton>
          <MagneticButton onClick={() => {
            const section = document.getElementById('parcours');
            if (section) scrollTo(section);
          }} className="intro-demo group">
            <Play size={15} fill="currentColor" aria-hidden="true" className="motion-safe:group-hover:scale-110 transition-transform" />
            Voir la démo
          </MagneticButton>
        </div>
      </div>

      <motion.div
        ref={stage}
        className="globe-stage transform-gpu"
        style={reduced ? undefined : { y, scale }}
        transformTemplate={(_, value) => value === 'none' ? 'translateZ(0)' : value + ' translateZ(0)'}
      >
        <div className="globe-poster" aria-hidden="true" data-ready={ready} />
        {loadGlobe && (
          <GlobeBoundary onError={() => { setReady(false); setLoadGlobe(false); }}>
            <Globe3D onReady={setReady} reading={reading} />
          </GlobeBoundary>
        )}
        <Link href={featured ? '/offres/' + featured.id : '/offres'} className="company-badge"
          onPointerEnter={() => setReading(true)} onPointerLeave={() => setReading(false)}
          onFocus={() => setReading(true)} onBlur={() => setReading(false)}
          title={featured?.titre}>
          <span className="company-beacon" aria-hidden="true" />
          <span>{featured?.localisation || 'Stages'}</span>
          <strong>{featured?.entreprise || 'Explorer les offres'}</strong>
        </Link>
      </motion.div>

      <div className="horizon-key">
        <div className="intro-community">
          <div className="flex -space-x-2" aria-hidden="true">
            {[1, 2, 5, 4].map(i => (
              <img key={i} src={'/photos/campus' + i + '.webp'} width={28} height={28} alt="" decoding="async" />
            ))}
          </div>
          <span><span className="sr-only">Étudiants Marocains · </span>{cityCount ? 'Des stages dans ' + cityCount + (cityCount === 1 ? ' ville' : ' villes') : 'Communauté étudiante'}</span>
        </div>
        <div className="horizon-legend">
          <span>Étudiants Maroc</span>
          <span>Entreprises Intl.</span>
          <span>Skills en orbite</span>
        </div>
        <Link href="/offres">
          {count == null ? 'Explorer les offres' : count + (count === 1 ? ' offre disponible' : ' offres disponibles')}
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
