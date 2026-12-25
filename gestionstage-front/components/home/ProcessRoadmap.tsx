'use client';

import { useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { User, FileText, Star, Search, Building2, PenTool, MessageSquare } from 'lucide-react';
import styles from './Chapters.module.css';

const journeys = {
  etudiant: {
    label: 'Côté Étudiant',
    icon: User,
    steps: [
      { title: 'Création du profil', icon: FileText,
        description: 'Ajouter sa bio, sa filière et télécharger son CV en quelques clics.' },
      { title: 'Mise en valeur', icon: Star,
        description: 'Ajoutez vos compétences et vos expériences pour vous démarquer.' },
      { title: 'Action', icon: Search,
        description: "Trouvez l'offre idéale et postulez directement en un clic." },
    ],
  },
  entreprise: {
    label: 'Côté Entreprise',
    icon: Building2,
    steps: [
      { title: 'Inscription & Validation', icon: Building2,
        description: 'Créez votre compte entreprise et présentez votre activité en quelques minutes.' },
      { title: 'Publication', icon: PenTool,
        description: 'Publiez vos offres de stage pour attirer les meilleurs étudiants.' },
      { title: 'Recrutement', icon: MessageSquare,
        description: 'Gérez les candidatures, discutez en direct, et signez vos conventions en ligne.' },
    ],
  },
};

export default function ProcessRoadmap() {
  const [activeTab, setActiveTab] = useState<keyof typeof journeys>('etudiant');
  const stepsRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stepsRef, { once: true, amount: 0.15 });
  const reduce = useReducedMotion();
  const journey = journeys[activeTab];

  return (
    <section id="parcours" aria-labelledby="parcours-title" data-journey={activeTab}
      className={`max-w-7xl mx-auto px-6 lg:px-12 ${styles.chapter}`}>
      <div className={styles.roadmap}>
        <h2 id="parcours-title" className={styles.title}>Comment ça <em>marche ?</em></h2>
        <div role="group" aria-label="Choisir un parcours" className={styles.toggle}>
          {(['etudiant', 'entreprise'] as const).map(key => {
            const { label, icon: Icon } = journeys[key];
            const active = activeTab === key;
            return (
              <button key={key} type="button" aria-pressed={active} aria-controls="parcours-steps"
                onClick={() => setActiveTab(key)}>
                {active && (
                  <motion.span aria-hidden="true" className={styles.pill} layoutId="journey-toggle"
                    transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 370, damping: 33 }} />
                )}
                <Icon size={17} aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div id="parcours-steps" ref={stepsRef} aria-live="polite" aria-atomic="true">
        <ol key={activeTab} aria-label={journey.label} className={styles.steps} data-visible={inView}>
          {journey.steps.map(({ icon: Icon, title, description }, index) => (
            <li key={title}>
              {index < journey.steps.length - 1 && <span aria-hidden="true" className={styles.connector} />}
              <div className={styles.beacon} aria-hidden="true">
                <Icon size={26} strokeWidth={1.55} />
              </div>
              <div className={styles.stepText}>
                <span aria-hidden="true">0{index + 1}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
