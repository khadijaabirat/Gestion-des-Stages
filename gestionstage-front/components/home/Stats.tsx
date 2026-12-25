'use client';

import { useEffect, useRef } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';
import { MapPin, TrendingUp } from 'lucide-react';
import styles from './Chapters.module.css';

function AnimatedNumber({ value, suffix = '' }: { value: number; suffix?: string }) {
  const element = useRef<HTMLSpanElement>(null);
  const inView = useInView(element, { once: true });
  const reduce = useReducedMotion();

  useEffect(() => {
    const node = element.current;
    if (!node || !inView) return;
    if (reduce || !value) {
      node.textContent = value + suffix;
      return;
    }

    const controls = animate(0, value, {
      duration: 1.15,
      ease: [0.2, 0.65, 0.35, 1],
      onUpdate: n => { node.textContent = Math.round(n) + suffix; },
    });
    return () => controls.stop();
  }, [value, suffix, inView, reduce]);

  return (
    <>
      <span className="sr-only">{value}{suffix}</span>
      <span aria-hidden="true" ref={element}>{value}{suffix}</span>
    </>
  );
}

type StatsProps = {
  stats?: { taux_reussite?: number; offres: number; entreprises: number };
  cityCount?: number;
};

export default function Stats({ stats, cityCount }: StatsProps) {
  if (!stats) return null;
  const rate = stats.taux_reussite ?? 0;
  const MetricIcon = rate > 0 ? TrendingUp : MapPin;
  const figures = [
    rate > 0
      ? { value: rate, suffix: '%', label: 'Taux de réussite des recrutements sur NexusIntern' }
      : { value: cityCount ?? 0, label: cityCount === 1 ? 'Ville avec des offres de stage' : 'Villes avec des offres de stage' },
    { value: stats.offres, label: 'Stages Actifs' },
    { value: stats.entreprises, label: 'Entreprises Vérifiées' },
  ];

  return (
    <section aria-labelledby="chiffres" className={`max-w-7xl mx-auto px-6 lg:px-12 ${styles.chapter}`}>
      <div className={styles.metrics}>
        <div className={styles.context}>
          <h3 id="chiffres"><MetricIcon aria-hidden="true" size={17} />{rate > 0 ? 'Performances' : 'Présence au Maroc'}</h3>
          <p>Rejoignez le réseau des entreprises qui façonnent l'avenir des talents de demain.</p>
        </div>
        <dl className={styles.numbers}>
          {figures.map(({ value, label, suffix }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd><AnimatedNumber value={value} suffix={suffix} /></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
