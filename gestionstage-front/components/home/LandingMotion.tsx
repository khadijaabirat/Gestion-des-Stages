'use client';

import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import Lenis from 'lenis';

const ScrollContext = createContext<(section: HTMLElement) => void>(section => section.scrollIntoView());
export const useLandingScroll = () => useContext(ScrollContext);

export function LandingMotion({ children }: { children: ReactNode }) {
  const page = useRef<HTMLElement>(null);
  const engine = useRef<Lenis | null>(null);

  useEffect(() => {
    const root = page.current;
    if (!root) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let observer: IntersectionObserver | undefined;
    function stop() {
      observer?.disconnect();
      engine.current?.destroy();
      engine.current = null;
    }
    function setup() {
      stop();
      if (preference.matches || !root) return;
      if (typeof ResizeObserver !== 'undefined') {
        engine.current = new Lenis({
          autoRaf: true,
          lerp: 0.095,
          smoothWheel: true,
          syncTouch: false,
          virtualScroll: () => document.body.style.overflow !== 'hidden',
          prevent: node => node.matches?.('dialog, #mobile-navigation, [data-lenis-prevent], .globe-zoom'),
        });
      }
      if (!window.IntersectionObserver) return;
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('chapter-reveal');
          observer?.unobserve(entry.target);
        }
      }, { rootMargin: '0px 0px -8% 0px' });
      root.querySelectorAll('section:not(.career-intro)').forEach(section => {
        const title = section.querySelector('h2, .partners-section > h3, #chiffres');
        if (!title) return;
        observer?.observe(title);
        const subtitle = title.nextElementSibling;
        if (subtitle?.matches('p')) observer?.observe(subtitle);
      });
    }
    setup();
    preference.addEventListener('change', setup);
    return () => {
      preference.removeEventListener('change', setup);
      stop();
    };
  }, []);

  function navigate(section: HTMLElement) {
    if (engine.current) engine.current.scrollTo(section, { offset: -88, duration: 1.14 });
    else section.scrollIntoView({ behavior: 'auto' });
  }

  return (
    <ScrollContext.Provider value={navigate}>
      <main ref={page} className="landing flex-grow relative z-10">
        <div className="landing-atmosphere" aria-hidden="true">
          <div className="landing-stars">
            <svg className="landing-constellation" viewBox="0 0 240 180" fill="none">
              <path className="constellation-lines" d="M24 118 68 60 113 77 157 32 211 54 188 104 137 140 81 119 24 118Z" />
              <circle cx="24" cy="118" r="1.8" />
              <circle cx="68" cy="60" r="1.15" />
              <circle cx="113" cy="77" r="2.35" />
              <circle cx="157" cy="32" r="1.45" />
              <circle cx="211" cy="54" r="1.85" />
              <circle cx="188" cy="104" r="1.1" />
              <circle cx="137" cy="140" r="1.65" />
              <circle cx="81" cy="119" r="1.2" />
            </svg>
          </div>
          <div className="landing-shooting-stars" />
        </div>
        {children}
      </main>
    </ScrollContext.Provider>
  );
}

export function PartnerBand({ children }: { children: ReactNode }) {
  const target = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [22, -22]);
  return <motion.div ref={target} className="partner-band" style={reduced ? undefined : { y }}>{children}</motion.div>;
}
