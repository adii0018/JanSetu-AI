import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useAura } from '../../AuraContext';
import { AURA_EASE } from '../../motion';

/**
 * PaperGrainOverlay — Subtle archival paper texture using SVG feTurbulence at ~4.5% opacity.
 */
export function PaperGrainOverlay() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 9990,
        opacity: 0.045,
        mixBlendMode: 'multiply',
      }}
    >
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <filter id="aura-paper-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#aura-paper-grain)" />
      </svg>
    </div>
  );
}

/**
 * HandDrawnUnderline — Single organic 3.5px round-cap SVG stroke that draws once.
 */
export function HandDrawnUnderline({
  width = 240,
  className = '',
  style,
}: {
  width?: number | string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const { reducedMotion } = useAura();

  return (
    <svg
      viewBox="0 0 260 18"
      fill="none"
      aria-hidden="true"
      className={className}
      style={{
        width,
        height: 'auto',
        display: 'block',
        overflow: 'visible',
        ...style,
      }}
    >
      <motion.path
        d="M4 11.5C58 5.2 132 4.1 256 10.8"
        stroke="var(--aura-accent)"
        strokeWidth="3.5"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: reducedMotion ? 1 : 0, opacity: reducedMotion ? 1 : 0.4 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ duration: 0.85, delay: 0.25, ease: AURA_EASE.expoOut }}
      />
    </svg>
  );
}

/**
 * WashiTape — Cute 3D-shaded Terracotta Clay Push Pin / Thumbtack with cast shadow.
 */
export function WashiTape({
  rotate = -3,
  width = 36,
  style,
}: {
  rotate?: number;
  width?: number;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      aria-hidden="true"
      width={width}
      height={width}
      viewBox="0 0 36 36"
      fill="none"
      style={{
        rotate: `${rotate}deg`,
        pointerEvents: 'none',
        overflow: 'visible',
        ...style,
      }}
    >
      <ellipse cx="21" cy="24" rx="8" ry="4.5" fill="rgba(31, 45, 38, 0.22)" transform="rotate(-18 21 24)" />
      <line x1="17" y1="18" x2="21" y2="25" stroke="#475569" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="15" cy="14" r="10.5" fill="#A93820" stroke="#1F2D26" strokeWidth="1.2" />
      <circle cx="14.2" cy="12.8" r="7.4" fill="var(--aura-accent, #C9482C)" />
      <circle cx="11.8" cy="10.4" r="2.6" fill="rgba(253, 251, 246, 0.45)" />
    </svg>
  );
}

/**
 * PaperClip — Classic U-shaped metallic / clay paperclip pinned onto a card's top edge.
 */
export function PaperClip({
  rotate = -6,
  size = 42,
  color = 'var(--aura-accent, #C9482C)',
  style,
}: {
  rotate?: number;
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 40 48"
      fill="none"
      style={{
        rotate: `${rotate}deg`,
        pointerEvents: 'none',
        overflow: 'visible',
        filter: 'drop-shadow(0 3px 4px rgba(26, 24, 22, 0.18))',
        ...style,
      }}
    >
      {/* Outer U-loop */}
      <path
        d="M14 14 V33 C14 38.5 18.5 43 24 43 C29.5 43 34 38.5 34 33 V12 C34 7 29.8 3 24.8 3 C19.8 3 16 7 16 12 V30 C16 33.3 18.7 36 22 36 C25.3 36 28 33.3 28 30 V13"
        stroke={color}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Subtle metallic highlight */}
      <path
        d="M14 14 V33 C14 38.5 18.5 43 24 43 C29.5 43 34 38.5 34 33 V12 C34 7 29.8 3 24.8 3"
        stroke="rgba(255, 255, 255, 0.45)"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * RegistrationMarks — Printmaker's corner crop marks for a single featured section.
 */
export function RegistrationMarks({ color = 'var(--aura-line-strong)' }: { color?: string }) {
  const cornerStyle = (pos: React.CSSProperties): React.CSSProperties => ({
    position: 'absolute',
    width: 16,
    height: 16,
    pointerEvents: 'none',
    ...pos,
  });

  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 12, pointerEvents: 'none' }}>
      <svg style={cornerStyle({ top: 0, left: 0 })} viewBox="0 0 16 16" fill="none">
        <path d="M1 15V1H15" stroke={color} strokeWidth="1" />
      </svg>
      <svg style={cornerStyle({ top: 0, right: 0 })} viewBox="0 0 16 16" fill="none">
        <path d="M1 1H15V15" stroke={color} strokeWidth="1" />
      </svg>
      <svg style={cornerStyle({ bottom: 0, left: 0 })} viewBox="0 0 16 16" fill="none">
        <path d="M1 1V15H15" stroke={color} strokeWidth="1" />
      </svg>
      <svg style={cornerStyle({ bottom: 0, right: 0 })} viewBox="0 0 16 16" fill="none">
        <path d="M15 1V15H1" stroke={color} strokeWidth="1" />
      </svg>
    </div>
  );
}

/**
 * ScallopedDivider — Perforated / stitched paper transition between sections.
 */
export function ScallopedDivider({
  fill = 'var(--aura-paper)',
  stroke = 'var(--aura-line)',
}: {
  fill?: string;
  stroke?: string;
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        width: '100%',
        overflow: 'hidden',
        lineHeight: 0,
        marginBlock: '0',
      }}
    >
      <svg
        viewBox="0 0 1200 24"
        preserveAspectRatio="none"
        style={{ width: '100%', height: 20, display: 'block' }}
      >
        <path
          d="M0,12 Q15,2 30,12 T60,12 T90,12 T120,12 T150,12 T180,12 T210,12 T240,12 T270,12 T300,12 T330,12 T360,12 T390,12 T420,12 T450,12 T480,12 T510,12 T540,12 T570,12 T600,12 T630,12 T660,12 T690,12 T720,12 T750,12 T780,12 T810,12 T840,12 T870,12 T900,12 T930,12 T960,12 T990,12 T1020,12 T1050,12 T1080,12 T1110,12 T1140,12 T1170,12 T1200,12 L1200,24 L0,24 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}

/**
 * CustomCursor — Fine-pointer desktop only. Adds a tiny 8px clay pencil dot
 * following the native cursor without ever hiding focus, selection, or pointer events.
 */
export function CustomCursor() {
  const { reducedMotion } = useAura();
  const dotRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') {
      setEnabled(false);
      return;
    }
    const mq = window.matchMedia('(pointer: fine)');
    setEnabled(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setEnabled(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [reducedMotion]);

  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.24;
      currentY += (targetY - currentY) * 0.24;
      if (dotRef.current) {
        dotRef.current.style.translate = `${currentX + 12}px ${currentY + 12}px`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: 8,
        height: 8,
        borderRadius: '50%',
        background: 'var(--aura-accent)',
        opacity: 0.75,
        pointerEvents: 'none',
        zIndex: 9995,
        translate: '-100px -100px',
      }}
    />
  );
}
