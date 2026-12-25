'use client';

import { motion, useReducedMotion, useSpring } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, UserPlus, Building, Sparkles } from 'lucide-react';
import styles from './Chapters.module.css';

export default function CTA() {
  const reduce = useReducedMotion();
  const x = useSpring(0, { stiffness: 65, damping: 22 });
  const y = useSpring(0, { stiffness: 65, damping: 22 });

  function followPointer(event: React.PointerEvent<HTMLDivElement>) {
    if (reduce || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - rect.left - rect.width / 2) * 0.13);
    y.set((event.clientY - rect.top - rect.height / 2) * 0.12);
  }

  return (
    <section aria-labelledby="cta-title" className={`max-w-7xl mx-auto px-6 lg:px-12 ${styles.chapter}`}>
      <div className={styles.invitation} onPointerMove={followPointer}
        onPointerLeave={() => { x.set(0); y.set(0); }}>
        <motion.div className={styles.glow} aria-hidden="true" style={reduce ? {} : { x, y }} />
        <span className={styles.spark} aria-hidden="true"><Sparkles size={28} strokeWidth={1.5} /></span>
        <h2 id="cta-title" className={styles.title}>
          Prêt à commencer <br />votre <em>aventure ?</em>
        </h2>
        <p>Choisissez votre espace pour candidater à un stage ou publier votre première offre.</p>
        <div className={styles.actions}>
          <Link href="/register?role=etudiant">
            <UserPlus size={19} aria-hidden="true" />
            Compte Étudiant
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link href="/register?role=entreprise">
            <Building size={19} aria-hidden="true" />
            Compte Entreprise
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
