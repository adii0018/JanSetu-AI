import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';
import { useAura } from '../../AuraContext';
import { AURA_EASE } from '../../motion';
import { CopyInteraction } from '../interactions/Buttons';

export interface MarqueeItem {
  tag: string;
  text: string;
}

export interface TicketStreamItem {
  id: string;
  group: 'ai' | 'ward';
  tag: string;
  metric: string;
  text: string;
  tint: 'oat' | 'mist' | 'blush' | 'sage' | 'butter';
  rotate: number;
}

const TICKET_TINT_BG: Record<TicketStreamItem['tint'], string> = {
  oat: 'var(--aura-oat)',
  mist: 'var(--aura-mist)',
  blush: 'var(--aura-blush)',
  sage: 'var(--aura-sage)',
  butter: 'var(--aura-tint-butter)',
};

/**
 * ClotheslineDispatch — Option 4: Curved terracotta red thread with gently swaying
 * hanging paper dispatch tags pinned by mini clips.
 */
export function ClotheslineDispatch({ items }: { items: TicketStreamItem[] }) {
  const { reducedMotion } = useAura();
  const [paused, setPaused] = useState(false);
  const [pinned, setPinned] = useState<TicketStreamItem | null>(null);

  const looped = [...items, ...items, ...items];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div
        className="aura-container"
        style={{
          width: '100%',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: 12,
        }}
      >
        <div>
          <span className="aura-mono" style={{ color: 'var(--aura-accent)', display: 'block', marginBottom: 8 }}>
            Pinned on the thread
          </span>
          <h2 className="aura-heading" style={{ maxWidth: '18ch' }}>
            Ward dispatches on the line
          </h2>
        </div>
        <span className="aura-hand" style={{ color: 'var(--aura-muted)', fontSize: '1.35rem' }}>
          Hover to steady · click any tag to inspect
        </span>
      </div>

      {/* Curved Hand-Twisted Red-Thread Clothesline + Handicraft Clothespins */}
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        style={{
          position: 'relative',
          overflow: 'hidden',
          paddingTop: 28,
          paddingBottom: 30,
        }}
      >
        {/* Hand-Twisted Double-Ply Terracotta Cotton Cord + Brass Anchor Eyelets */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 52"
          preserveAspectRatio="none"
          style={{
            position: 'absolute',
            top: 12,
            left: 0,
            width: '100%',
            height: 52,
            pointerEvents: 'none',
            zIndex: 1,
          }}
        >
          {/* Soft drop shadow of the cord */}
          <path
            d="M14,22 Q360,34 720,22 T1426,22"
            fill="none"
            stroke="rgba(70, 50, 30, 0.16)"
            strokeWidth="4.5"
            strokeLinecap="round"
            transform="translate(0, 3)"
          />
          {/* Primary terracotta cotton cord */}
          <path
            d="M14,22 Q360,34 720,22 T1426,22"
            fill="none"
            stroke="var(--aura-accent)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Hand-twisted ply texture along the cord */}
          <path
            d="M14,22 Q360,34 720,22 T1426,22"
            fill="none"
            stroke="#FDFBF6"
            strokeOpacity="0.48"
            strokeWidth="1.6"
            strokeDasharray="4 6"
            strokeLinecap="round"
          />
          {/* Left & Right Brass Wall Eyelets */}
          <circle cx="14" cy="22" r="5.5" fill="var(--aura-butter)" stroke="var(--aura-ink)" strokeWidth="1.5" />
          <circle cx="1426" cy="22" r="5.5" fill="var(--aura-butter)" stroke="var(--aura-ink)" strokeWidth="1.5" />
        </svg>

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            alignItems: 'flex-start',
            gap: 28,
            width: 'max-content',
            paddingTop: 14,
            paddingLeft: 28,
            animation: reducedMotion ? 'none' : 'auraGarlandGlide 48s linear infinite',
            animationPlayState: paused ? 'paused' : 'running',
          }}
        >
          {looped.map((item, idx) => {
            const isPinned = pinned?.id === item.id;
            return (
              <div
                key={`${item.id}-${idx}`}
                style={{
                  transformOrigin: 'top center',
                  animation: reducedMotion
                    ? 'none'
                    : `auraSway ${4.2 + (idx % 3) * 0.7}s ease-in-out infinite`,
                }}
              >
                <button
                  type="button"
                  onClick={() => setPinned(isPinned ? null : item)}
                  style={{
                    position: 'relative',
                    width: 268,
                    textAlign: 'left',
                    background: TICKET_TINT_BG[item.tint],
                    border: isPinned ? '1.5px solid var(--aura-accent)' : '1px solid var(--aura-line)',
                    borderRadius: 18,
                    padding: '26px 18px 18px',
                    boxShadow: 'var(--shadow-aura)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  {/* Handicraft Wooden Clothespin SVG with Brass Coil Spring */}
                  <svg
                    aria-hidden="true"
                    width="24"
                    height="38"
                    viewBox="0 0 24 38"
                    fill="none"
                    style={{
                      position: 'absolute',
                      top: -20,
                      left: '50%',
                      translate: '-50% 0',
                      filter: 'drop-shadow(0 3px 5px rgba(70, 50, 30, 0.25))',
                      pointerEvents: 'none',
                    }}
                  >
                    {/* Wooden pin body */}
                    <path
                      d="M6 3C6 1.8 7 1 8.5 1H15.5C17 1 18 1.8 18 3L19 33C19 34.5 17.8 35.5 16.5 35.5H14L12 29L10 35.5H7.5C6.2 35.5 5 34.5 5 33L6 3Z"
                      fill="#E8C68E"
                      stroke="#7C582B"
                      strokeWidth="1.2"
                    />
                    {/* Wood grain & bevel shading */}
                    <line x1="9" y1="4" x2="8.5" y2="27" stroke="#C99E5C" strokeWidth="1" strokeLinecap="round" />
                    <line x1="15" y1="4" x2="15.5" y2="27" stroke="#C99E5C" strokeWidth="1" strokeLinecap="round" />
                    {/* Coiled brass wire spring */}
                    <rect x="4" y="15" width="16" height="4.5" rx="2" fill="#B4833E" stroke="#5E411C" strokeWidth="1" />
                    <line x1="8" y1="15" x2="8" y2="19.5" stroke="#F0C766" strokeWidth="1.1" />
                    <line x1="12" y1="15" x2="12" y2="19.5" stroke="#F0C766" strokeWidth="1.1" />
                    <line x1="16" y1="15" x2="16" y2="19.5" stroke="#F0C766" strokeWidth="1.1" />
                  </svg>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span className="aura-mono" style={{ color: 'var(--aura-accent)', fontSize: '0.72rem' }}>
                      {item.tag}
                    </span>
                    <span className="aura-stat-num" style={{ fontSize: '1.25rem' }}>
                      {item.metric}
                    </span>
                  </div>

                  <p style={{ fontSize: '0.88rem', lineHeight: 1.45, color: 'var(--aura-ink)' }}>
                    {item.text}
                  </p>
                </button>
              </div>
            );
          })}
        </div>

        <style>{`
          @keyframes auraGarlandGlide {
            0% { transform: translateX(0); }
            100% { transform: translateX(-33.333%); }
          }
          @keyframes auraSway {
            0%, 100% { rotate: -1.8deg; }
            50% { rotate: 1.8deg; }
          }
        `}</style>
      </div>

      {pinned && (
        <div className="aura-container">
          <div
            style={{
              background: 'var(--aura-tile)',
              border: '1.5px dashed var(--aura-accent)',
              borderRadius: 18,
              padding: '14px 20px',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              boxShadow: 'var(--shadow-aura)',
            }}
          >
            <div className="aura-mono" style={{ color: 'var(--aura-ink)' }}>
              <strong style={{ color: 'var(--aura-accent)' }}>{pinned.tag}</strong> · {pinned.text} ({pinned.metric})
            </div>
            <button
              type="button"
              onClick={() => setPinned(null)}
              className="aura-mono"
              style={{
                padding: '5px 12px',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--aura-line)',
                background: 'var(--aura-oat)',
                cursor: 'pointer',
              }}
            >
              Unpin
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * PunchedTapeLedger — Option 3: Vintage punched telegraph / paper-tape ledger
 * with sprocket holes along top & bottom edges, AI/Ward filter pills, and Play/Pause control.
 */
export function PunchedTapeLedger({ items }: { items: TicketStreamItem[] }) {
  const { reducedMotion } = useAura();
  const [filter, setFilter] = useState<'all' | 'ai' | 'ward'>('all');
  const [manualPaused, setManualPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [selected, setSelected] = useState<TicketStreamItem | null>(null);

  const visibleItems = items.filter((i) => (filter === 'all' ? true : i.group === filter));
  const looped = [...visibleItems, ...visibleItems, ...visibleItems];
  const isPaused = manualPaused || hoverPaused;

  const sprocketStripStyle: React.CSSProperties = {
    height: 14,
    width: '100%',
    backgroundImage:
      'radial-gradient(circle, var(--aura-paper) 3.5px, transparent 4px)',
    backgroundSize: '22px 14px',
    backgroundPosition: 'center',
    opacity: 0.95,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Header + Filter & Play/Pause */}
      <div
        className="aura-container"
        style={{
          width: '100%',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div>
          <span className="aura-mono" style={{ color: 'var(--aura-accent)', display: 'block', marginBottom: 8 }}>
            Telegraph paper tape
          </span>
          <h2 className="aura-heading" style={{ maxWidth: '18ch' }}>
            Live municipal teletype
          </h2>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              display: 'inline-flex',
              background: 'var(--aura-oat)',
              border: '1px solid var(--aura-line)',
              borderRadius: 'var(--radius-pill)',
              padding: 4,
              gap: 4,
            }}
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'ai', label: 'AI engine' },
                { id: 'ward', label: 'Ward resolutions' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className="aura-mono"
                style={{
                  padding: '6px 13px',
                  borderRadius: 'var(--radius-pill)',
                  border: 'none',
                  background: filter === tab.id ? 'var(--aura-ink)' : 'transparent',
                  color: filter === tab.id ? 'var(--aura-paper)' : 'var(--aura-muted)',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setManualPaused((p) => !p)}
            className="aura-mono"
            style={{
              padding: '7px 14px',
              borderRadius: 'var(--radius-pill)',
              border: '1px solid var(--aura-line-strong)',
              background: 'var(--aura-tile)',
              color: 'var(--aura-ink)',
              fontSize: '0.75rem',
              cursor: 'pointer',
            }}
          >
            {manualPaused ? 'Resume tape' : 'Pause tape'}
          </button>
        </div>
      </div>

      {/* Physical Punched Paper Tape */}
      <div
        onMouseEnter={() => setHoverPaused(true)}
        onMouseLeave={() => setHoverPaused(false)}
        style={{
          background: 'var(--aura-oat)',
          borderTop: '1px solid var(--aura-line-strong)',
          borderBottom: '1px solid var(--aura-line-strong)',
          boxShadow: 'var(--shadow-aura)',
          overflow: 'hidden',
        }}
      >
        {/* Top sprocket holes */}
        <div aria-hidden="true" style={sprocketStripStyle} />

        {/* Scrolling teletype cells */}
        <div
          style={{
            display: 'flex',
            alignItems: 'stretch',
            width: 'max-content',
            borderTop: '1px dashed var(--aura-line)',
            borderBottom: '1px dashed var(--aura-line)',
            animation: reducedMotion ? 'none' : 'auraTapeFeed 44s linear infinite',
            animationPlayState: isPaused ? 'paused' : 'running',
          }}
        >
          {looped.map((item, idx) => {
            const active = selected?.id === item.id;
            return (
              <button
                key={`${item.id}-${idx}`}
                type="button"
                onClick={() => setSelected(active ? null : item)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 8,
                  minWidth: 320,
                  maxWidth: 340,
                  padding: '16px 22px',
                  background: active ? 'var(--aura-tile)' : 'transparent',
                  border: 'none',
                  borderRight: '1.5px dashed var(--aura-line-strong)',
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'background 180ms ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <span className="aura-mono" style={{ color: 'var(--aura-accent)', fontSize: '0.74rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span aria-hidden="true" style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--aura-accent)' }} />
                    {item.tag}
                  </span>
                  <span className="aura-mono" style={{ color: 'var(--aura-ink)', fontWeight: 500, fontSize: '0.8rem' }}>
                    [{item.metric}]
                  </span>
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', lineHeight: 1.45, color: 'var(--aura-ink)' }}>
                  {item.text}
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom sprocket holes */}
        <div aria-hidden="true" style={sprocketStripStyle} />

        <style>{`
          @keyframes auraTapeFeed {
            0% { transform: translateX(0); }
            100% { transform: translateX(-33.333%); }
          }
        `}</style>
      </div>

      {/* Selected Teletype Readout */}
      {selected && (
        <div className="aura-container">
          <div
            style={{
              background: 'var(--aura-tile)',
              border: '1px solid var(--aura-line-strong)',
              borderRadius: 16,
              padding: '14px 20px',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              boxShadow: 'var(--shadow-aura)',
            }}
          >
            <div className="aura-mono" style={{ color: 'var(--aura-ink)' }}>
              <strong style={{ color: 'var(--aura-accent)' }}>{selected.tag}</strong> · {selected.text} ({selected.metric})
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="aura-mono"
              style={{
                padding: '5px 12px',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--aura-line)',
                background: 'var(--aura-oat)',
                cursor: 'pointer',
              }}
            >
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * KineticSerifStream — Option 2: Awwwards Giant Kinetic Instrument Serif stream
 * with rotating terracotta clay stitch rosettes and a floating paper receipt preview on hover/focus.
 */
export function KineticSerifStream({ items }: { items: TicketStreamItem[] }) {
  const { reducedMotion } = useAura();
  const [hoveredItem, setHoveredItem] = useState<TicketStreamItem | null>(null);

  const aiItems = items.filter((i) => i.group === 'ai');
  const wardItems = items.filter((i) => i.group === 'ward');

  const renderRow = (rowItems: TicketStreamItem[], reverse: boolean) => {
    const looped = [...rowItems, ...rowItems, ...rowItems];
    return (
      <div
        style={{
          overflow: 'hidden',
          paddingBlock: 16,
          borderTop: '1px solid var(--aura-line)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 32,
            width: 'max-content',
            whiteSpace: 'nowrap',
            animation: reducedMotion
              ? 'none'
              : `${reverse ? 'auraKineticRev' : 'auraKineticFwd'} 42s linear infinite`,
            animationPlayState: hoveredItem ? 'paused' : 'running',
          }}
        >
          {looped.map((item, idx) => {
            const isItalic = idx % 2 === 1;
            const isActive = hoveredItem?.id === item.id;
            return (
              <React.Fragment key={`${item.id}-${idx}`}>
                <button
                  type="button"
                  onMouseEnter={() => setHoveredItem(item)}
                  onMouseLeave={() => setHoveredItem(null)}
                  onFocus={() => setHoveredItem(item)}
                  onBlur={() => setHoveredItem(null)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    padding: '4px 8px',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'baseline',
                    gap: 14,
                    fontFamily: 'var(--font-display)',
                    fontSize: 'clamp(2.2rem, 4.8vw, 4.1rem)',
                    lineHeight: 1,
                    letterSpacing: '-0.03em',
                    fontStyle: isItalic ? 'italic' : 'normal',
                    color: isActive ? 'var(--aura-accent)' : 'var(--aura-ink)',
                    transition: 'color 200ms ease, translate 220ms var(--ease-expo-out)',
                    translate: isActive ? '0 -3px' : '0 0',
                  }}
                >
                  <span>{item.tag}</span>
                  <span
                    className="aura-mono"
                    style={{
                      fontStyle: 'normal',
                      fontSize: '0.88rem',
                      padding: '4px 11px',
                      borderRadius: 'var(--radius-pill)',
                      background: isActive ? 'var(--aura-accent)' : 'var(--aura-oat)',
                      color: isActive ? '#FFFFFF' : 'var(--aura-ink)',
                      border: '1px solid var(--aura-line)',
                      verticalAlign: 'middle',
                    }}
                  >
                    {item.metric}
                  </span>
                </button>

                {/* Clay Stitch Rosette Separator */}
                <svg
                  aria-hidden="true"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  style={{
                    flexShrink: 0,
                    color: 'var(--aura-accent)',
                    animation: reducedMotion ? 'none' : 'auraRosetteSpin 14s linear infinite',
                  }}
                >
                  <path
                    d="M12 2V22M2 12H22M4.93 4.93L19.07 19.07M19.07 4.93L4.93 19.07"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div style={{ position: 'relative' }}>
      <div
        className="aura-container"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: 12,
          marginBottom: 18,
        }}
      >
        <span className="aura-mono" style={{ color: 'var(--aura-accent)' }}>
          Kinetic civic stream · Hover any ward or engine metric
        </span>
        <span className="aura-hand" style={{ color: 'var(--aura-muted)', fontSize: '1.35rem' }}>
          Paused on hover to inspect receipt
        </span>
      </div>

      <div style={{ borderBottom: '1px solid var(--aura-line)' }}>
        {renderRow(aiItems, false)}
        {renderRow(wardItems, true)}
      </div>

      {/* Floating Paper Receipt Preview */}
      <AnimatePresence>
        {hoveredItem && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.24, ease: AURA_EASE.expoOut }}
            className="aura-container"
            style={{ marginTop: 18 }}
          >
            <div
              style={{
                maxWidth: 680,
                marginInline: 'auto',
                background: TICKET_TINT_BG[hoveredItem.tint],
                border: '1px solid var(--aura-line-strong)',
                borderRadius: 22,
                padding: '18px 24px',
                boxShadow: 'var(--shadow-aura-lift)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 14,
              }}
            >
              <div>
                <div className="aura-mono" style={{ color: 'var(--aura-accent)', fontSize: '0.76rem' }}>
                  {hoveredItem.tag} · {hoveredItem.group === 'ai' ? 'AI PIPELINE' : 'WARD RESOLUTION'}
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 500, color: 'var(--aura-ink)', marginTop: 4 }}>
                  {hoveredItem.text}
                </div>
              </div>
              <span
                className="aura-stat-num"
                style={{
                  fontSize: '1.6rem',
                  background: 'var(--aura-tile)',
                  padding: '6px 14px',
                  borderRadius: 14,
                  border: '1px solid var(--aura-line)',
                }}
              >
                {hoveredItem.metric}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @keyframes auraKineticFwd {
          0% { transform: translateX(0); }
          100% { transform: translateX(-33.333%); }
        }
        @keyframes auraKineticRev {
          0% { transform: translateX(-33.333%); }
          100% { transform: translateX(0); }
        }
        @keyframes auraRosetteSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

/**
 * StitchedTicketStream — Art & Craft perforated paper ticket-stub stream.
 * Supports group filtering (All / AI Engine / Ward Resolutions), hover-to-pause,
 * and click-to-pin ticket inspection.
 */
export function StitchedTicketStream({ items }: { items: TicketStreamItem[] }) {
  const { reducedMotion } = useAura();
  const [filter, setFilter] = useState<'all' | 'ai' | 'ward'>('all');
  const [paused, setPaused] = useState(false);
  const [pinnedItem, setPinnedItem] = useState<TicketStreamItem | null>(null);

  const visibleItems = items.filter((item) => (filter === 'all' ? true : item.group === filter));
  const looped = [...visibleItems, ...visibleItems, ...visibleItems];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Header + Filter Controls */}
      <div
        className="aura-container"
        style={{
          width: '100%',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div>
          <span className="aura-mono" style={{ color: 'var(--aura-accent)', display: 'block', marginBottom: 8 }}>
            Live dispatch tickets
          </span>
          <h2 className="aura-heading" style={{ maxWidth: '18ch' }}>
            Pinned from wards &amp; AI
          </h2>
        </div>

        <div
          style={{
            display: 'inline-flex',
            background: 'var(--aura-oat)',
            border: '1px solid var(--aura-line)',
            borderRadius: 'var(--radius-pill)',
            padding: 4,
            gap: 4,
          }}
        >
          {(
            [
              { id: 'all', label: 'All dispatches' },
              { id: 'ai', label: 'AI engine' },
              { id: 'ward', label: 'Ward resolutions' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className="aura-mono"
              style={{
                padding: '7px 14px',
                borderRadius: 'var(--radius-pill)',
                border: 'none',
                background: filter === tab.id ? 'var(--aura-ink)' : 'transparent',
                color: filter === tab.id ? 'var(--aura-paper)' : 'var(--aura-muted)',
                fontSize: '0.76rem',
                cursor: 'pointer',
                transition: 'all 180ms ease',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Perforated Ticket Stream */}
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        style={{
          overflow: 'hidden',
          paddingBlock: 18,
          position: 'relative',
          borderTop: '1px dashed var(--aura-line-strong)',
          borderBottom: '1px dashed var(--aura-line-strong)',
          background: 'color-mix(in srgb, var(--aura-oat) 35%, transparent)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'stretch',
            gap: 22,
            width: 'max-content',
            animation: reducedMotion ? 'none' : 'auraTicketGlide 46s linear infinite',
            animationPlayState: paused ? 'paused' : 'running',
            paddingLeft: 18,
          }}
        >
          {looped.map((item, idx) => {
            const isPinned = pinnedItem?.id === item.id;
            return (
              <button
                key={`${item.id}-${idx}`}
                type="button"
                onClick={() => setPinnedItem(isPinned ? null : item)}
                style={{
                  position: 'relative',
                  width: 300,
                  flexShrink: 0,
                  textAlign: 'left',
                  background: TICKET_TINT_BG[item.tint],
                  border: isPinned ? '1.5px solid var(--aura-accent)' : '1px solid var(--aura-line)',
                  borderRadius: 18,
                  padding: '20px 20px 18px',
                  boxShadow: 'var(--shadow-aura)',
                  rotate: `${item.rotate}deg`,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 14,
                  transition: 'translate 240ms var(--ease-expo-out), box-shadow 240ms ease',
                }}
              >
                {/* Tiny Washi-Tape Strip at Top */}
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    top: -8,
                    left: '50%',
                    translate: '-50% 0',
                    width: 54,
                    height: 15,
                    background:
                      'repeating-linear-gradient(-45deg, rgba(201, 72, 44, 0.25), rgba(201, 72, 44, 0.25) 5px, rgba(253, 251, 246, 0.85) 5px, rgba(253, 251, 246, 0.85) 10px)',
                    borderLeft: '1px dashed rgba(31,45,38,0.16)',
                    borderRight: '1px dashed rgba(31,45,38,0.16)',
                  }}
                />

                {/* Top row: Tag + Metric */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span
                    className="aura-mono"
                    style={{
                      background: 'var(--aura-tile)',
                      border: '1px solid var(--aura-line)',
                      padding: '3px 10px',
                      borderRadius: 'var(--radius-pill)',
                      color: 'var(--aura-accent)',
                      fontSize: '0.72rem',
                    }}
                  >
                    {item.tag}
                  </span>
                  <span className="aura-stat-num" style={{ fontSize: '1.35rem' }}>
                    {item.metric}
                  </span>
                </div>

                {/* Body */}
                <p
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '0.92rem',
                    lineHeight: 1.45,
                    color: 'var(--aura-ink)',
                  }}
                >
                  {item.text}
                </p>

                {/* Perforated Tear Line Footer */}
                <div
                  style={{
                    borderTop: '1.5px dashed var(--aura-line-strong)',
                    paddingTop: 10,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span className="aura-mono" style={{ fontSize: '0.7rem', color: 'var(--aura-muted)' }}>
                    {item.group === 'ai' ? 'AI pipeline' : 'Field dispatch'}
                  </span>
                  <span
                    className="aura-mono"
                    style={{
                      fontSize: '0.7rem',
                      color: isPinned ? 'var(--aura-accent)' : 'var(--aura-ink)',
                    }}
                  >
                    {isPinned ? 'PINNED ★' : 'Tap to pin'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <style>{`
          @keyframes auraTicketGlide {
            0% { transform: translateX(0); }
            100% { transform: translateX(-33.333%); }
          }
        `}</style>
      </div>

      {/* Pinned Ticket Inspection Strip */}
      {pinnedItem && (
        <div className="aura-container">
          <div
            style={{
              background: 'var(--aura-tile)',
              border: '1.5px dashed var(--aura-accent)',
              borderRadius: 20,
              padding: '18px 22px',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              boxShadow: 'var(--shadow-aura)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <span
                className="aura-mono"
                style={{
                  background: 'var(--aura-accent-pale)',
                  color: 'var(--aura-accent)',
                  padding: '4px 12px',
                  borderRadius: 'var(--radius-pill)',
                }}
              >
                PINNED · {pinnedItem.tag}
              </span>
              <span style={{ fontWeight: 500, color: 'var(--aura-ink)' }}>{pinnedItem.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setPinnedItem(null)}
              className="aura-mono"
              style={{
                padding: '6px 12px',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--aura-line)',
                background: 'var(--aura-oat)',
                color: 'var(--aura-ink)',
                cursor: 'pointer',
              }}
            >
              Unpin
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * InfiniteMarquee — Modern editorial perforated ribbon (-1deg / +0.8deg),
 * supports `tone="paper" | "ink"` for high-contrast crisscrossing dispatch bands.
 */
export function InfiniteMarquee({
  items,
  tilt = -1,
  reverse = false,
  tone = 'paper',
}: {
  items: MarqueeItem[];
  tilt?: number;
  reverse?: boolean;
  tone?: 'paper' | 'ink';
}) {
  const { reducedMotion } = useAura();
  const [paused, setPaused] = useState(false);

  const doubled = [...items, ...items, ...items];
  const isInk = tone === 'ink';

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      style={{
        rotate: `${tilt}deg`,
        marginInline: '-2vw',
        background: isInk ? 'var(--aura-ink)' : 'var(--aura-oat)',
        color: isInk ? 'var(--aura-paper)' : 'var(--aura-ink)',
        borderTop: isInk ? '1px solid rgba(255,255,255,0.14)' : '1.5px dashed var(--aura-line-strong)',
        borderBottom: isInk ? '1px solid rgba(255,255,255,0.14)' : '1.5px dashed var(--aura-line-strong)',
        padding: '15px 0',
        overflow: 'hidden',
        position: 'relative',
        boxShadow: 'var(--shadow-aura)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 28,
          width: 'max-content',
          whiteSpace: 'nowrap',
          animation: reducedMotion
            ? 'none'
            : `${reverse ? 'auraMarqueeRev' : 'auraMarquee'} 42s linear infinite`,
          animationPlayState: paused ? 'paused' : 'running',
        }}
      >
        {doubled.map((item, i) => (
          <div
            key={`${item.tag}-${i}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              padding: '6px 14px 6px 8px',
              borderRadius: 'var(--radius-pill)',
              background: isInk ? 'rgba(255,255,255,0.06)' : 'var(--aura-tile)',
              border: isInk ? '1px solid rgba(255,255,255,0.12)' : '1px solid var(--aura-line)',
            }}
          >
            <span
              className="aura-mono"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                background: isInk ? 'var(--aura-butter)' : 'var(--aura-blush)',
                padding: '3px 10px',
                borderRadius: 'var(--radius-pill)',
                color: isInk ? '#1F2D26' : 'var(--aura-accent)',
                fontSize: '0.74rem',
                fontWeight: 500,
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: isInk ? '#1F2D26' : 'var(--aura-accent)',
                }}
              />
              {item.tag}
            </span>
            <span
              style={{
                fontSize: '0.9rem',
                color: isInk ? 'var(--aura-paper)' : 'var(--aura-ink)',
                fontWeight: 400,
                letterSpacing: '-0.01em',
              }}
            >
              {item.text}
            </span>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes auraMarquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-33.333%); }
        }
        @keyframes auraMarqueeRev {
          0% { transform: translateX(-33.333%); }
          100% { transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}

/**
 * CodeWindow — Honest API / Priority Formula snippet with working copy button.
 */
export function CodeWindow({
  title = 'priority_formula.py',
  code,
}: {
  title?: string;
  code: string;
}) {
  return (
    <div
      style={{
        background: 'var(--aura-oat)',
        border: '1px solid var(--aura-line)',
        borderRadius: 'var(--radius-card)',
        padding: 20,
        boxShadow: 'var(--shadow-aura)',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: 14,
          borderBottom: '1px solid var(--aura-line)',
        }}
      >
        <span className="aura-mono" style={{ color: 'var(--aura-muted)' }}>
          {title}
        </span>
        <CopyInteraction value={code} label="Copy snippet" />
      </div>
      <pre
        style={{
          marginTop: 14,
          overflowX: 'auto',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.84rem',
          lineHeight: 1.6,
          color: 'var(--aura-ink)',
        }}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}

/**
 * FAQAccordion — Option 4: Post-it / Sticky Note Board with Washi Tape,
 * Peel-Lift on click, folded corner, and a hand-drawn clay underline.
 */
export function FAQAccordion({
  items,
}: {
  items: Array<{ q: string; a: string }>;
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const { reducedMotion } = useAura();
  const tints: Array<TicketStreamItem['tint']> = ['butter', 'oat', 'blush', 'mist'];
  const rotations = [-1.4, 1.2, -0.9, 1.5];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        const rot = rotations[idx % rotations.length];
        const panelId = `aura-faq-panel-${idx}`;

        return (
          <motion.div
            key={item.q}
            onMouseEnter={() => setOpenIdx(idx)}
            onMouseLeave={() => setOpenIdx(null)}
            animate={
              reducedMotion
                ? undefined
                : {
                    rotate: isOpen ? 0 : rot,
                    y: isOpen ? -4 : 0,
                    scale: isOpen ? 1.015 : 1,
                  }
            }
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            style={{
              position: 'relative',
              background: TICKET_TINT_BG[tints[idx % tints.length]],
              borderRadius: 4,
              border: isOpen ? '1.5px solid var(--aura-accent)' : '1px solid var(--aura-line)',
              boxShadow: isOpen ? 'var(--shadow-aura-lift)' : 'var(--shadow-aura)',
              padding: '26px 22px 22px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            {/* Cute Terracotta Push Pin at Top Center */}
            <svg
              aria-hidden="true"
              width="32"
              height="32"
              viewBox="0 0 36 36"
              fill="none"
              style={{
                position: 'absolute',
                top: -14,
                left: '50%',
                translate: '-50% 0',
                pointerEvents: 'none',
                overflow: 'visible',
              }}
            >
              <ellipse cx="21" cy="24" rx="8" ry="4.5" fill="rgba(31, 45, 38, 0.22)" transform="rotate(-18 21 24)" />
              <line x1="17" y1="18" x2="21" y2="25" stroke="#475569" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="15" cy="14" r="10.5" fill="#A93820" stroke="#1F2D26" strokeWidth="1.2" />
              <circle cx="14.2" cy="12.8" r="7.4" fill="var(--aura-accent, #C9482C)" />
              <circle cx="11.8" cy="10.4" r="2.6" fill="rgba(253, 251, 246, 0.45)" />
            </svg>

            {/* Folded Bottom-Right Corner */}
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                width: 22,
                height: 22,
                background:
                  'linear-gradient(315deg, var(--aura-paper) 48%, rgba(31,45,38,0.12) 50%, rgba(255,255,255,0.45) 52%)',
                pointerEvents: 'none',
              }}
            />

            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onFocus={() => setOpenIdx(idx)}
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                padding: 0,
                textAlign: 'left',
                cursor: 'pointer',
                color: 'var(--aura-ink)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span className="aura-mono" style={{ color: 'var(--aura-accent)', fontSize: '0.72rem' }}>
                  NOTE 0{idx + 1}
                </span>
                <span className="aura-hand" style={{ color: 'var(--aura-muted)', fontSize: '1.15rem' }}>
                  {isOpen ? 'Pinned open' : 'Hover to read'}
                </span>
              </div>

              <div style={{ fontWeight: 500, fontSize: '1.08rem', lineHeight: 1.35, color: 'var(--aura-ink)' }}>
                {item.q}
              </div>

              {/* Hand-drawn Clay Underline */}
              <svg
                aria-hidden="true"
                viewBox="0 0 200 12"
                fill="none"
                style={{ width: '72%', height: 10, marginTop: 6, display: 'block' }}
              >
                <motion.path
                  d="M2 7 C 55 2, 130 10, 198 5"
                  stroke="var(--aura-accent)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  initial={false}
                  animate={{ pathLength: isOpen ? 1 : 0, opacity: isOpen ? 1 : 0 }}
                  transition={{ duration: 0.4, ease: AURA_EASE.expoOut }}
                />
              </svg>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  initial={reducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.34, ease: AURA_EASE.expoOut }}
                  style={{ overflow: 'hidden' }}
                >
                  <motion.p
                    className="aura-body"
                    initial={reducedMotion ? undefined : 'hidden'}
                    animate="visible"
                    variants={{
                      hidden: {},
                      visible: {
                        transition: { staggerChildren: 0.022, delayChildren: 0.06 },
                      },
                    }}
                    style={{ marginTop: 12, fontSize: '0.94rem', color: 'var(--aura-ink)' }}
                  >
                    {item.a.split(' ').map((word, wIdx) => (
                      <motion.span
                        key={`${wIdx}-${word}`}
                        variants={
                          reducedMotion
                            ? undefined
                            : {
                                hidden: { opacity: 0, y: 6, filter: 'blur(3px)' },
                                visible: {
                                  opacity: 1,
                                  y: 0,
                                  filter: 'blur(0px)',
                                  transition: { duration: 0.28, ease: AURA_EASE.expoOut },
                                },
                              }
                        }
                        style={{ display: 'inline-block', marginRight: '0.28em' }}
                      >
                        {word}
                      </motion.span>
                    ))}
                  </motion.p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}

export { AuraFooter } from './AuraFooter';
export type {
  AuraFooterProps,
  AuraFooterVariant,
  FooterNavGroup,
  FooterNavItem,
  FooterSocialItem,
} from './AuraFooter';
