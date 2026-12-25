'use client';

import Link from 'next/link';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import Photo from '@/components/ui/Photo';
import { GraduationCap, Building2, Network } from 'lucide-react';

export default function GlobalEcosystem() {
  const visual = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const {scrollYProgress} = useScroll({target: visual, offset: ['start end', 'end start']});
  const drift = useTransform(scrollYProgress, [0, 1], [18, -18]);
  const zoom = useTransform(scrollYProgress, [0, .5, 1], [.98, 1.015, .98]);
  const nodes = [
    { icon: <GraduationCap className="w-5 h-5 md:w-6 md:h-6" />, label: 'Talents', sub: 'La nouvelle génération', pos: 'top-[6%] left-[3%] md:top-[15%] md:left-[15%]', color: 'from-blue-500/20 to-indigo-600/20', textColor: 'text-blue-500' },
    { icon: <Building2 className="w-5 h-5 md:w-6 md:h-6" />, label: 'Entreprises', sub: 'Équipes qui recrutent', pos: 'bottom-[5%] left-[4%] md:left-auto md:bottom-[15%] md:right-[15%]', color: 'from-purple-500/20 to-fuchsia-600/20', textColor: 'text-purple-500' },
    { icon: <Network className="w-5 h-5 md:w-6 md:h-6" />, label: 'NexusIntern', sub: 'Mise en relation', pos: 'top-[43%] right-[2%] md:top-[10%] md:right-[20%]', color: 'from-primary/20 to-tertiary/20', textColor: 'text-primary' }
  ];

  return (
    <section id="communaute" className="max-w-7xl mx-auto px-6 lg:px-12 mb-16 relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-secondary/10 blur-[100px] rounded-full pointer-events-none -z-10" />

      <div className="text-center mb-16 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-variant/50 border border-outline-variant/30 backdrop-blur-md mb-6"
        >
          <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
          <span className="text-sm font-bold tracking-wide uppercase text-on-surface-variant">Réseau International</span>
        </motion.div>
        
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-heading text-4xl md:text-5xl text-on-background font-black mb-6 tracking-tight"
        >
          Un Écosystème <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary to-primary">Sans Frontières</span>
        </motion.h2>
        
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg md:text-xl text-on-surface-variant max-w-2xl mx-auto font-medium"
        >
          Rejoignez une communauté où les meilleurs étudiants rencontrent directement les entreprises qui recrutent.
        </motion.p>
      </div>

      <motion.div ref={visual}
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 1, type: "spring", stiffness: 100 }}
        className="relative w-full min-h-[420px] sm:min-h-[500px] md:min-h-[700px] flex items-center justify-center rounded-[3rem] glass-panel group p-5 sm:p-8 overflow-hidden shadow-[0_28px_76px_-58px_#16133c80,inset_0_1px_0_#ffffff26]"
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-surface-variant/30 to-transparent pointer-events-none" />
        
        <motion.div style={reduced ? undefined : {y: drift, scale: zoom}} className="relative w-full max-w-lg aspect-square">
          <Photo subject="team" alt="Collaboration au sein d’une équipe" className="rounded-full shadow-xl border-8 border-white/20" />
          {/* Animated rings */}
          <div className="absolute inset-0 rounded-full border border-primary/20 scale-[1.2] animate-[pulse-ring_3s_infinite]" />
          <div className="absolute inset-0 rounded-full border border-secondary/20 scale-[1.4] animate-[pulse-ring_4s_infinite_1s]" />
        </motion.div>

        {nodes.map((node, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 + i * 0.2, type: "spring" }}
            whileHover={reduced ? undefined : { scale: 1.035, y: -5 }}
            className={`absolute ${node.pos} glass-panel p-3 md:p-4 rounded-3xl flex items-center gap-3 md:gap-4 z-20 cursor-pointer transition-shadow duration-300 shadow-lg hover:shadow-xl bg-surface/80 backdrop-blur-xl border border-[var(--edge)]`}
          >
            <div className={`w-12 h-12 md:w-14 md:h-14 rounded-2xl flex items-center justify-center flex-shrink-0 bg-gradient-to-br ${node.color} ${node.textColor} shadow-inner`}>
              <Link href={['/register?role=etudiant', '/entreprises-info', '/offres'][i]} aria-label={node.label + ' — ' + node.sub} className="rounded-full after:absolute after:inset-0 after:rounded-3xl">{node.icon}</Link>
            </div>
            <div className="hidden sm:flex sm:flex-col">
              <p className="text-sm md:text-base font-black text-on-background tracking-tight">{node.label}</p>
              <p className="text-xs text-on-surface-variant font-medium">{node.sub}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
