'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Building2, Star, Trophy, Users, ArrowUpRight, ShieldCheck } from 'lucide-react';

export default function TopEntreprises({ entreprises }: { entreprises?: any[] }) {
  const reduced = useReducedMotion();
  const fallbackCovers = ['atrium', 'collaboration', 'loft', 'studioSpace', 'tower', 'teamwork'];
  const displayData = entreprises?.slice(0, 6) ?? [];

  const light = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const style = event.currentTarget.style;
    style.setProperty('--px', x * 100 + '%');
    style.setProperty('--py', y * 100 + '%');
    style.setProperty('--turn', (x - 0.5) * 10 + 'deg');
    style.setProperty('--tilt', (0.5 - y) * 8 + 'deg');
  };

  const containerRef = useRef<HTMLElement>(null);
  const {scrollYProgress} = useScroll({target: containerRef, offset: ['start end', 'end start']});
  const near = useTransform(scrollYProgress, [0, 1], [10, -10]);
  const far = useTransform(scrollYProgress, [0, 1], [5, -5]);
  
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 40, scale: 0.95 },
    show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring" as const, stiffness: 100, damping: 20 } }
  };

  const getLogoUrl = (logo: string | null) => {
    if (!logo) return null;
    if (logo.startsWith('http') || logo.startsWith('data:')) return logo;
    return `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}${logo}`;
  };

  return (
    <section ref={containerRef} className="max-w-7xl mx-auto px-6 lg:px-12 py-12 relative z-10">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel border border-primary/30 mb-6"
        >
          <Trophy className="w-4 h-4 text-primary" />
          <span className="font-mono text-xs font-bold text-primary tracking-widest uppercase">Élite 2026</span>
        </motion.div>
        
        <motion.h2 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="font-heading text-4xl md:text-5xl lg:text-6xl font-black text-on-background mb-6 tracking-tight"
        >
          Rencontrez les <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-tertiary to-secondary">recruteurs</span>
        </motion.h2>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-lg text-on-surface-variant leading-relaxed"
        >
          Explorez les entreprises présentes sur NexusIntern et retrouvez leurs offres de stage.
        </motion.p>
      </div>

      {/* Premium Bento Grid */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 perspective-[2000px]"
      >
        {displayData.map((company, idx) => (
          <motion.div 
            key={company.id ?? company.nom}
            variants={itemVariants}
            onPointerMove={light} className="group relative min-w-0 h-[420px]"
          >
            {/* Glossy Card with 3D Float */}
            <div className="h-full w-full glass-panel rounded-[2rem] flex flex-col justify-between floating-card-3d spring-interactive overflow-hidden border border-white/5 hover:border-primary/30 transition-all duration-500 bg-gradient-to-br from-surface-container-high/60 to-background/40 relative">
              
              {/* Cover Photo Background */}
              <div className="absolute top-0 left-0 right-0 h-40 z-0 overflow-hidden">
                <img 
                  loading="lazy" decoding="async" src={company.cover || "/photos/" + fallbackCovers[idx % fallbackCovers.length] + ".webp"} 
                  alt="" 
                  className="w-full h-full object-cover opacity-60 group-hover:scale-110 transition-transform duration-700" 
                />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/80 to-background" />
              </div>

              {/* Background Glow */}
              <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-primary/20 rounded-full blur-[80px] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none z-0" />
              
              {/* Card Content Wrapper */}
              <div className="px-6 sm:px-8 pb-6 sm:pb-8 pt-20 flex flex-col justify-between h-full relative z-10">
                
                {/* Card Header (Logo & Rating) */}
                <div className="flex justify-between items-end mb-8">
                  <motion.div style={{y: reduced ? 0 : idx % 2 ? far : near}}>
                    <div className="w-20 h-20 rounded-2xl glass-panel bg-white flex items-center justify-center shadow-xl overflow-hidden border-2 border-background group-hover:-translate-y-2 transition-transform duration-500">
                      {getLogoUrl(company.logo) ? (
                        <img src={getLogoUrl(company.logo)!} loading="lazy" decoding="async" alt="" className="w-14 h-14 object-contain" />
                      ) : (
                        <Building2 className="w-8 h-8 text-primary" />
                      )}
                    </div>
                  </motion.div>
                  <div className="flex items-center gap-1.5 bg-background/80 px-3 py-1.5 rounded-full border border-white/5 shadow-lg backdrop-blur-md mb-2">
                    <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                    <span className="text-xs font-bold text-on-surface">{company.rating ?? 'Partenaire'}</span>
                  </div>
                </div>

                {/* Card Info */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs text-on-surface-variant font-mono uppercase tracking-wider font-semibold">{company.tag || 'Entreprise'}</span>
                  </div>
                  <h3 className="text-2xl xl:text-3xl break-words font-heading font-extrabold text-on-background mb-2 group-hover:text-[var(--coral-ink)] transition-colors duration-300">
                    <Link href={{ pathname: '/offres', query: { q: company.nom } }} className="after:absolute after:inset-0">{company.nom}</Link>
                  </h3>
                  
                  <div className="flex items-center justify-between mt-6 pt-6 border-t border-[var(--edge)]">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-on-surface-variant" />
                      <span className="text-sm font-medium text-on-surface-variant">Voir les offres</span>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-surface-container-high border border-white/5 flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary group-hover:shadow-[0_0_20px_-5px_var(--primary)] transition-all duration-300">
                      <ArrowUpRight className="w-5 h-5 text-on-surface-variant group-hover:text-on-primary motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5 transition-all duration-300" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

    </section>
  );
}
