'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import styles from './Marquee.module.css';

type Props = {
  kind: 'partners' | 'testimonials';
  children: ReactNode;
  duplicate?: ReactNode;
};

export default function Marquee({ kind, children, duplicate }: Props) {
  const viewport = useRef<HTMLDivElement>(null);
  const belt = useRef<HTMLDivElement>(null);
  const control = useRef<(paused: boolean) => void>(() => {});
  const [paused, setPaused] = useState(false);
  const [canAnimate, setCanAnimate] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const quotes = kind === 'testimonials';
  const label = quotes ? 'témoignages' : 'partenaires';
  const id = kind + '-track';

  useEffect(() => {
    const port = viewport.current!;
    const strip = belt.current!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let player: Animation | undefined;
    let frame = 0;
    let inView = true;
    let manual = false;
    let hovered = false;
    let touching = false;

    // Only vary the playback rate during transitions. The browser runs the loop.
    function update() {
      cancelAnimationFrame(frame);
      if (!player) return;
      if (manual || !inView || document.hidden) {
        player.pause();
        return;
      }
      const speed = hovered || touching ? 0 : 1;
      const start = player.playbackRate;
      const time = performance.now();
      player.play();
      function ease(now: number) {
        if (!player) return;
        const t = Math.min(1, Math.max(0, (now - time) / 260));
        player.playbackRate = speed + (start - speed) * (1 - t) ** 3;
        if (t < 1) frame = requestAnimationFrame(ease);
        else if (!speed) player.pause();
      }
      frame = requestAnimationFrame(ease);
    }

    // Transfer the current phase to native scrolling for swipes, keys and focus.
    control.current = (pause) => {
      if (!player || manual === pause) return;
      const width = strip.firstElementChild!.clientWidth;
      if (!width) return;
      manual = pause;
      if (manual) {
        const offset = (player.effect?.getComputedTiming().progress ?? 0) * width;
        player.pause();
        player.currentTime = 0;
        port.scrollLeft += offset;
      } else {
        player.currentTime = (port.scrollLeft % width) / width * Number(player.effect?.getTiming().duration);
        port.scrollLeft = 0;
      }
      setPaused(manual);
      update();
    };

    function prepare() {
      player?.cancel();
      player = undefined;
      manual = false;
      setPaused(false);
      const enabled = !reduced.matches && typeof strip.animate === 'function';
      setCanAnimate(enabled);
      port.dataset.animated = String(enabled);
      if (!enabled) return;
      player = strip.animate(
        [{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(-50%,0,0)' }],
        { duration: quotes ? 105000 : 41000, iterations: Infinity, easing: 'linear' }
      );
      update();
    }

    const enter = (e: PointerEvent) => { if (e.pointerType !== 'touch') { hovered = true; update(); } };
    const leave = () => { hovered = false; update(); };
    const touch = () => { touching = true; update(); };
    const release = () => { touching = false; update(); };
    const observer = typeof IntersectionObserver !== 'undefined' && new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    if (observer) observer.observe(port);
    prepare();
    reduced.addEventListener('change', prepare);
    document.addEventListener('visibilitychange', update);
    port.addEventListener('pointerenter', enter);
    port.addEventListener('pointerleave', leave);
    port.addEventListener('touchstart', touch, { passive: true });
    port.addEventListener('touchend', release);
    port.addEventListener('touchcancel', release);
    return () => {
      cancelAnimationFrame(frame);
      player?.cancel();
      if (observer) observer.disconnect();
      reduced.removeEventListener('change', prepare);
      document.removeEventListener('visibilitychange', update);
      port.removeEventListener('pointerenter', enter);
      port.removeEventListener('pointerleave', leave);
      port.removeEventListener('touchstart', touch);
      port.removeEventListener('touchend', release);
      port.removeEventListener('touchcancel', release);
    };
  }, [quotes]);

  function navigate(direction: -1 | 1 | 'start' | 'end') {
    const port = viewport.current!;
    control.current(true);
    const originals = belt.current!.firstElementChild!;
    const cards = Array.from(originals.children) as HTMLElement[];
    // Both copies line up exactly. Rebase at the seam before moving one card.
    const cycle = originals.clientWidth;
    if (canAnimate && cycle > 0) {
      if (port.scrollLeft >= cycle - 1) port.scrollLeft = Math.max(0, port.scrollLeft - cycle);
      if (direction === -1 && port.scrollLeft <= 2) port.scrollLeft = cycle;
    }
    const max = port.scrollWidth - port.clientWidth;
    const left = port.scrollLeft;
    const positions = cards.map(card => card.offsetLeft);
    if (canAnimate) positions.push(cycle);
    const stops = positions.filter(x => x <= max + 1);
    const target = direction === 'start' ? 0
      : direction === 'end' ? Math.min(max, cards[cards.length - 1].offsetLeft)
      : direction === 1 ? stops.find(x => x > left + 2) ?? (left < max - 2 ? max : 0)
      : [...stops].reverse().find(x => x < left - 2) ?? max;
    port.scrollTo({ left: target, behavior: canAnimate ? 'smooth' : 'auto' });
    const index = positions.reduce((best, x, i) => Math.abs(x - target) < Math.abs(positions[best] - target) ? i : best, 0);
    setAnnouncement(`${index % cards.length + 1} sur ${cards.length}`);
  }

  return (
    <div className={styles[kind]}>
      <div ref={viewport} id={id} className={styles.viewport} data-lenis-prevent-horizontal="" data-paused={paused}
        role="group" aria-label={quotes ? 'Témoignages' : 'Partenaires'} tabIndex={0}
        onFocus={event => {
          if (!event.target.matches(':focus-visible')) return;
          control.current(true);
          if (event.target !== event.currentTarget) event.target.scrollIntoView({ block: 'nearest', inline: 'center' });
        }}
        onScroll={event => { if (event.currentTarget.scrollLeft > 0) control.current(true); }}
        onKeyDown={event => {
          if (event.altKey || event.ctrlKey || event.metaKey) return;
          switch (event.key) {
            case 'ArrowLeft': navigate(-1); break;
            case 'ArrowRight': navigate(1); break;
            case 'Home': navigate('start'); break;
            case 'End': navigate('end'); break;
            default: return;
          }
          event.preventDefault();
        }}>
        <div ref={belt} className={styles.belt}>
          <div className={styles.group}>{children}</div>
          <div className={styles.group} aria-hidden="true">{duplicate ?? children}</div>
        </div>
      </div>
      <div className={styles.controls}>
        {quotes && <button type="button" aria-label="Témoignage précédent" aria-controls={id}
          onClick={() => navigate(-1)}><ArrowLeft aria-hidden="true" size={18} /></button>}
        {canAnimate && <button type="button" aria-controls={id}
          aria-label={`${paused ? 'Reprendre' : 'Suspendre'} le défilement des ${label}`}
          onClick={() => control.current(!paused)}>
          {paused ? <Play aria-hidden="true" size={15} /> : <Pause aria-hidden="true" size={15} />}
        </button>}
        {quotes && <button type="button" aria-label="Témoignage suivant" aria-controls={id}
          onClick={() => navigate(1)}><ArrowRight aria-hidden="true" size={18} /></button>}
        <span className="sr-only" aria-live="polite" aria-atomic="true">{announcement}</span>
      </div>
    </div>
  );
}
