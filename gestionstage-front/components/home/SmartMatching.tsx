'use client';

import { useRef } from 'react';
import styles from './Features.module.css';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { Sparkles, MessageCircle, ShieldCheck } from 'lucide-react';

type Feature = {
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  glowColor: string;
  iconColor: string;
  delay: number;
};

function FeatureCard({feature, index, progress}: {feature: Feature; index: number; progress: MotionValue<number>}) {
  const reduced = useReducedMotion();
  const depth = index === 1 ? -13 : 9;
  const drift = useTransform(progress, [0, 1], [depth, -depth]);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 30 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 30 });
  
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["6deg", "-6deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-7deg", "7deg"]);

  const followPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType !== 'mouse') return;
    const surface = event.currentTarget;
    const rect = surface.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dx = (event.clientX - rect.left) / rect.width;
    const dy = (event.clientY - rect.top) / rect.height;
    surface.style.setProperty('--px', dx * 100 + '%');
    surface.style.setProperty('--py', dy * 100 + '%');
    x.set(dx - 0.5);
    y.set(dy - 0.5);
  };

  const resetTilt = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      style={{y: reduced ? 0 : drift, perspective: 1100}}
      className="min-w-0"
      onPointerMove={followPointer}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
    >
      <motion.div
        style={reduced ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
        initial={{ opacity: 0, y: 60, scale: 0.9 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ type: "spring", stiffness: 250, damping: 25, delay: feature.delay }}
        className="group relative h-full perspective-1000 z-10"
      >
        {/* 3D Glowing background aura */}
        <div 
          className={`absolute inset-0 bg-gradient-to-br ${feature.color} rounded-[2rem] opacity-0 group-hover:opacity-50 blur-2xl transition-all duration-700 -z-10`}
          style={{ transform: "translateZ(-50px)" }}
        />
        
        <div className={`${styles.featureCard} offer-spotlight relative h-full glass-panel p-6 md:p-5 lg:p-8 xl:p-10 rounded-[2rem] border group-hover:border-white/40 overflow-hidden flex flex-col backdrop-blur-xl`}>
          <span aria-hidden="true" className={styles.wash} />
          
          {/* Subtle top border gradient */}
          <div className={`absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-current to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 ${feature.iconColor}`} />

          <div className="relative mb-7 xl:mb-10" style={{ transform: "translateZ(60px)" }}>
            {/* Floating Icon Container */}
            <motion.div 
              initial={false}
              whileInView={reduced ? undefined : { y: [0, -8, 0] }}
              viewport={{ amount: .1 }}
              transition={{ repeat: Infinity, duration: 3 + index * 0.5, ease: "easeInOut" }}
              className={`w-16 h-16 lg:w-20 lg:h-20 rounded-2xl flex items-center justify-center bg-gradient-to-br ${feature.color} ${feature.iconColor} shadow-lg backdrop-blur-md border border-white/20 group-hover:scale-110 transition-transform duration-500 z-10 relative group-hover:rotate-6`}
            >
              {feature.icon}
            </motion.div>
            {/* Background extreme glow for icon */}
            <div className={`absolute top-1/2 left-6 w-16 h-16 rounded-full ${feature.glowColor} opacity-0 group-hover:opacity-60 blur-2xl -translate-y-1/2 transition-opacity duration-500 -z-10`} />
          </div>

          <div style={{ transform: "translateZ(40px)" }}>
            <h3 className="font-heading text-2xl md:text-xl lg:text-2xl xl:text-3xl leading-tight font-extrabold mb-4 text-on-background tracking-tight">
              {feature.title}
            </h3>
            
            <p className="text-base md:text-sm lg:text-base text-on-surface-variant leading-relaxed mt-auto">
              {feature.description}
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function SmartMatching() {
  const section = useRef<HTMLElement>(null);
  const {scrollYProgress} = useScroll({target: section, offset: ['start end', 'end start']});
  const features = [
    {
      title: "Recherche ciblée",
      description: "Filtrez les stages par ville et par durée. Comparez les missions et enregistrez vos offres préférées.",
      icon: <Sparkles className="w-10 h-10" />,
      color: "from-primary/20 to-primary-container/20",
      glowColor: "bg-primary",
      iconColor: "text-primary",
      delay: 0.1
    },
    {
      title: "Messagerie et alertes",
      description: "Échangez avec les recruteurs et retrouvez les mises à jour de vos candidatures dans vos notifications.",
      icon: <MessageCircle className="w-10 h-10" />,
      color: "from-tertiary/20 to-tertiary-container/20",
      glowColor: "bg-tertiary",
      iconColor: "text-tertiary",
      delay: 0.2
    },
    {
      title: "Convention numérique",
      description: "Suivez la préparation de votre convention et signez-la en ligne si votre entreprise a activé la signature électronique.",
      icon: <ShieldCheck className="w-10 h-10" />,
      color: "from-secondary/20 to-secondary-container/20",
      glowColor: "bg-secondary",
      iconColor: "text-secondary",
      delay: 0.3
    }
  ];

  return (
    <section ref={section} className="max-w-7xl mx-auto px-6 lg:px-12 mb-16 py-8 relative overflow-hidden" style={{ perspective: "1500px" }}>
      {/* Background ambient light */}
      <div className="absolute top-1/4 left-1/2 w-full max-w-4xl h-[500px] bg-primary/10 rounded-full blur-[120px] -translate-x-1/2 pointer-events-none" />

      <div className="text-center mb-20 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="inline-flex items-center gap-3 px-6 py-2.5 rounded-full bg-surface/60 border border-outline-variant/30 backdrop-blur-xl shadow-lg mb-8"
        >
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
          </span>
          <span className="text-sm font-black tracking-widest uppercase text-on-surface">Avantages Exclusifs</span>
        </motion.div>
        
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
          className="font-heading text-4xl md:text-6xl text-on-background font-black mb-8 tracking-tight"
        >
          Pourquoi nous <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">choisir ?</span>
        </motion.h2>
        
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          className="text-lg md:text-xl text-on-surface-variant max-w-3xl mx-auto font-medium"
        >
          Trouvez votre stage idéal rapidement et en toute sécurité. Nous simplifions chaque étape, de la recherche jusqu'à la signature de la convention.
        </motion.p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-7 md:gap-4 lg:gap-6 xl:gap-8 relative z-10">
        {features.map((feature, index) => (
          <FeatureCard key={feature.title} feature={feature} index={index} progress={scrollYProgress} />
        ))}
      </div>
    </section>
  );
}
