import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

/**
 * Shared AURA 4.0 Motion Language
 * Ownership rule: GSAP/CSS ambient animations own `transform`;
 * interactive hover/drag/parallax layers use individual CSS properties
 * (`translate`, `rotate`, `scale`) so they never overwrite each other.
 */
export const AURA_EASE = {
  expoOut: [0.16, 1, 0.3, 1] as const,
  inOutQuart: [0.76, 0, 0.24, 1] as const,
};

export const AURA_SPRING = {
  snappy: { type: 'spring' as const, stiffness: 400, damping: 30 },
  soft: { type: 'spring' as const, stiffness: 120, damping: 20 },
  magnetic: { type: 'spring' as const, stiffness: 150, damping: 15, mass: 0.1 },
};

export const AURA_DURATION = {
  micro: 0.15,
  base: 0.4,
  reveal: 0.8,
  hero: 1.2,
};

/**
 * Initializes Lenis smooth scroll synced to GSAP ScrollTrigger.
 * Automatically disabled when reducedMotion is active.
 */
export function useAuraSmoothScroll(reducedMotion: boolean) {
  useEffect(() => {
    if (reducedMotion) {
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const rafTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(rafTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(rafTick);
      lenis.destroy();
    };
  }, [reducedMotion]);
}
