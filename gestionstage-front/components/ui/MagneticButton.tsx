'use client';

import type { PointerEvent, ReactNode } from 'react';
import { motion, useReducedMotion, useSpring } from 'framer-motion';

type Props = { children: ReactNode; className?: string; onClick?: () => void };

export default function MagneticButton({ children, className, onClick }: Props) {
  const reduced = useReducedMotion();
  const spring = { stiffness: 290, damping: 24, mass: 0.6 };
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);

  function move(event: PointerEvent<HTMLButtonElement>) {
    if (reduced || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = (event.clientX - rect.left) / rect.width - 0.5;
    const dy = (event.clientY - rect.top) / rect.height - 0.5;
    x.set(dx * 16);
    y.set(dy * 10);
  }

  function reset() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.button
      type="button"
      onPointerMove={move}
      onPointerLeave={reset}
      onPointerCancel={reset}
      onBlur={reset}
      onClick={onClick}
      style={{ x, y }}
      whileTap={reduced ? undefined : { scale: 0.97 }}
      className={className}
    >
      {children}
    </motion.button>
  );
}
