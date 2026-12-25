'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<InstallPromptEvent | null>(null);
  const [showIOSHelp, setShowIOSHelp] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const isHome = usePathname() === '/';
  const eligible = !dismissed && (showIOSHelp || !!deferredPrompt);

  useEffect(() => {
    const device = navigator as Navigator & { standalone?: boolean };
    if (window.matchMedia('(display-mode: standalone)').matches || device.standalone) return;

    const isIOS = /iphone|ipad|ipod/i.test(device.userAgent)
      || (device.platform === 'MacIntel' && device.maxTouchPoints > 1);
    const timer = isIOS ? window.setTimeout(() => setShowIOSHelp(true), 3000) : undefined;
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      window.clearTimeout(timer);
      setDismissed(true);
      setDeferredPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  useEffect(() => {
    if (!eligible || !isHome) {
      setPastHero(false);
      return;
    }
    const update = () => {
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      setPastHero(distance > 0 && window.scrollY >= distance * 0.4);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [isHome, eligible]);

  const dismiss = () => {
    setDismissed(true);
    setDeferredPrompt(null);
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    dismiss();
    try {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
    } catch {
      // Install events expire when the browser takes over the installation.
    }
  };

  const isIOS = showIOSHelp && !deferredPrompt;
  return (
    <AnimatePresence>
      {eligible && (!isHome || pastHero) && (
        <motion.aside
          key="install"
          aria-label="Installation de NexusIntern"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="fixed bottom-4 left-4 z-50 w-[calc(100vw-2rem)] max-w-md mb-[env(safe-area-inset-bottom)]"
        >
          <div className="glass-panel rounded-3xl border border-white/50 bg-white/90 p-4 backdrop-blur-xl shadow-[0_12px_40px_rgba(15,23,42,0.14)]">
            <div className="flex items-center gap-3 sm:gap-4 w-full">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                </div>
                <div className="flex-1">
                <h4 className="font-bold text-on-surface text-sm">Installer NexusIntern</h4>
                <p className="text-xs text-slate-700 dark:text-zinc-300">
                    {isIOS 
                    ? "Touchez l'icône Partager puis 'Sur l'écran d'accueil' pour l'installer." 
                    : "Pour une expérience plus rapide et hors ligne"}
                </p>
                </div>
                {!isIOS && (
                    <div className="flex flex-col gap-2 shrink-0">
                    <button 
                        onClick={handleInstallClick}
                        className="bg-primary text-slate-950 text-xs font-bold px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
                    >
                        Installer
                    </button>
                    <button 
                        onClick={dismiss}
                        className="text-slate-700 dark:text-zinc-300 text-xs hover:text-slate-950 dark:hover:text-white transition-colors"
                    >
                        Plus tard
                    </button>
                    </div>
                )}
                {isIOS && (
                     <button 
                     onClick={dismiss}
                     aria-label="Fermer la suggestion d’installation"
                     className="p-2 text-on-surface-variant hover:text-on-surface rounded-full hover:bg-surface-variant transition-colors"
                   >
                     <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                     </svg>
                   </button>
                )}
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
