import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, AlertOctagon, MapPin, ArrowDownRight, RotateCw } from 'lucide-react';
import { useAura } from '../../AuraContext';
import { AURA_EASE } from '../../motion';
import { HandDrawnUnderline, WashiTape } from '../visuals/PaperCraftPrimitives';
import { MagneticButton, StampPress } from '../interactions/Buttons';

export type HeroVariant = 'editorial' | 'scrapbook' | 'craft-table';

/**
 * DraggableSticker — Pointer-capture + Arrow-key accessible craft item.
 * Uses individual `translate` & `rotate` properties so ambient `transform` is never overwritten.
 */
export function DraggableSticker({
  children,
  initialX = 0,
  initialY = 0,
  rotate = -4,
  label = 'Draggable civic sticker',
  style,
}: {
  children: React.ReactNode;
  initialX?: number;
  initialY?: number;
  rotate?: number;
  label?: string;
  style?: React.CSSProperties;
}) {
  const { reducedMotion } = useAura();
  const [pos, setPos] = useState({ x: initialX, y: initialY });
  const [isDragging, setIsDragging] = useState(false);
  const start = useRef({ x: 0, y: 0 });

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    setIsDragging(true);
    start.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setPos({ x: e.clientX - start.current.x, y: e.clientY - start.current.y });
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 20 : 8;
    if (e.key === 'ArrowLeft') { e.preventDefault(); setPos((p) => ({ ...p, x: p.x - step })); }
    if (e.key === 'ArrowRight') { e.preventDefault(); setPos((p) => ({ ...p, x: p.x + step })); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setPos((p) => ({ ...p, y: p.y - step })); }
    if (e.key === 'ArrowDown') { e.preventDefault(); setPos((p) => ({ ...p, y: p.y + step })); }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`${label}. Use arrow keys or drag to move.`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onKeyDown={onKeyDown}
      style={{
        touchAction: 'none',
        cursor: reducedMotion ? 'default' : isDragging ? 'grabbing' : 'grab',
        userSelect: 'none',
        translate: `${pos.x}px ${pos.y}px`,
        rotate: `${rotate}deg`,
        transition: isDragging ? 'none' : 'translate 340ms var(--ease-expo-out)',
        display: 'inline-block',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export interface AuraHeroProps {
  variant?: HeroVariant;
  onPrimaryAction?: () => void;
  onSosAction?: () => void;
}

const HERO_DOCKETS = [
  {
    id: 'DOCKET #JS-409',
    ward: 'Jaipur Ward 14',
    quote: '“Subah se paani nahi aa raha, gali 4 mein pipe phoota hai”',
    urgency: 'Urgency 86/100',
    stamped: 'DISPATCHED',
  },
  {
    id: 'DOCKET #JS-512',
    ward: 'Mumbai Ward 12',
    quote: '“Station road par drain overflow ho raha hai, chalna mushkil hai”',
    urgency: 'Urgency 91/100',
    stamped: 'CREW EN ROUTE',
  },
  {
    id: 'DOCKET #JS-618',
    ward: 'Lucknow Ward 18',
    quote: '“Primary school ke paas 3 din se streetlights band padi hain”',
    urgency: 'Urgency 78/100',
    stamped: 'GRID ASSIGNED',
  },
  {
    id: 'DOCKET #JS-724',
    ward: 'Indore Ward 5',
    quote: '“Sector 7 ke corner par kachra 4 din se nahi uthaya gaya”',
    urgency: 'Urgency 74/100',
    stamped: 'CLEARED',
  },
  {
    id: 'DOCKET #JS-831',
    ward: 'Delhi Ward 22',
    quote: '“Transformer se spark aa raha hai, bijli baar-baar trip ho rahi hai”',
    urgency: 'Urgency 95/100',
    stamped: 'SOS PRIORITY',
  },
];

export function AuraHero({
  variant = 'editorial',
  onPrimaryAction,
  onSosAction,
}: AuraHeroProps) {
  const { reducedMotion } = useAura();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 0, py: 0 });
  const [docketIdx, setDocketIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setDocketIdx((i) => (i + 1) % HERO_DOCKETS.length);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  const currentDocket = HERO_DOCKETS[docketIdx];

  const handleDeskMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -ny * 7,
      ry: nx * 9,
      px: nx * 16,
      py: ny * 12,
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0, px: 0, py: 0 });

  const lineReveal = (delay: number) => ({
    initial: reducedMotion ? { y: '0%', opacity: 1 } : { y: '108%', opacity: 0 },
    animate: { y: '0%', opacity: 1 },
    transition: { duration: 1.0, delay, ease: AURA_EASE.expoOut },
  });

  if (variant === 'scrapbook') {
    return (
      <section
        className="aura-container"
        style={{ paddingTop: 'clamp(56px, 7.5vw, 100px)', paddingBottom: 'clamp(48px, 7vw, 88px)' }}
      >
        <div className="aura-grid-12" style={{ alignItems: 'center' }}>
          <div className="col-span-12 lg:col-span-7">
            <span className="aura-mono" style={{ color: 'var(--aura-accent)', display: 'block', marginBottom: 16 }}>
              Scrapbook edition · 22 Indian languages
            </span>
            <h1 className="aura-display">
              <span style={{ display: 'block', overflow: 'hidden' }}>
                <motion.span style={{ display: 'block' }} {...lineReveal(0.05)}>
                  Citizen voices,
                </motion.span>
              </span>
              <span style={{ display: 'block', overflow: 'hidden' }}>
                <motion.span style={{ display: 'block', fontStyle: 'italic' }} {...lineReveal(0.18)}>
                  pinned to action
                </motion.span>
              </span>
            </h1>
            <HandDrawnUnderline width={250} style={{ marginTop: 10 }} />
            <p className="aura-body" style={{ marginTop: 24 }}>
              Dictate a broken streetlight or water leak in your own dialect. JanSetu stitches every note into a verified ward docket.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 28 }}>
              <MagneticButton variant="primary" onClick={onPrimaryAction}>
                <Mic size={16} /> Lodge a grievance
              </MagneticButton>
              <MagneticButton variant="ghost" onClick={onSosAction}>
                <AlertOctagon size={16} color="var(--aura-accent)" /> 1-Tap Civic SOS
              </MagneticButton>
            </div>
          </div>

          <div
            className="col-span-12 lg:col-span-5"
            style={{ position: 'relative', minHeight: 320, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <DraggableSticker initialX={-24} initialY={-18} rotate={-4} label="Ward 14 Polaroid">
              <div
                style={{
                  background: '#FFFFFF',
                  padding: '10px 10px 26px',
                  borderRadius: 'var(--radius-polaroid)',
                  boxShadow: 'var(--shadow-polaroid)',
                  width: 210,
                }}
              >
                <img
                  src="/images/aura/craft-voice.jpg"
                  alt="Citizen voice intake"
                  style={{ width: '100%', height: 130, objectFit: 'cover', borderRadius: 2 }}
                />
                <div className="aura-hand" style={{ marginTop: 8, color: '#1F2D26' }}>
                  Jaipur Ward 14 · Voice note
                </div>
              </div>
            </DraggableSticker>
          </div>
        </div>
      </section>
    );
  }

  // Primary Editorial + Interactive 3D Craft Desk Hero
  return (
    <section
      style={{
        position: 'relative',
        overflow: 'hidden',
        paddingTop: 'clamp(44px, 5.5vw, 76px)',
        paddingBottom: 'clamp(48px, 6vw, 84px)',
        backgroundImage:
          'radial-gradient(var(--aura-line) 1px, transparent 1px)',
        backgroundSize: '28px 28px',
      }}
    >
      <div className="aura-container" style={{ position: 'relative', zIndex: 1 }}>
        {/* Top Studio Ledger Line */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            paddingBottom: 18,
            borderBottom: '1px solid var(--aura-line)',
            marginBottom: 'clamp(28px, 4vw, 48px)',
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <span
              aria-hidden="true"
              style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--aura-accent)' }}
            />
            <span className="aura-mono" style={{ color: 'var(--aura-ink)' }}>
              Digital public infrastructure · 22 Indian languages
            </span>
          </div>
          <span className="aura-mono" style={{ color: 'var(--aura-muted)' }}>
            Open civic ledger · Zero-cost deployable
          </span>
        </div>

        {/* Giant Editorial Display Headline with Inline Craft Photo Pill */}
        <div style={{ maxWidth: 1120 }}>
          <h1
            className="aura-display"
            style={{
              marginLeft: '-0.03em',
              fontSize: 'clamp(3.3rem, 8.2vw, 7.6rem)',
              lineHeight: 0.93,
            }}
          >
            <span style={{ display: 'block', overflow: 'hidden' }}>
              <motion.span style={{ display: 'block' }} {...lineReveal(0.05)}>
                Every civic voice,
              </motion.span>
            </span>

            <span style={{ display: 'block', overflow: 'hidden', marginTop: 4 }}>
              <motion.span
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 'clamp(12px, 2vw, 24px)',
                }}
                {...lineReveal(0.18)}
              >
                {/* Inline Craft Photograph Pill */}
                <span
                  aria-hidden="true"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    width: 'clamp(88px, 11vw, 152px)',
                    height: 'clamp(46px, 5.8vw, 78px)',
                    borderRadius: 999,
                    overflow: 'hidden',
                    border: '2px solid var(--aura-ink)',
                    boxShadow: 'var(--shadow-aura)',
                    flexShrink: 0,
                  }}
                >
                  <img
                    src="/images/aura/craft-voice.jpg"
                    alt=""
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </span>

                <span style={{ fontStyle: 'italic' }}>stitched into action</span>
              </motion.span>
            </span>
          </h1>

          <HandDrawnUnderline width="clamp(210px, 30vw, 390px)" style={{ marginTop: 12 }} />
        </div>

        {/* Lower Asymmetric 12-Col Composition: Copy + CTAs (5) | 3D Craft Desk (7) */}
        <div
          className="aura-grid-12"
          style={{
            marginTop: 'clamp(34px, 4.5vw, 56px)',
            alignItems: 'center',
          }}
        >
          {/* Left 5 Columns: Copy, Actions & Marginalia */}
          <div className="col-span-12 lg:col-span-5" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <p className="aura-body" style={{ fontSize: 'clamp(1.05rem, 1.25vw, 1.2rem)' }}>
              Speak, snap, or write in your own dialect. JanSetu turns scattered neighbourhood complaints into ranked, explainable ward decisions—without an app to install.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
              <MagneticButton variant="primary" onClick={onPrimaryAction}>
                <Mic size={16} />
                <span>Lodge a grievance</span>
              </MagneticButton>
              <MagneticButton variant="ghost" onClick={onSosAction}>
                <AlertOctagon size={16} color="var(--aura-accent)" />
                <span>1-Tap Civic SOS</span>
              </MagneticButton>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 4 }}>
              <ArrowDownRight size={16} color="var(--aura-accent)" />
              <span className="aura-hand" style={{ color: 'var(--aura-muted)', fontSize: '1.45rem' }}>
                No login needed — drag the cards on the right!
              </span>
            </div>
          </div>

          {/* Right 7 Columns: Interactive 3D Craft Desk Collage */}
          <div
            className="col-span-12 lg:col-span-7"
            onMouseMove={handleDeskMove}
            onMouseLeave={resetTilt}
            style={{
              perspective: 1100,
              position: 'relative',
              minHeight: 370,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '16px 0',
            }}
          >
            {/* 3D Tilting Craft Mat */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: 620,
                background: 'var(--aura-oat)',
                borderRadius: 32,
                border: '1px solid var(--aura-line)',
                padding: 'clamp(20px, 3vw, 32px)',
                boxShadow: 'var(--shadow-aura-lift)',
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                transition: 'transform 280ms var(--ease-expo-out)',
                transformStyle: 'preserve-3d',
              }}
            >
              <WashiTape rotate={-3} style={{ position: 'absolute', top: -11, left: 36 }} />

              {/* Decorative Hand-Stitched Red Thread connecting Polaroid & Docket */}
              <svg
                aria-hidden="true"
                viewBox="0 0 540 120"
                fill="none"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  pointerEvents: 'none',
                  opacity: 0.7,
                }}
              >
                <path
                  d="M40 95 C 160 15, 340 110, 495 32"
                  stroke="var(--aura-accent)"
                  strokeWidth="2"
                  strokeDasharray="6 7"
                  strokeLinecap="round"
                />
              </svg>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center" style={{ position: 'relative', zIndex: 2 }}>
                {/* Polaroid Card (5 cols) */}
                <div className="sm:col-span-5" style={{ display: 'flex', justifyContent: 'center' }}>
                  <DraggableSticker
                    initialX={0}
                    initialY={0}
                    rotate={-4}
                    label="Ward map polaroid"
                    style={{
                      translate: `${-tilt.px * 0.45}px ${-tilt.py * 0.45}px`,
                    }}
                  >
                    <div
                      style={{
                        background: '#FFFFFF',
                        padding: '9px 9px 22px',
                        borderRadius: 'var(--radius-polaroid)',
                        boxShadow: 'var(--shadow-polaroid)',
                        width: 192,
                        border: '1px solid rgba(31,45,38,0.08)',
                      }}
                    >
                      <img
                        src="/images/aura/craft-map.jpg"
                        alt="Ward map with red thread"
                        style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 2 }}
                      />
                      <div className="aura-hand" style={{ marginTop: 7, color: '#1F2D26', fontSize: '1.2rem' }}>
                        Ward 14 · Red thread
                      </div>
                    </div>
                  </DraggableSticker>
                </div>

                {/* Live Dynamic Stampable Docket Card (7 cols) */}
                <div className="sm:col-span-7" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div
                    style={{
                      background: 'var(--aura-tile)',
                      borderRadius: 22,
                      border: '1px solid var(--aura-line)',
                      padding: 20,
                      boxShadow: 'var(--shadow-aura)',
                      translate: `${tilt.px * 0.55}px ${tilt.py * 0.55}px`,
                      transition: 'translate 240ms var(--ease-expo-out)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 8 }}>
                      <span className="aura-mono" style={{ color: 'var(--aura-accent)', fontSize: '0.74rem' }}>
                        {currentDocket.id}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="aura-mono" style={{ color: 'var(--aura-muted)', fontSize: '0.72rem' }}>
                          <MapPin size={12} style={{ display: 'inline', marginRight: 3 }} />
                          {currentDocket.ward}
                        </span>
                        <button
                          type="button"
                          onClick={() => setDocketIdx((i) => (i + 1) % HERO_DOCKETS.length)}
                          aria-label="Next sample complaint"
                          title="Next sample complaint"
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: '50%',
                            border: '1px solid var(--aura-line)',
                            background: 'var(--aura-oat)',
                            color: 'var(--aura-ink)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                          }}
                        >
                          <RotateCw size={11} />
                        </button>
                      </div>
                    </div>

                    <div style={{ minHeight: 54, display: 'flex', alignItems: 'center' }}>
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={currentDocket.id}
                          initial={reducedMotion ? undefined : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                          transition={{ duration: 0.28, ease: AURA_EASE.expoOut }}
                          style={{ fontWeight: 500, fontSize: '1.05rem', lineHeight: 1.32, color: 'var(--aura-ink)' }}
                        >
                          {currentDocket.quote}
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    <div
                      style={{
                        marginTop: 14,
                        paddingTop: 12,
                        borderTop: '1px dashed var(--aura-line-strong)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        flexWrap: 'wrap',
                      }}
                    >
                      <span className="aura-mono" style={{ fontSize: '0.74rem', color: 'var(--aura-muted)' }}>
                        {currentDocket.urgency}
                      </span>
                      <StampPress label="Stamp docket" stampedLabel={currentDocket.stamped} />
                    </div>
                  </div>

                  {/* Draggable Butter Sticky Note */}
                  <div style={{ alignSelf: 'flex-end' }}>
                    <DraggableSticker initialX={0} initialY={0} rotate={2.5} label="Sticky note">
                      <div
                        style={{
                          background: 'var(--aura-tint-butter)',
                          padding: '10px 14px',
                          borderRadius: 'var(--radius-sticky)',
                          borderTop: '3px solid var(--aura-butter)',
                          boxShadow: 'var(--shadow-aura)',
                        }}
                      >
                        <div className="aura-hand" style={{ fontSize: '1.18rem', color: 'var(--aura-ink)' }}>
                          4.2 hrs median ward resolution
                        </div>
                      </div>
                    </DraggableSticker>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
