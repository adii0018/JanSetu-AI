import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AURA_SPRING } from '../../motion';

export type CardTint = 'oat' | 'mist' | 'blush' | 'sage' | 'butter' | 'sky' | 'lilac';

const TINT_MAP: Record<CardTint, string> = {
  oat: 'var(--aura-oat)',
  mist: 'var(--aura-mist)',
  blush: 'var(--aura-blush)',
  sage: 'var(--aura-sage)',
  butter: 'var(--aura-tint-butter)',
  sky: 'var(--aura-sky)',
  lilac: 'var(--aura-lilac)',
};

/**
 * 1. CreamyClassCard — Reference anatomy:
 * Tinted paper, white 16px icon tile + mono pill tag on one row,
 * 26px gap, title, 14px gap, description, 30px gap, hairline divider, 22px gap, bottom stat row.
 * Hover/focus lifts 5px and fades in the 1.5px dashed clay stitch border inset 9px.
 */
export function CreamyClassCard({
  tint = 'oat',
  icon,
  tag,
  title,
  description,
  statValue,
  statLabel,
  asymmetric = false,
}: {
  tint?: CardTint;
  icon: React.ReactNode;
  tag: string;
  title: string;
  description: string;
  statValue: string;
  statLabel: string;
  asymmetric?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const radius = asymmetric ? 'var(--radius-asymmetric)' : 'var(--radius-card)';

  return (
    <article
      tabIndex={0}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      style={{
        position: 'relative',
        background: TINT_MAP[tint],
        borderRadius: radius,
        padding: 'clamp(22px, 2.4vw, 32px)',
        border: '1px solid var(--aura-line)',
        boxShadow: hovered ? 'var(--shadow-aura-lift)' : 'var(--shadow-aura)',
        translate: hovered ? '0 -5px' : '0 0',
        transition: 'translate 320ms var(--ease-expo-out), box-shadow 320ms var(--ease-expo-out)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
      }}
    >
      {/* Inset 9px dashed clay stitch border on hover/focus-within */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 9,
          borderRadius: asymmetric ? '47px 9px 47px 9px' : '19px',
          border: '1.5px dashed var(--aura-accent-soft)',
          opacity: hovered ? 1 : 0,
          transition: 'opacity 260ms ease',
          pointerEvents: 'none',
        }}
      />

      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 'var(--radius-tile)',
              background: 'var(--aura-tile)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              rotate: hovered ? '-8deg' : '0deg',
              transition: 'rotate 260ms var(--ease-expo-out)',
              color: 'var(--aura-accent)',
            }}
          >
            {icon}
          </div>
          <span
            className="aura-mono"
            style={{
              background: 'var(--aura-tile)',
              padding: '5px 12px',
              borderRadius: 'var(--radius-pill)',
              border: '1px solid var(--aura-line)',
              color: 'var(--aura-ink)',
            }}
          >
            {tag}
          </span>
        </div>

        <h3 className="aura-card-title" style={{ marginTop: 26 }}>
          {title}
        </h3>
        <p className="aura-body" style={{ marginTop: 14, fontSize: '0.98rem' }}>
          {description}
        </p>
      </div>

      <div style={{ position: 'relative', zIndex: 1, marginTop: 30 }}>
        <div style={{ height: 1, background: 'var(--aura-line)', marginBottom: 22 }} />
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
          <span className="aura-stat-num">{statValue}</span>
          <span className="aura-mono" style={{ color: 'var(--aura-muted)' }}>
            {statLabel}
          </span>
        </div>
      </div>
    </article>
  );
}

/**
 * 2. StickyNoteBoard — Folded-corner sticky note with Caveat handwriting.
 */
export function StickyNoteBoard({
  note,
  author,
  rotate = -2,
}: {
  note: string;
  author: string;
  rotate?: number;
}) {
  return (
    <div
      style={{
        position: 'relative',
        background: 'var(--aura-tint-butter)',
        borderRadius: 'var(--radius-sticky)',
        padding: '24px 24px 28px',
        boxShadow: 'var(--shadow-aura)',
        rotate: `${rotate}deg`,
        borderTop: '4px solid var(--aura-butter)',
      }}
    >
      <div className="aura-hand" style={{ fontSize: '1.55rem', color: 'var(--aura-ink)' }}>
        “{note}”
      </div>
      <div className="aura-mono" style={{ marginTop: 14, color: 'var(--aura-muted)' }}>
        — {author}
      </div>
    </div>
  );
}

/**
 * 3. PolaroidFan — Three polaroids that fan open on hover or focus.
 */
export function PolaroidFan({
  items,
}: {
  items: Array<{ src: string; caption: string }>;
}) {
  const [fanned, setFanned] = useState(false);

  return (
    <div
      tabIndex={0}
      aria-label="Field snapshot stack. Hover or focus to fan open."
      onMouseEnter={() => setFanned(true)}
      onMouseLeave={() => setFanned(false)}
      onFocus={() => setFanned(true)}
      onBlur={() => setFanned(false)}
      style={{
        position: 'relative',
        height: 250,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
      }}
    >
      {items.slice(0, 3).map((item, idx) => {
        const baseRot = (idx - 1) * 5;
        const openRot = (idx - 1) * 14;
        const openX = (idx - 1) * 54;
        return (
          <div
            key={item.caption}
            style={{
              position: 'absolute',
              width: 175,
              background: '#FFFFFF',
              padding: '8px 8px 22px',
              borderRadius: 'var(--radius-polaroid)',
              boxShadow: 'var(--shadow-polaroid)',
              rotate: `${fanned ? openRot : baseRot}deg`,
              translate: `${fanned ? openX : (idx - 1) * 8}px ${fanned && idx === 1 ? -10 : 0}px`,
              transition: 'rotate 360ms var(--ease-expo-out), translate 360ms var(--ease-expo-out)',
              zIndex: idx === 1 ? 3 : idx === 2 ? 2 : 1,
            }}
          >
            <img
              src={item.src}
              alt={item.caption}
              style={{ width: '100%', height: 115, objectFit: 'cover', borderRadius: 2 }}
            />
            <div className="aura-hand" style={{ color: '#1F2D26', marginTop: 6, fontSize: '1.25rem' }}>
              {item.caption}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * 4. TicketStubCard — Perforated civic dispatch ticket.
 */
export function TicketStubCard({
  docketId,
  ward,
  summary,
  status,
}: {
  docketId: string;
  ward: string;
  summary: string;
  status: string;
}) {
  return (
    <div
      style={{
        background: 'var(--aura-blush)',
        border: '1px solid var(--aura-line)',
        borderRadius: 18,
        padding: '20px 22px',
        boxShadow: 'var(--shadow-aura)',
        position: 'relative',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="aura-mono" style={{ color: 'var(--aura-accent)' }}>
          {docketId}
        </span>
        <span className="aura-mono" style={{ color: 'var(--aura-muted)' }}>
          {ward}
        </span>
      </div>
      <div style={{ fontWeight: 500, fontSize: '1.1rem', marginTop: 10, color: 'var(--aura-ink)' }}>
        {summary}
      </div>
      <div
        style={{
          borderTop: '1.5px dashed var(--aura-line-strong)',
          marginTop: 16,
          paddingTop: 12,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span className="aura-mono">Status</span>
        <span
          className="aura-mono"
          style={{
            background: 'var(--aura-tile)',
            padding: '3px 10px',
            borderRadius: 'var(--radius-pill)',
            color: 'var(--aura-ink)',
          }}
        >
          {status}
        </span>
      </div>
    </div>
  );
}

/**
 * 5. SwatchPaletteCard — Paper-batch colour token inspector.
 */
export function SwatchPaletteCard({
  name,
  hex,
  oklch,
}: {
  name: string;
  hex: string;
  oklch: string;
}) {
  return (
    <div
      style={{
        background: 'var(--aura-tile)',
        border: '1px solid var(--aura-line)',
        borderRadius: 20,
        padding: 12,
        boxShadow: 'var(--shadow-aura)',
      }}
    >
      <div
        style={{
          height: 82,
          borderRadius: 14,
          background: hex,
          border: '1px solid var(--aura-line)',
        }}
      />
      <div style={{ padding: '12px 6px 4px' }}>
        <div style={{ fontWeight: 500, color: 'var(--aura-ink)' }}>{name}</div>
        <div className="aura-mono" style={{ color: 'var(--aura-muted)', marginTop: 2 }}>
          {hex} · {oklch}
        </div>
      </div>
    </div>
  );
}

/**
 * 6. StampCard — Click or press Enter to stamp an official civic seal.
 */
export function StampCard({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  const [stamped, setStamped] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setStamped((s) => !s)}
      style={{
        width: '100%',
        textAlign: 'left',
        background: 'var(--aura-sage)',
        borderRadius: 'var(--radius-card)',
        padding: 26,
        border: '1px solid var(--aura-line)',
        boxShadow: 'var(--shadow-aura)',
        cursor: 'pointer',
        position: 'relative',
      }}
    >
      <div className="aura-mono" style={{ color: 'var(--aura-muted)' }}>
        Click to stamp
      </div>
      <div className="aura-card-title" style={{ marginTop: 8, fontSize: '1.5rem' }}>
        {title}
      </div>
      <p className="aura-body" style={{ marginTop: 8, fontSize: '0.94rem' }}>
        {subtitle}
      </p>
      {stamped && (
        <motion.div
          initial={{ scale: 1.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={AURA_SPRING.snappy}
          style={{
            position: 'absolute',
            top: 20,
            right: 20,
            border: '2px solid var(--aura-accent)',
            color: 'var(--aura-accent)',
            padding: '4px 10px',
            borderRadius: 6,
            fontFamily: 'var(--font-mono)',
            fontSize: '0.75rem',
            rotate: '-8deg',
          }}
        >
          APPROVED
        </motion.div>
      )}
    </button>
  );
}

/**
 * 7. TornPaperRevealCard — Reveals underlying audit score on toggle.
 */
export function TornPaperRevealCard({
  title,
  formula,
  score,
}: {
  title: string;
  formula: string;
  score: string;
}) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div
      style={{
        background: 'var(--aura-mist)',
        borderRadius: 'var(--radius-card)',
        padding: 26,
        border: '1px solid var(--aura-line)',
        boxShadow: 'var(--shadow-aura)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="aura-mono">Audit breakdown</span>
        <button
          type="button"
          onClick={() => setRevealed((r) => !r)}
          className="aura-mono"
          style={{
            background: 'var(--aura-tile)',
            border: '1px solid var(--aura-line)',
            borderRadius: 'var(--radius-pill)',
            padding: '4px 12px',
            cursor: 'pointer',
            color: 'var(--aura-ink)',
          }}
        >
          {revealed ? 'Hide math' : 'Reveal math'}
        </button>
      </div>
      <div style={{ fontWeight: 500, fontSize: '1.25rem', marginTop: 12, color: 'var(--aura-ink)' }}>
        {title}
      </div>
      <AnimatePresence>
        {revealed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            style={{ overflow: 'hidden', marginTop: 14, borderTop: '1px dashed var(--aura-line-strong)', paddingTop: 12 }}
          >
            <div className="aura-mono" style={{ color: 'var(--aura-muted)' }}>{formula}</div>
            <div className="aura-stat-num" style={{ marginTop: 6, color: 'var(--aura-accent)' }}>{score}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * 8. LabelTagCard — Kraft tag with punched eyelet.
 */
export function LabelTagCard({ code, label }: { code: string; label: string }) {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 12,
        background: 'var(--aura-oat)',
        border: '1px solid var(--aura-line)',
        borderRadius: '14px 999px 999px 14px',
        padding: '10px 18px 10px 14px',
        boxShadow: 'var(--shadow-aura)',
      }}
    >
      <span
        aria-hidden="true"
        style={{
          width: 12,
          height: 12,
          borderRadius: '50%',
          background: 'var(--aura-paper)',
          border: '1.5px solid var(--aura-line-strong)',
        }}
      />
      <span className="aura-mono" style={{ color: 'var(--aura-accent)' }}>{code}</span>
      <span style={{ fontSize: '0.92rem', fontWeight: 500, color: 'var(--aura-ink)' }}>{label}</span>
    </div>
  );
}

/**
 * 9. ExpandableCraftCard — Shared-layout expandable detail card.
 */
export function ExpandableCraftCard({
  title,
  summary,
  detail,
}: {
  title: string;
  summary: string;
  detail: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      layout
      transition={AURA_SPRING.soft}
      style={{
        background: 'var(--aura-tile)',
        border: '1px solid var(--aura-line)',
        borderRadius: 'var(--radius-card)',
        padding: 24,
        boxShadow: 'var(--shadow-aura)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div>
          <div style={{ fontWeight: 500, fontSize: '1.15rem', color: 'var(--aura-ink)' }}>{title}</div>
          <div className="aura-body" style={{ fontSize: '0.92rem', marginTop: 4 }}>{summary}</div>
        </div>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="aura-mono"
          style={{
            padding: '8px 14px',
            borderRadius: 'var(--radius-pill)',
            border: '1px solid var(--aura-line)',
            background: 'var(--aura-oat)',
            color: 'var(--aura-ink)',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          {open ? 'Close' : 'Inspect'}
        </button>
      </div>
      {open && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="aura-body"
          style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--aura-line)', fontSize: '0.94rem' }}
        >
          {detail}
        </motion.p>
      )}
    </motion.div>
  );
}
