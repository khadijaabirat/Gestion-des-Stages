'use client';

import { useId, useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import styles from '@/components/home/Features.module.css';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence, useScroll, useMotionValueEvent, useReducedMotion } from 'framer-motion';
import { useTheme } from 'next-themes';
import {
  Menu, X, Sun, Moon, ArrowRight, ChevronRight,
  Home, Search, Building2, HelpCircle, LogOut, LayoutDashboard
} from 'lucide-react';
import { signOut, apiFetch, currentRole } from '@/lib/api';

/* ═══════════ NAV LINK CONFIG ═══════════ */
const PUBLIC_LINKS = [
  { label: 'Accueil', href: '/', icon: <Home className="w-4 h-4" /> },
  { label: 'Découvrir les offres', href: '/offres', icon: <Search className="w-4 h-4" /> },
  { label: 'Pour les Entreprises', href: '/entreprises-info', icon: <Building2 className="w-4 h-4" /> },
  { label: 'FAQ', href: '/faq', icon: <HelpCircle className="w-4 h-4" /> },
];

/* ═══════════ PREMIUM LOGO WITH IMAGE ═══════════ */
function isCurrent(path: string, href: string) {
  return path === href || (href !== '/' && path.startsWith(href + '/'));
}

function NavLogo({onNavigate}: {onNavigate?: () => void}) {
  const id = useId();
  return (
    <Link href="/" onClick={onNavigate} className="flex shrink-0 items-center gap-2 sm:gap-2.5 group rounded-xl" aria-label="NexusIntern — Accueil">
      <motion.div
        className="relative flex items-center justify-center w-11 h-11 rounded-[14px] bg-gradient-to-br from-primary to-secondary overflow-hidden shadow-[0_8px_16px_rgba(255,126,95,0.2)] dark:shadow-[0_0_18px_rgba(255,126,95,0.18),0_4px_24px_rgba(86,68,208,0.24)] group-hover:shadow-[0_12px_24px_rgba(86,68,208,0.3)] transition-all duration-500"
        whileHover={{ scale: 1.05, rotate: -4 }}
        whileTap={{ scale: 0.93 }}
        transition={{ type: 'spring', stiffness: 400, damping: 15 }}
      >
        <div className="absolute inset-[1.5px] bg-surface rounded-[12px] flex items-center justify-center z-10 transition-colors duration-300 group-hover:bg-surface-container-lowest">
           <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="dark:drop-shadow-[0_0_4px_rgba(255,126,95,0.36)] group-hover:scale-110 transition-transform duration-500">
              <path d="M6 4V20" stroke={`url(#${id}-primaryGradient)`} strokeWidth="3" strokeLinecap="round" />
              <path d="M18 10V20" stroke={`url(#${id}-secondaryGradient)`} strokeWidth="3" strokeLinecap="round" />
              <path d="M6 7L18 17" stroke={`url(#${id}-tertiaryGradient)`} strokeWidth="3" strokeLinecap="round" />
              <circle cx="18" cy="5" r="3" fill="#5644d0" className="animate-pulse" />
              <defs>
                <linearGradient id={`${id}-primaryGradient`} x1="6" y1="4" x2="6" y2="20" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#ff7e5f" />
                  <stop offset="1" stopColor="#ffb4a3" />
                </linearGradient>
                <linearGradient id={`${id}-secondaryGradient`} x1="18" y1="10" x2="18" y2="20" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#5644d0" />
                  <stop offset="1" stopColor="#6f5fea" />
                </linearGradient>
                <linearGradient id={`${id}-tertiaryGradient`} x1="6" y1="7" x2="18" y2="17" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#ff7e5f" />
                  <stop offset="1" stopColor="#5644d0" />
                </linearGradient>
              </defs>
           </svg>
        </div>

        {/* Ambient glow ring */}
        <motion.div
          className="absolute -inset-1.5 rounded-2xl bg-gradient-to-br from-primary/30 to-secondary/30 blur-xl -z-10"
          animate={{ opacity: [0.25, 0.55, 0.25], scale: [1, 1.05, 1] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>

      {/* Wordmark */}
      <div className={`${styles.wordmark} flex flex-col leading-none`}>
        <span className="font-heading text-xl font-extrabold tracking-tight text-on-background group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-primary group-hover:to-secondary transition-all duration-300">
          NexusIntern
        </span>
        <span className="text-[9px] font-mono uppercase tracking-[0.22em] text-slate-700 group-hover:text-slate-950 dark:text-zinc-200 dark:group-hover:text-white transition-colors duration-300 font-semibold mt-0.5">
          Plateforme de Stages
        </span>
      </div>
    </Link>
  );
}

/* ═══════════ NAV LINK ═══════════ */
function NavItem({link, isActive}: {link: {label: string; href: string}; isActive: boolean}) {
  const reduced = useReducedMotion();
  return (
    <Link href={link.href} aria-current={isActive ? 'page' : undefined} className={styles.item}>
      {isActive && (
        <motion.span
          aria-hidden="true"
          layoutId="public-navigation-active"
          className={styles.marker}
          transition={reduced ? {duration: 0} : {type: 'spring', stiffness: 390, damping: 33}}
        />
      )}
      <span className="relative">{link.label}</span>
    </Link>
  );
}

/* ═══════════ THEME TOGGLE ═══════════ */
function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="w-10 h-10 rounded-full bg-white/5 animate-pulse" />;

  const isDark = resolvedTheme === 'dark';

  return (
    <motion.button
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className={styles.iconButton}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      aria-label={isDark ? 'Passer au mode clair' : 'Passer au mode sombre'}
    >
      <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-secondary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      
      <AnimatePresence mode="wait">
        {isDark ? (
          <motion.div key="moon" initial={{ y: -20, opacity: 0, rotate: -90 }} animate={{ y: 0, opacity: 1, rotate: 0 }} exit={{ y: 20, opacity: 0, rotate: 90 }} transition={{ duration: 0.3, type: 'spring', stiffness: 300 }}>
            <Moon className="w-5 h-5" />
          </motion.div>
        ) : (
          <motion.div key="sun" initial={{ y: 20, opacity: 0, rotate: 90 }} animate={{ y: 0, opacity: 1, rotate: 0 }} exit={{ y: -20, opacity: 0, rotate: -90 }} transition={{ duration: 0.3, type: 'spring', stiffness: 300 }}>
            <Sun className="w-5 h-5" />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

/* ═══════════ MOBILE MENU ═══════════ */
function MobileMenu({ isOpen, onClose, currentPath, user, handleLogout, isLoadingAuth }: {
  isOpen: boolean; onClose: () => void; currentPath: string; user: any; handleLogout: () => void; isLoadingAuth: boolean;
}) {
  useEffect(() => {
    if (!isOpen) return;
    const returnTo = document.activeElement;
    const oldOverflow = document.body.style.overflow;
    const menu = document.getElementById('mobile-navigation');
    document.body.style.overflow = 'hidden';
    menu?.querySelector('button')?.focus();
    const trap = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key !== 'Tab' || !menu) return;
      const links = menu.querySelectorAll<HTMLElement>('a[href],button:not(:disabled)');
      const first = links[0], last = links[links.length - 1];
      if (document.activeElement === (e.shiftKey ? first : last)) {
        e.preventDefault();
        (e.shiftKey ? last : first)?.focus();
      }
    };
    document.addEventListener('keydown', trap);
    return () => {
      document.removeEventListener('keydown', trap);
      document.body.style.overflow = oldOverflow;
      if (returnTo instanceof HTMLElement) returnTo.focus();
    };
  }, [isOpen]);
  useEffect(() => { if (isOpen) onClose(); }, [currentPath]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div className="fixed inset-0 z-[90] bg-on-background/20 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            id="mobile-navigation" role="dialog" aria-modal="true" aria-label="Menu principal"
            className="fixed top-0 right-0 bottom-0 overflow-y-auto z-[100] w-[85vw] max-w-[380px] bg-surface-container-lowest/95 backdrop-blur-2xl border-l border-outline-variant/20 shadow-2xl flex flex-col"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 400, damping: 35 }}
          >
            <div className="flex items-center justify-between p-5 border-b border-outline-variant/15">
              <NavLogo onNavigate={onClose} />
              <motion.button aria-label="Fermer le menu" onClick={onClose} className="w-10 h-10 rounded-xl bg-surface-container-high/50 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors" whileTap={{ scale: 0.9 }}>
                <X className="w-5 h-5" />
              </motion.button>
            </div>
            <nav className="flex-1 overflow-y-auto py-4 px-3">
              {PUBLIC_LINKS.map((link, i) => (
                <motion.div key={link.href} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 + i * 0.04 }}>
                  <Link href={link.href} onClick={onClose} aria-current={isCurrent(currentPath, link.href) ? "page" : undefined}
                    className={`flex items-center gap-4 px-4 py-3.5 rounded-xl mb-1 transition-all ${isCurrent(currentPath, link.href) ? 'bg-primary/10 text-primary font-semibold' : 'text-slate-700 hover:text-slate-950 hover:bg-surface-container-high/50 dark:text-zinc-300 dark:hover:text-white dark:hover:bg-white/[0.06]'}`}>
                    <div className={`p-2 rounded-lg ${isCurrent(currentPath, link.href) ? 'bg-primary/15' : 'bg-surface-container-high/50 dark:bg-white/[0.06]'}`}>{link.icon}</div>
                    <span className="text-[15px]">{link.label}</span>
                    <ChevronRight className="w-4 h-4 ml-auto text-outline-variant/50" />
                  </Link>
                </motion.div>
              ))}
            </nav>
            <div className="p-5 border-t border-outline-variant/15 space-y-3">
              {isLoadingAuth ? (
                <>
                  <div className="w-full py-5 rounded-xl bg-surface-container-highest animate-pulse" />
                  <div className="w-full py-5 rounded-xl bg-surface-container-highest animate-pulse" />
                </>
              ) : !user ? (
                <>
                  <Link href="/login" onClick={onClose} className="flex items-center justify-center w-full py-3 rounded-xl border border-outline-variant/40 text-slate-700 hover:text-slate-950 dark:text-zinc-300 dark:hover:text-white dark:hover:bg-white/[0.06] text-sm font-semibold hover:bg-surface-container-high/40 transition-all">
                    Se connecter
                  </Link>
                  <Link href="/register" onClick={onClose} className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white text-sm font-bold shadow-lg shadow-primary/20 transition-shadow">
                    Créer un compte <ArrowRight className="w-4 h-4" />
                  </Link>
                </>
              ) : (
                <>
                  <Link href={`/${user.role}/dashboard`} onClick={onClose} className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-primary/40 text-primary text-sm font-semibold hover:bg-primary/10 transition-all">
                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                  </Link>
                  <button onClick={() => { handleLogout(); onClose(); }} className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-error/40 text-error text-sm font-semibold hover:bg-error/10 transition-all">
                    <LogOut className="w-4 h-4" /> Déconnexion
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ═══════════════════════════════════════════════
   ▸  MAIN NAVBAR (PUBLIC ONLY)
   ═══════════════════════════════════════════════ */
export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const reduced = useReducedMotion();
  const [user, setUser] = useState<any>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  useEffect(() => {
    if (!currentRole()) {
      setIsLoadingAuth(false);
      return;
    }
    const request = new AbortController();
    apiFetch('/user', { signal: request.signal })
      .then(res => res.ok ? res.json() : null)
      .then(data => { if (!request.signal.aborted) setUser(data?.data ?? data); })
      .catch(() => { if (!request.signal.aborted) setUser(null); })
      .finally(() => { if (!request.signal.aborted) setIsLoadingAuth(false); });
    return () => request.abort();
  }, []);

  const handleLogout = signOut;

  useMotionValueEvent(scrollY, 'change', (v) => setHasScrolled(v > 10));
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const close = () => { if (desktop.matches) setMobileOpen(false); };
    desktop.addEventListener('change', close);
    return () => desktop.removeEventListener('change', close);
  }, []);

  if (
    pathname === '/login' || 
    pathname === '/register' || 
    pathname.startsWith('/etudiant') || 
    pathname.startsWith('/entreprise/') || 
    pathname.startsWith('/admin')
  ) return null;

  return (
    <>
      <div className="h-6" aria-hidden />
      <motion.header
        className="fixed top-0 left-0 right-0 z-[80] flex justify-center pointer-events-none" layoutRoot
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30, delay: 0.1 }}
      >
        <motion.nav
          role="navigation" aria-label="Navigation principale"
          className={styles.pill}
          data-scrolled={hasScrolled}
          animate={{ y: hasScrolled ? -6 : 0 }}
          transition={reduced ? {duration: 0} : {type: 'spring', stiffness: 340, damping: 32}}
        >

          <NavLogo />

          {/* Desktop Links */}
          <div className="hidden lg:flex items-center xl:gap-1">
            {PUBLIC_LINKS.map((l) => <NavItem key={l.href} link={l} isActive={isCurrent(pathname, l.href)} />)}
          </div>

          {/* Right Actions */}
          <div className="flex items-center shrink-0 gap-1 sm:gap-2 xl:gap-2.5">
            <ThemeToggle />

            {isLoadingAuth ? (
              <div className="hidden lg:flex items-center gap-2.5">
                <div className="w-24 h-9 rounded-full bg-white/5 animate-pulse" />
                <div className="w-32 h-9 rounded-full bg-white/5 animate-pulse" />
              </div>
            ) : !user ? (
              <>
                <Link href="/login" className="hidden lg:flex items-center whitespace-nowrap px-3 py-2.5 rounded-full text-[13px] font-semibold text-zinc-100 hover:text-white hover:bg-white/[.09] transition-colors duration-200">
                  Se connecter
                </Link>
                <motion.div className="hidden lg:block" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Link href="/register" className={`${styles.register} group`}>
                    <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors duration-300 pointer-events-none" />
                    <div className="absolute -inset-1 rounded-xl bg-gradient-to-r from-primary/40 to-secondary/40 blur-lg -z-10 opacity-50 group-hover:opacity-80 transition-opacity duration-500" />
                    <span className="relative z-10">Créer un compte</span>
                    <ArrowRight className="w-3.5 h-3.5 relative z-10 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </Link>
                </motion.div>
              </>
            ) : (
              <>
                <Link href={`/${user.role}/dashboard`} className="hidden lg:flex items-center gap-1.5 px-3 py-2.5 rounded-full text-[13px] font-semibold text-[#ffc1b1] hover:bg-white/10 transition-colors">
                  <LayoutDashboard className="w-4 h-4" /> Dashboard
                </Link>
                <button onClick={handleLogout} className="hidden lg:flex items-center gap-1.5 px-3 py-2.5 rounded-full border border-white/20 text-[13px] font-semibold text-white hover:bg-white/10 transition-colors">
                  <LogOut className="w-4 h-4" /> Déconnexion
                </button>
              </>
            )}

            <motion.button
              className={`${styles.iconButton} lg:hidden`}
              onClick={() => setMobileOpen(true)} whileTap={{ scale: 0.92 }}
              aria-haspopup="dialog" aria-controls={mobileOpen ? "mobile-navigation" : undefined} aria-label="Ouvrir le menu" aria-expanded={mobileOpen}
            >
              <Menu className="w-5 h-5" />
            </motion.button>
          </div>
        </motion.nav>
      </motion.header>

      <MobileMenu isOpen={mobileOpen} onClose={() => setMobileOpen(false)} currentPath={pathname} user={user} handleLogout={handleLogout} isLoadingAuth={isLoadingAuth} />
    </>
  );
}
