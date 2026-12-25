'use client';

import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

export default function CustomCursor() {
  const reduced = useReducedMotion();
  const x = useMotionValue(-64);
  const y = useMotionValue(-64);
  const dot = { stiffness: 500, damping: 28, mass: 0.5 };
  const ring = { stiffness: 250, damping: 20, mass: 0.8 };
  const dotX = useSpring(x, dot);
  const dotY = useSpring(y, dot);
  const ringX = useSpring(x, ring);
  const ringY = useSpring(y, ring);
  const [hover, setHover] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reduced) return;
    let tracking = false;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      if (!tracking) {
        dotX.jump(event.clientX);
        dotY.jump(event.clientY);
        ringX.jump(event.clientX);
        ringY.jump(event.clientY);
        tracking = true;
        setVisible(true);
      }
      x.set(event.clientX);
      y.set(event.clientY);
    };
    const over = (event: PointerEvent) => {
      setHover(event.target instanceof Element && !!event.target.closest('a, button, [role="button"]'));
    };
    const leave = () => {
      tracking = false;
      setVisible(false);
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerover', over);
    document.documentElement.addEventListener('pointerleave', leave);
    window.addEventListener('blur', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerover', over);
      document.documentElement.removeEventListener('pointerleave', leave);
      window.removeEventListener('blur', leave);
    };
  }, [reduced, x, y, dotX, dotY, ringX, ringY]);

  if (reduced || !visible) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <motion.div
        className="fixed -top-1.5 -left-1.5 w-3 h-3 bg-primary rounded-full z-[9999] mix-blend-exclusion"
        style={{ x: dotX, y: dotY }}
        animate={{ scale: hover ? 2.5 : 1 }}
        transition={{ type: 'spring', ...dot }}
      />
      <motion.div
        className="fixed -top-5 -left-5 w-10 h-10 border border-primary/40 rounded-full z-[9998]"
        style={{ x: ringX, y: ringY }}
        animate={{ scale: hover ? 1.5 : 1 }}
        transition={{ type: 'spring', ...ring }}
      />
    </div>
  );
}
