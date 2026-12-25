'use client';

import { useEffect, useRef } from 'react';
import { BrainCircuit, MessageSquare, Target } from 'lucide-react';
import { motion, useScroll, useReducedMotion, useTransform } from 'framer-motion';

export default function ProMentorship() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const {scrollYProgress} = useScroll({target: sectionRef, offset: ['start end', 'end start']});
  const offset = useTransform(scrollYProgress, [0, 1], [9, -9]);

  useEffect(() => {
    if (reduced || !('IntersectionObserver' in window)) {
      sectionRef.current?.querySelector('.stagger-children')?.classList.add('visible');
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      const elements = sectionRef.current.querySelectorAll('.stagger-children');
      elements?.forEach((el) => observer.observe(el));
    }

    return () => observer.disconnect();
  }, [reduced]);

  const features = [
    { icon: BrainCircuit, title: 'Bilan de compétences', desc: 'Identifiez vos compétences dans votre profil', color: 'var(--coral-ink)', delay: '0s' },
    { icon: Target, title: 'Parcours sur mesure', desc: 'Ciblez les offres de votre filière', color: 'var(--accent)', delay: '0.5s' },
    { icon: MessageSquare, title: 'Interaction en temps réel', desc: 'Échangez avec les recruteurs', color: 'var(--guide-gold)', delay: '1s' }
  ];

  return (
    <section ref={sectionRef} className="max-w-7xl mx-auto px-6 lg:px-12 mb-16">
      <div className="mentorship-panel rounded-3xl p-4 sm:p-8 md:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center relative z-10">
          <div className="relative min-h-[400px] rounded-2xl glass-panel border border-[var(--edge)] shadow-lg flex items-center justify-center p-3 sm:p-8">
            <div className="absolute inset-0 bg-gradient-to-br from-secondary/20 to-transparent opacity-50 rounded-2xl" />
            <motion.div className="relative z-10 flex flex-col gap-6 w-full" style={{y: reduced ? 0 : offset}}>
              {features.map((feature, i) => (
                <div
                  key={feature.title}
                  className="glass-panel backdrop-blur rounded-xl p-3 sm:p-4 flex items-center gap-3 sm:gap-4 shadow-sm motion-safe:animate-float"
                  style={{
                    animationDelay: feature.delay,
                    marginLeft: `${i * 8}px`
                  }}
                >
                  <div
                    className="mentorship-icon w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ color: feature.color }}
                  >
                    <feature.icon aria-hidden="true" size={22} />
                  </div>
                  <div>
                    <strong className="block text-sm">{feature.title}</strong>
                    <p className="text-xs">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>

          <div className="flex flex-col gap-6 stagger-children">
            <h2 className="font-heading text-3xl md:text-4xl font-extrabold">
              Un accompagnement <span>guidé et structuré</span>
            </h2>
            <p className="text-base leading-relaxed">
              Décrivez vos expériences, préparez votre CV et posez vos questions aux recruteurs avant votre entretien.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
