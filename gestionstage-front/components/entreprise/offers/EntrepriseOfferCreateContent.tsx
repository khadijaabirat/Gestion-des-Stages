'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue } from 'framer-motion';

import Link from 'next/link';
import { useEntrepriseOffers, type Offer } from '@/hooks/useEntrepriseOffers';
import dynamic from 'next/dynamic';

const LocationPickerMap = dynamic(() => import('./LocationPickerMap'), {
  ssr: false,
  loading: () => <div className="h-[250px] w-full bg-surface-variant/30 rounded-xl animate-pulse flex items-center justify-center">Chargement de la carte...</div>
});

export default function EntrepriseOfferCreateContent() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [cursorGlowOpacity, setCursorGlowOpacity] = useState(0);
  const [scrollY, setScrollY] = useState(0);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const [formData, setFormData] = useState({
    titre: '',
    description: '',
    localisation: '',
    duree: '',
    date_debut: '',
    date_expiration: '',
    statut: 'published',
    latitude: null as number | null,
    longitude: null as number | null
  });
  const [isPublishing, setIsPublishing] = useState(false);
  const { isValid, isLoading, saveOffer, toast } = useEntrepriseOffers();

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setMousePosition({ x: e.clientX, y: e.clientY });
      setCursorGlowOpacity(1);
    };
    const handleMouseLeave = () => setCursorGlowOpacity(0);
    const handleScroll = () => setScrollY(window.scrollY);

    if (window.matchMedia('(pointer: fine)').matches) {
      window.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseleave', handleMouseLeave);
    }
    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [mouseX, mouseY]);
  const publierOffre = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!isValid || isPublishing) return;
    setIsPublishing(true);
    const saved = await saveOffer(formData as Omit<Offer, 'id' | 'created_at'>);
    if (saved) window.location.assign('/entreprise/offers');
    else setIsPublishing(false);
  };

  return (
    <div className="h-full w-full relative overflow-x-hidden bg-background text-on-background pb-24 md:pb-10">
      {/* Background Pattern */}
      <motion.div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(165,59,34, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(165,59,34, 0.05) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          backgroundPosition: `${mousePosition.x / 10}px ${mousePosition.y / 10}px`,
          transition: 'background-position 0.2s ease-out'
        }}
      />
      
      {/* Dynamic Cursor Glow */}
      <motion.div
        className="pointer-events-none fixed inset-0 z-50 transition-opacity duration-500 mix-blend-multiply"
        style={{
          opacity: cursorGlowOpacity,
          background: `radial-gradient(800px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(255,126,95, 0.08) 0%, transparent 60%)`
        }}
      />

      

      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center p-4 bg-surface/80 backdrop-blur-md sticky top-0 z-40 border-b border-outline-variant/20 gap-4">
        <Link href="/entreprise/offers" className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant">
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
        </Link>
        <h2 className="font-heading text-primary font-bold text-xl">Créer une offre</h2>
      </div>

      <main className="w-full p-4 md:p-10 relative z-10 flex flex-col max-w-[1000px] mx-auto">
        
        {/* Header */}
        <motion.header 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 hidden md:block"
        >
          <Link href="/entreprise/offers" className="inline-flex items-center gap-2 text-sm font-bold text-on-surface-variant hover:text-primary transition-colors mb-4">
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            Retour aux offres
          </Link>
          <h1 className="font-heading text-3xl md:text-5xl font-extrabold text-on-background tracking-tighter">Créer une offre</h1>
          <p className="font-body-base text-on-surface-variant mt-2 max-w-xl">
            Rédigez une annonce claire et attractive pour trouver le talent idéal pour votre équipe.
          </p>
        </motion.header>

        {/* Form Container */}
        <motion.form 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          onSubmit={publierOffre}
          className="flex flex-col gap-8"
        >
          
          {!isLoading && !isValid && (
            <p className="text-error font-semibold" role="alert">Votre entreprise doit être validée pour publier une offre.</p>
          )}
          {/* Section 1: Informations Principales */}
          <section className="bg-white/60 backdrop-blur-xl border border-white/80 shadow-[0_8px_32px_0_rgba(165,59,34,0.05)] rounded-3xl p-6 md:p-8">
            <h3 className="font-heading text-xl font-bold text-on-surface mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">feed</span>
              Informations Principales
            </h3>
            
            <div className="space-y-6">
              <div>
                <label htmlFor="offer-titre" className="block text-sm font-bold text-on-surface mb-1.5">Titre de l'offre *</label>
                <input autoFocus id="offer-titre" required value={formData.titre} onChange={e => setFormData({...formData, titre: e.target.value})} type="text" className="w-full bg-surface-container-lowest border border-outline-variant/50 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" placeholder="Ex: Développeur Fullstack Laravel/React" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="offer-localisation" className="block text-sm font-bold text-on-surface mb-1.5">Ville / Région</label>
                  <input id="offer-localisation" required value={formData.localisation} onChange={e => setFormData({...formData, localisation: e.target.value})} type="text" className="w-full bg-surface-container-lowest border border-outline-variant/50 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" placeholder="Ex: Casablanca / Télétravail" />
                </div>
                <div>
                  <label htmlFor="offer-duree" className="block text-sm font-bold text-on-surface mb-1.5">Durée en mois</label>
                  <input id="offer-duree" required value={formData.duree} onChange={e => setFormData({...formData, duree: e.target.value})} type="number" min="1" max="12" className="w-full bg-surface-container-lowest border rounded-xl px-4 py-3" placeholder="6" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-on-surface mb-1.5 flex justify-between">
                  <span>Localisation précise sur la carte (Optionnel)</span>
                  <span className="text-xs font-normal text-on-surface-variant">Aide les étudiants à trouver le lieu exact</span>
                </label>
                <LocationPickerMap 
                  initialLat={formData.latitude} 
                  initialLng={formData.longitude} 
                  onChange={(lat, lng) => setFormData({...formData, latitude: lat, longitude: lng})} 
                />
              </div>
            </div>
          </section>
          <section className="bg-white/60 backdrop-blur-xl border border-white/80 shadow-[0_8px_32px_0_rgba(165,59,34,0.05)] rounded-3xl p-6 md:p-8">
            <h3 className="font-heading text-xl font-bold text-on-surface mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">psychology</span>
              Description du poste
            </h3>

            <div className="space-y-6">
              <div>
                <label htmlFor="offer-description" className="block text-sm font-bold text-on-surface mb-1.5">Description *</label>
                <textarea id="offer-description" required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} rows={4} className="w-full bg-surface-container-lowest border border-outline-variant/50 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none" placeholder="Détaillez les missions, le profil recherché..."></textarea>
              </div>
            </div>
          </section>
          {/* Section 3: Modalités de Candidature */}
          <section className="bg-white/60 backdrop-blur-xl border border-white/80 shadow-[0_8px_32px_0_rgba(165,59,34,0.05)] rounded-3xl p-6 md:p-8">
            <h3 className="font-heading text-xl font-bold text-on-surface mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">settings</span>
              Modalités de Candidature
            </h3>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="offer-date_debut" className="block text-sm font-bold text-on-surface mb-1.5">Date de début</label>
                  <input id="offer-date_debut" required value={formData.date_debut} onChange={e => setFormData({...formData, date_debut: e.target.value})} type="date" className="w-full bg-surface-container-lowest border border-outline-variant/50 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" />
                </div>
                <div>
                  <label htmlFor="offer-date_expiration" className="block text-sm font-bold text-on-surface mb-1.5">Date d'expiration</label>
                  <input id="offer-date_expiration" required value={formData.date_expiration} onChange={e => setFormData({...formData, date_expiration: e.target.value})} type="date" className="w-full bg-surface-container-lowest border border-outline-variant/50 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" />
                </div>
              </div>

              <div>
                <label htmlFor="offer-statut" className="block text-sm font-bold text-on-surface mb-1.5">Statut de l'offre</label>
                <select id="offer-statut" required value={formData.statut} onChange={e => setFormData({...formData, statut: e.target.value})} className="w-full bg-surface-container-lowest border border-outline-variant/50 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all appearance-none">
                  <option value="published">Active (Publiée)</option>
                  <option value="draft">Brouillon</option>
                  <option value="closed">Clôturée</option>
                </select>
              </div>
            </div>
          </section>
          {/* Form Actions (Sticky Bottom) */}
          <div className="mt-4 p-6 md:p-8 bg-surface-container-lowest/80 backdrop-blur-2xl border border-white/80 rounded-3xl shadow-[0_-8px_32px_rgba(165,59,34,0.05)] flex flex-col sm:flex-row justify-end gap-4 sticky bottom-4 z-40">
            <Link 
              href="/entreprise/offers"
              className="py-3.5 px-6 rounded-xl font-bold text-on-surface bg-surface border border-outline-variant/30 hover:bg-surface-container-low transition-colors text-center"
            >
              Annuler
            </Link>
            <motion.button 
              type="submit"
              disabled={isPublishing || isLoading || !isValid}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="py-3.5 px-8 rounded-xl font-bold text-white bg-gradient-to-r from-primary to-tertiary hover:shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none"
            >
              {isPublishing ? (
                <>
                  <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }} className="material-symbols-outlined">
                    sync
                  </motion.span>
                  Publication en cours...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">send</span>
                  {formData.statut === 'published' ? 'Publier l’offre' : 'Enregistrer l’offre'}
                </>
              )}
            </motion.button>
          </div>
        </motion.form>
      </main>

      {/* Global Toast */}
      <AnimatePresence>
        {toast.show && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className={`fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-[100] px-6 py-4 rounded-2xl shadow-xl border flex items-center gap-3 backdrop-blur-xl ${
              toast.type === 'error' 
                ? 'bg-error-container/90 border-error/20 text-on-error-container' 
                : 'bg-green-50/90 border-green-200 text-green-800'
            }`}
          >
            <span className="material-symbols-outlined">
              {toast.type === 'error' ? 'error' : 'check_circle'}
            </span>
            <p className="font-bold">{toast.message}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

