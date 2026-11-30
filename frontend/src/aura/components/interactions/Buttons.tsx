import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, ArrowUp, Loader2 } from 'lucide-react';
import { useAura } from '../../AuraContext';
import { AURA_SPRING } from '../../motion';

/**
 * MagneticButton — Tactile pill button that pulls gently toward cursor (`translate`)
 * and wipe-fills from below on hover.
 */
export function MagneticButton({
  children,
  onClick,
  variant = 'primary',
  className = '',
  style,
  type = 'button',
  disabled = false,
  ariaLabel,
}: {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  variant?: 'primary' | 'clay' | 'butter' | 'ghost';
  className?: string;
  style?: React.CSSProperties;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  ariaLabel?: string;
}) {
  const { reducedMotion } = useAura();
  const ref = useRef<HTMLButtonElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (reducedMotion || disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
    setOffset({ x: dx, y: dy });
  };

  const reset = () => {
    setOffset({ x: 0, y: 0 });
    setHovered(false);
  };

  const palette = {
    primary: {
      bg: 'var(--aura-ink)',
      fg: 'var(--aura-paper)',
      fill: 'var(--aura-accent)',
      fillFg: '#FFFFFF',
      border: '1px solid transparent',
    },
    clay: {
      bg: 'var(--aura-accent)',
      fg: '#FFFFFF',
      fill: 'var(--aura-ink)',
      fillFg: 'var(--aura-paper)',
      border: '1px solid transparent',
    },
    butter: {
      bg: 'var(--aura-butter)',
      fg: '#1F2D26',
      fill: '#FDFBF6',
      fillFg: '#1F2D26',
      border: '1px solid transparent',
    },
    ghost: {
      bg: 'var(--aura-tile)',
      fg: 'var(--aura-ink)',
      fill: 'var(--aura-oat)',
      fillFg: 'var(--aura-ink)',
      border: '1px solid var(--aura-line-strong)',
    },
  }[variant];

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={reset}
      className={className}
      style={{
        position: 'relative',
        overflow: 'hidden',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        padding: '13px 24px',
        minHeight: 44,
        borderRadius: 'var(--radius-pill)',
        background: palette.bg,
        color: hovered && !disabled ? palette.fillFg : palette.fg,
        border: palette.border,
        fontFamily: 'var(--font-body)',
        fontWeight: 500,
        fontSize: '0.95rem',
        cursor: disabled ? 'not-allowed' : 'pointer',
        translate: `${offset.x}px ${offset.y}px`,
        transition: 'translate 220ms var(--ease-expo-out), color 260ms ease',
        ...style,
      }}
    >
      {/* Wipe-fill from below */}
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: palette.fill,
          borderRadius: 'inherit',
          translate: hovered && !disabled ? '0 0%' : '0 105%',
          transition: 'translate 340ms var(--ease-expo-out)',
          zIndex: 0,
        }}
      />
      <span style={{ position: 'relative', zIndex: 1, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        {children}
      </span>
    </button>
  );
}

/**
 * MorphingButton — Real async state transitions (idle -> loading -> done).
 */
export function MorphingButton({
  idleLabel,
  loadingLabel = 'Dispatching…',
  doneLabel = 'Recorded',
  onAction,
}: {
  idleLabel: string;
  loadingLabel?: string;
  doneLabel?: string;
  onAction: () => Promise<void> | void;
}) {
  const [phase, setPhase] = useState<'idle' | 'loading' | 'done'>('idle');

  const handleClick = async () => {
    if (phase !== 'idle') return;
    setPhase('loading');
    try {
      await onAction();
      setPhase('done');
      setTimeout(() => setPhase('idle'), 1800);
    } catch {
      setPhase('idle');
    }
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      layout
      transition={AURA_SPRING.snappy}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        minHeight: 44,
        padding: '10px 22px',
        borderRadius: 'var(--radius-pill)',
        background: phase === 'done' ? 'var(--aura-ink)' : 'var(--aura-accent)',
        color: '#FFFFFF',
        border: 'none',
        fontFamily: 'var(--font-body)',
        fontWeight: 500,
        fontSize: '0.9rem',
        cursor: phase === 'idle' ? 'pointer' : 'default',
      }}
    >
      {phase === 'loading' && <Loader2 size={16} className="animate-spin" />}
      {phase === 'done' && <Check size={16} />}
      <span>{phase === 'idle' ? idleLabel : phase === 'loading' ? loadingLabel : doneLabel}</span>
    </motion.button>
  );
}

/**
 * StampPress — Tactile rubber stamp button that leaves an inked stamp mark.
 */
export function StampPress({
  label = 'Verify Ward Docket',
  stampedLabel = 'VERIFIED • WARD LEDGER',
  onStamp,
}: {
  label?: string;
  stampedLabel?: string;
  onStamp?: () => void;
}) {
  const [stamped, setStamped] = useState(false);

  const handlePress = () => {
    setStamped((s) => !s);
    onStamp?.();
  };

  return (
    <motion.button
      type="button"
      onClick={handlePress}
      whileTap={{ scale: 0.94, y: 2 }}
      transition={AURA_SPRING.snappy}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        minHeight: 44,
        padding: '10px 20px',
        borderRadius: 10,
        border: stamped ? '2px solid var(--aura-accent)' : '1.5px dashed var(--aura-line-strong)',
        background: stamped ? 'var(--aura-accent-pale)' : 'var(--aura-tile)',
        color: stamped ? 'var(--aura-accent)' : 'var(--aura-ink)',
        fontFamily: 'var(--font-mono)',
        fontSize: '0.82rem',
        fontWeight: 500,
        cursor: 'pointer',
        rotate: stamped ? '-1.5deg' : '0deg',
        transition: 'rotate 220ms var(--ease-expo-out), background 200ms ease',
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: 10,
          height: 10,
          borderRadius: '50%',
          background: stamped ? 'var(--aura-accent)' : 'var(--aura-muted)',
        }}
      />
      <span>{stamped ? stampedLabel : label}</span>
    </motion.button>
  );
}

/**
 * CopyInteraction — Copies text cleanly with tactile visual feedback.
 */
export function CopyInteraction({
  value,
  label = 'Copy',
}: {
  value: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${value}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        minHeight: 36,
        padding: '6px 12px',
        borderRadius: 'var(--radius-pill)',
        border: '1px solid var(--aura-line)',
        background: 'var(--aura-tile)',
        color: copied ? 'var(--aura-accent)' : 'var(--aura-ink)',
        fontFamily: 'var(--font-mono)',
        fontSize: '0.78rem',
        cursor: 'pointer',
      }}
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
      <span>{copied ? 'Copied' : label}</span>
    </button>
  );
}

/**
 * BackToTop — Circular scroll-progress ring button.
 */
export function BackToTop() {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setProgress(pct);
      setVisible(scrollTop > 420);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  const r = 18;
  const circ = 2 * Math.PI * r;

  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      style={{
        position: 'fixed',
        bottom: 24,
        left: 24,
        width: 46,
        height: 46,
        borderRadius: '50%',
        background: 'var(--aura-tile)',
        border: '1px solid var(--aura-line)',
        boxShadow: 'var(--shadow-aura)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        zIndex: 85,
        color: 'var(--aura-ink)',
      }}
    >
      <svg
        width="46"
        height="46"
        viewBox="0 0 46 46"
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, rotate: '-90deg' }}
      >
        <circle
          cx="23"
          cy="23"
          r={r}
          fill="none"
          stroke="var(--aura-accent)"
          strokeWidth="2"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - progress)}
          strokeLinecap="round"
        />
      </svg>
      <ArrowUp size={16} />
    </button>
  );
}
