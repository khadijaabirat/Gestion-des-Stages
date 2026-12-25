'use client';

import { useEffect } from 'react';
import { useMotionValue, useMotionTemplate, useReducedMotion, useSpring } from 'framer-motion';

export default function useAuthMotion() {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const cursorGlowOpacity = useMotionValue(0);
  const background = useMotionTemplate`radial-gradient(600px circle at ${x}px ${y}px, rgba(86,68,208,.05), transparent 40%)`;
  const parallaxX = useSpring(0, { damping: 50, stiffness: 400 });
  const parallaxY = useSpring(0, { damping: 50, stiffness: 400 });

  useEffect(() => {
    if (reduced) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      cursorGlowOpacity.set(1);
      x.set(e.clientX);
      y.set(e.clientY);
      parallaxX.set(60 * e.clientX / window.innerWidth - 30);
      parallaxY.set(60 * e.clientY / window.innerHeight - 30);
    };
    const leave = () => {
      cursorGlowOpacity.set(0);
      parallaxX.set(0);
      parallaxY.set(0);
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    window.addEventListener('blur', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
      window.removeEventListener('blur', leave);
      leave();
    };
  }, [x, y, parallaxX, parallaxY, cursorGlowOpacity, reduced]);

  return { background, cursorGlowOpacity, parallaxX, parallaxY };
}
