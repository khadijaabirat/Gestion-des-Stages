'use client';

import { motion, useReducedMotion } from 'framer-motion';
import styles from './Features.module.css';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Zap, Building2, MapPin, Clock } from 'lucide-react';

import { subjectFor } from '@/lib/imagery';
import Avatar from '@/components/ui/Avatar';

function followPointer({ pointerType, currentTarget, clientX, clientY }: React.PointerEvent<HTMLDivElement>) {
  if (pointerType !== 'mouse') return;
  // Use percentages to keep the light under the pointer during the hover scale.
  const rect = currentTarget.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  currentTarget.style.setProperty('--px', ((clientX - rect.left) / rect.width) * 100 + '%');
  currentTarget.style.setProperty('--py', ((clientY - rect.top) / rect.height) * 100 + '%');
}

export default function FeaturedOpportunities({ offres: dynamicOffres, total = 0 }: { offres?: any[]; total?: number }) {
  const reduced = useReducedMotion();
  const catalogueLabel = total === 1
    ? 'Voir l’offre'
    : total > 1 ? `Voir les ${total} offres` : 'Voir les offres';
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 100, damping: 20 } }
  };

  return (
    <section className="max-w-7xl mx-auto px-6 lg:px-12 mb-16 relative">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={containerVariants}
        className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-4"
      >
        <motion.div variants={itemVariants}>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-4">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-bold tracking-wider text-primary uppercase">Flux en Direct</span>
          </div>
          <h2 className="font-heading text-4xl md:text-5xl text-on-background mb-3 font-black tracking-tight">Opportunités <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Exclusives</span></h2>
          <p className="text-lg text-on-surface-variant max-w-xl">Découvrez les meilleures offres de stage du moment et postulez en un clic.</p>
        </motion.div>
        
        <Link href="/offres" className="hidden md:block shrink-0 rounded-full">
          <motion.span
            variants={itemVariants}
            className="hidden md:flex items-center gap-2 px-6 py-3 rounded-full border border-outline-variant/40 text-on-surface font-bold text-sm hover:bg-primary hover:text-white hover:border-primary transition-all duration-300 group"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {catalogueLabel}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </motion.span>
        </Link>
      </motion.div>

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={containerVariants}
        className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6"
      >
        {dynamicOffres && dynamicOffres.length > 0 ? (
          dynamicOffres.slice(0, 6).map((offre, index) => {
            let colSpan = "md:col-span-4";
            if (index === 0 || index === 5) colSpan = "md:col-span-8";
            const isLarge = index === 0 || index === 5;

            const fallbackBg = '/photos/' + subjectFor(offre.titre) + '.webp';

            return isLarge ? (
              <motion.div
                key={offre.id}
                variants={itemVariants}
                onPointerMove={reduced ? undefined : followPointer}
                className={`${colSpan} ${styles.opportunity} min-w-0 glass-panel offer-spotlight offer-feature rounded-[2rem] overflow-hidden group relative cursor-pointer min-h-[360px] shadow-lg hover:shadow-2xl transition-shadow duration-500`}
                whileHover={reduced ? undefined : { scale: 1.012, y: -5 }}
              >
                <Link href={`/offres/${offre.id}`} className="block w-full h-full relative">
                  <Image
                    src={fallbackBg} unoptimized loading="lazy" decoding="async"
                    alt=""
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-1000 ease-out"
                  />
                  <div className={styles.photoShade} />
                  
                  <div className="absolute top-6 right-6 z-10 flex gap-2">
                    {offre.tags?.slice(0,3).map((tag: string, i: number) => (
                      <span key={i} className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-mono font-bold text-white shadow-sm border border-white/20">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="absolute top-6 left-6 z-10 w-16 h-16 rounded-2xl overflow-hidden border-2 border-white/20 shadow-xl bg-white/10 backdrop-blur-md">
                     <Avatar name={offre.entreprise} photo={offre.logo} className="w-full h-full object-cover" />
                  </div>

                  <div className="absolute bottom-0 left-0 p-8 w-full flex justify-between items-end z-10">
                    <motion.div className="text-white w-full">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#923522]/90 backdrop-blur-md text-[10px] font-black uppercase tracking-wider mb-4 border border-white/20 shadow-lg">
                        <Zap className="w-3 h-3 text-white" /> Live
                      </div>
                      <h3 className="font-heading text-2xl lg:text-3xl font-extrabold leading-tight mb-4 drop-shadow-md break-words">{offre.titre}</h3>
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-white/95">
                        <span className="flex items-center gap-1.5"><Building2 className="w-4 h-4" /> {offre.entreprise}</span>
                        <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {offre.localisation || 'Remote'}</span>
                        <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {Number(offre.duree) > 0 ? offre.duree + ' mois' : offre.duree || 'Non spécifiée'}</span>
                      </div>
                    </motion.div>
                  </div>
                </Link>
              </motion.div>
            ) : (
              <motion.div
                key={offre.id}
                variants={itemVariants}
                onPointerMove={reduced ? undefined : followPointer}
                className={`${colSpan} ${styles.opportunity} min-w-0 glass-panel offer-spotlight rounded-[2rem] p-0 flex flex-col justify-between cursor-pointer min-h-[360px] group relative overflow-hidden transition-[border-color,box-shadow] duration-500 hover:border-primary/50 hover:shadow-[0_20px_40px_rgba(var(--primary-rgb),0.1)] bg-surface-container-lowest`}
                whileHover={reduced ? undefined : { scale: 1.012, y: -5 }}
              >
                <Link href={`/offres/${offre.id}`} className="flex flex-col h-full relative z-10 w-full">
                  {/* Top Image Half */}
                  <div className="relative w-full h-40 shrink-0">
                    <div className="absolute inset-0 overflow-hidden">
                      <Image
                        src={fallbackBg} unoptimized loading="lazy" decoding="async"
                        alt=""
                        fill
                        className="object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/10 to-transparent" />
                    </div>
                    
                    <div className="absolute top-4 right-4 left-4 flex flex-wrap justify-end gap-2">
                      {offre.tags?.slice(0, 2).map((tag: string, i: number) => (
                        <span key={i} className="text-[10px] font-mono font-bold truncate px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white border border-white/20 shadow-sm">
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Logo hovering over the edge */}
                    <div className="absolute -bottom-5 left-6 w-14 h-14 rounded-xl border-4 border-background flex items-center justify-center overflow-hidden bg-white shadow-xl z-20 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                      <Avatar name={offre.entreprise} photo={offre.logo} className="w-full h-full object-cover" />
                    </div>
                  </div>

                  {/* Content Half */}
                  <div className="p-6 pt-8 flex-grow flex flex-col justify-between relative z-10">
                    <h3 className="font-heading text-xl font-bold text-on-background mb-4 leading-tight group-hover:text-[var(--coral-ink)] transition-colors duration-300 line-clamp-2">
                      {offre.titre}
                    </h3>
                    <div className="space-y-2.5 text-sm text-on-surface-variant font-medium mt-auto">
                      <p className="flex items-center gap-2"><Building2 className="w-4 h-4 text-primary/60" /> {offre.entreprise}</p>
                      <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-primary/60" /> {offre.localisation || 'À distance'}</p>
                      <p className="flex items-center gap-2"><Clock className="w-4 h-4 text-primary/60" /> {Number(offre.duree) > 0 ? offre.duree + ' mois' : offre.duree || 'Non spécifiée'}</p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })
        ) : (
          <div className="md:col-span-12 text-center py-20 glass-panel rounded-[2rem]">
            <p className="text-on-surface-variant font-mono font-bold">Aucune offre à la une pour le moment.</p>
          </div>
        )}
      </motion.div>

      <motion.div className="mt-10 flex justify-center md:hidden" variants={itemVariants}>
        <Link href="/offres">
          <span className="text-white font-bold text-sm items-center gap-2 px-8 py-4 rounded-full bg-primary hover:bg-primary/90 shadow-lg shadow-primary/30 transition-all flex active:scale-95">
            {catalogueLabel}
            <ArrowRight className="w-4 h-4" />
          </span>
        </Link>
      </motion.div>
    </section>
  );
}
