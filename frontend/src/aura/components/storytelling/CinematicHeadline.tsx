import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { useAura } from '../../AuraContext';

export type HeadlineVariant =
  | 'stitch-weave'
  | 'train-glide'
  | 'archive-tilt'
  | 'clothesline-swing'
  | 'radar-reveal'
  | 'curtain-split'
  | 'sticky-peel'
  | 'editorial-ink';

interface CinematicHeadlineProps {
  text?: string;
  accentText?: string;
  accentColor?: string;
  children?: React.ReactNode;
  variant: HeadlineVariant;
  className?: string;
  style?: React.CSSProperties;
}

const EASE_CINEMA = [0.22, 1, 0.36, 1] as const;

export function CinematicHeadline({
  text,
  accentText,
  accentColor = 'var(--aura-accent)',
  children,
  variant,
  className = 'aura-heading',
  style,
}: CinematicHeadlineProps) {
  const { reducedMotion } = useAura();
  const headingRef = useRef<HTMLHeadingElement>(null);
  // Observe the unclipped outer <h2> so clipped/masked children always trigger reliably on scroll
  const isInView = useInView(headingRef, { once: true, amount: 0.15 });
  const content = text ?? (typeof children === 'string' ? children : '');

  if (reducedMotion) {
    return (
      <h2 ref={headingRef} className={className} style={style}>
        {children ?? text}
      </h2>
    );
  }

  // 1. Stitch Weave: words rise from masked thread + dashed clay underline draws beneath
  if (variant === 'stitch-weave') {
    const words = content.split(' ');
    return (
      <h2 ref={headingRef} className={className} style={{ ...style, position: 'relative' }}>
        <span style={{ display: 'inline-flex', flexWrap: 'wrap', columnGap: '0.26em', rowGap: '0.08em' }}>
          {words.map((word, i) => (
            <span
              key={`${word}-${i}`}
              style={{
                display: 'inline-block',
                overflow: 'hidden',
                verticalAlign: 'bottom',
                paddingBlock: '0.08em',
                marginBlock: '-0.08em',
              }}
            >
              <motion.span
                initial={{ y: '115%', rotate: 2.5, opacity: 0 }}
                animate={isInView ? { y: '0%', rotate: 0, opacity: 1 } : { y: '115%', rotate: 2.5, opacity: 0 }}
                transition={{ duration: 0.58, delay: i * 0.06, ease: EASE_CINEMA }}
                style={{ display: 'inline-block' }}
              >
                {word}
              </motion.span>
            </span>
          ))}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 260 12"
          fill="none"
          style={{
            display: 'block',
            width: 'min(220px, 65%)',
            height: 10,
            marginTop: 8,
            overflow: 'visible',
          }}
        >
          <motion.path
            d="M2 7 Q 65 2, 130 7 T 258 6"
            stroke="var(--aura-accent)"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray="7 7"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={isInView ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
            transition={{ duration: 0.85, delay: 0.32, ease: EASE_CINEMA }}
          />
        </svg>
      </h2>
    );
  }

  // 2. Train Glide: horizontal curtain wipe + glide into station
  if (variant === 'train-glide') {
    return (
      <h2 ref={headingRef} className={className} style={style}>
        <motion.span
          initial={{ clipPath: 'inset(0 100% 0 0)', x: -24, opacity: 0.25 }}
          animate={
            isInView
              ? { clipPath: 'inset(0 0% 0 0)', x: 0, opacity: 1 }
              : { clipPath: 'inset(0 100% 0 0)', x: -24, opacity: 0.25 }
          }
          transition={{ duration: 0.82, ease: EASE_CINEMA }}
          style={{ display: 'inline-block' }}
        >
          {children ?? text}
        </motion.span>
      </h2>
    );
  }

  // 3. Archive Tilt: 3D index-card flip-up per word
  if (variant === 'archive-tilt') {
    const words = content.split(' ');
    return (
      <h2 ref={headingRef} className={className} style={{ ...style, perspective: 900 }}>
        <span style={{ display: 'inline-flex', flexWrap: 'wrap', columnGap: '0.26em' }}>
          {words.map((word, i) => (
            <motion.span
              key={`${word}-${i}`}
              initial={{ opacity: 0, rotateX: -72, y: 20 }}
              animate={isInView ? { opacity: 1, rotateX: 0, y: 0 } : { opacity: 0, rotateX: -72, y: 20 }}
              transition={{ duration: 0.62, delay: i * 0.075, ease: EASE_CINEMA }}
              style={{ display: 'inline-block', transformOrigin: 'center bottom' }}
            >
              {word}
            </motion.span>
          ))}
        </span>
      </h2>
    );
  }

  // 4. Clothesline Swing: words drop & pendulum-sway from top pins
  if (variant === 'clothesline-swing') {
    const words = content.split(' ');
    return (
      <h2 ref={headingRef} className={className} style={style}>
        <span style={{ display: 'inline-flex', flexWrap: 'wrap', columnGap: '0.26em' }}>
          {words.map((word, i) => (
            <motion.span
              key={`${word}-${i}`}
              initial={{ opacity: 0, y: -22, rotate: i % 2 === 0 ? -7 : 7 }}
              animate={isInView ? { opacity: 1, y: 0, rotate: 0 } : { opacity: 0, y: -22, rotate: i % 2 === 0 ? -7 : 7 }}
              transition={{
                type: 'spring',
                stiffness: 170,
                damping: 14,
                delay: i * 0.08,
              }}
              style={{ display: 'inline-block', transformOrigin: 'top center' }}
            >
              {word}
            </motion.span>
          ))}
        </span>
      </h2>
    );
  }

  // 5. Radar Reveal: tracking focus-pull + inline pulsing GPS beacon dot beside final word
  if (variant === 'radar-reveal') {
    const words = content.split(' ');
    const leadWords = words.slice(0, -1).join(' ');
    const lastWord = words[words.length - 1] ?? '';

    return (
      <h2 ref={headingRef} className={className} style={style}>
        <motion.span
          initial={{ opacity: 0, letterSpacing: '0.08em', scale: 0.96 }}
          animate={
            isInView
              ? { opacity: 1, letterSpacing: '-0.035em', scale: 1 }
              : { opacity: 0, letterSpacing: '0.08em', scale: 0.96 }
          }
          transition={{ duration: 0.78, ease: EASE_CINEMA }}
          style={{ display: 'inline-block' }}
        >
          {leadWords ? `${leadWords} ` : ''}
          <span style={{ whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'baseline', gap: '0.18em' }}>
            <span>{lastWord}</span>
            <motion.span
              aria-hidden="true"
              initial={{ scale: 0, opacity: 0 }}
              animate={isInView ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 16, delay: 0.42 }}
              style={{
                display: 'inline-block',
                width: '0.2em',
                height: '0.2em',
                borderRadius: '50%',
                background: 'var(--aura-accent)',
                boxShadow: '0 0 0 6px var(--aura-accent-pale)',
              }}
            />
          </span>
        </motion.span>
      </h2>
    );
  }

  // 6. Curtain Split: center-outward aperture reveal + crisp accent rule
  if (variant === 'curtain-split') {
    return (
      <h2 ref={headingRef} className={className} style={{ ...style, position: 'relative' }}>
        <motion.span
          initial={{ clipPath: 'inset(0 50% 0 50%)', opacity: 0.2, scale: 0.95 }}
          animate={
            isInView
              ? { clipPath: 'inset(0 0% 0 0%)', opacity: 1, scale: 1 }
              : { clipPath: 'inset(0 50% 0 50%)', opacity: 0.2, scale: 0.95 }
          }
          transition={{ duration: 0.76, ease: EASE_CINEMA }}
          style={{ display: 'inline-block' }}
        >
          {children ?? text}
        </motion.span>
        <motion.span
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={isInView ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
          transition={{ duration: 0.65, delay: 0.3, ease: EASE_CINEMA }}
          style={{
            display: 'block',
            height: 3,
            width: '48%',
            marginTop: 8,
            borderRadius: 999,
            background: 'linear-gradient(90deg, var(--aura-accent), var(--aura-butter))',
            transformOrigin: 'left center',
          }}
        />
      </h2>
    );
  }

  // 7. Sticky Peel: tactile note pop + warm butter highlighter sweep
  if (variant === 'sticky-peel') {
    const words = content.split(' ');
    const lastIdx = words.length - 1;
    return (
      <h2 ref={headingRef} className={className} style={style}>
        <span style={{ display: 'inline-flex', flexWrap: 'wrap', columnGap: '0.26em' }}>
          {words.map((word, i) => {
            const isLast = i === lastIdx;
            return (
              <motion.span
                key={`${word}-${i}`}
                initial={{ opacity: 0, y: 22, rotate: i % 2 === 0 ? -4 : 3, scale: 0.9 }}
                animate={
                  isInView
                    ? { opacity: 1, y: 0, rotate: 0, scale: 1 }
                    : { opacity: 0, y: 22, rotate: i % 2 === 0 ? -4 : 3, scale: 0.9 }
                }
                transition={{ type: 'spring', stiffness: 220, damping: 18, delay: i * 0.1 }}
                style={{ position: 'relative', display: 'inline-block' }}
              >
                {isLast && (
                  <motion.span
                    aria-hidden="true"
                    initial={{ scaleX: 0 }}
                    animate={isInView ? { scaleX: 1 } : { scaleX: 0 }}
                    transition={{ duration: 0.55, delay: 0.34, ease: EASE_CINEMA }}
                    style={{
                      position: 'absolute',
                      left: '-4%',
                      right: '-4%',
                      bottom: '0.06em',
                      height: '0.28em',
                      borderRadius: 6,
                      background: 'color-mix(in srgb, var(--aura-butter) 48%, transparent)',
                      transformOrigin: 'left center',
                      zIndex: 0,
                    }}
                  />
                )}
                <span style={{ position: 'relative', zIndex: 1 }}>{word}</span>
              </motion.span>
            );
          })}
        </span>
      </h2>
    );
  }

  // 8. Editorial Ink (Footer): masked serif rise + italic accent bloom driven by outer headingRef
  return (
    <h2 ref={headingRef} className={className} style={style}>
      <span
        style={{
          display: 'inline-block',
          overflow: 'hidden',
          verticalAlign: 'bottom',
          paddingBottom: '0.12em',
          marginBottom: '-0.12em',
        }}
      >
        <motion.span
          initial={{ y: '108%', opacity: 0 }}
          animate={isInView ? { y: '0%', opacity: 1 } : { y: '108%', opacity: 0 }}
          transition={{ duration: 0.72, ease: EASE_CINEMA }}
          style={{ display: 'inline-block' }}
        >
          {children ?? text}
          {accentText && (
            <>
              {' '}
              <motion.span
                initial={{ opacity: 0, x: -14 }}
                animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -14 }}
                transition={{ duration: 0.65, delay: 0.24, ease: EASE_CINEMA }}
                style={{ display: 'inline-block', fontStyle: 'italic', color: accentColor }}
              >
                {accentText}
              </motion.span>
            </>
          )}
        </motion.span>
      </span>
    </h2>
  );
}
