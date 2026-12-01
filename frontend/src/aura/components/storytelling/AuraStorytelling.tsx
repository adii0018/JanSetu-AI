import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAura } from '../../AuraContext';
import { CreamyClassCard, type CardTint } from '../cards/AuraCards';
import { CinematicHeadline } from './CinematicHeadline';

gsap.registerPlugin(ScrollTrigger);

export interface JourneyChapter {
  step: string;
  tag: string;
  title: string;
  description: string;
  statValue: string;
  statLabel: string;
  tint: CardTint;
  icon: React.ReactNode;
}

/**
 * 1. StitchJourney — Scroll-drawn 3px dashed clay thread that connects the chapters.
 * Uses masked solid stroke scrubbed with GSAP ScrollTrigger (pathLength 1).
 * Not pinned; reduced motion shows the finished thread immediately.
 */
export function StitchJourney({
  heading = 'Three stitches from street to council',
  chapters,
}: {
  heading?: string;
  chapters: JourneyChapter[];
}) {
  const { reducedMotion } = useAura();
  const sectionRef = useRef<HTMLElement>(null);
  const maskPathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !maskPathRef.current) return;

    const ctx = gsap.context(() => {
      const path = maskPathRef.current!;
      gsap.set(path, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.to(path, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 72%',
          end: 'bottom 78%',
          scrub: 0.6,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      className="aura-container"
      style={{ marginTop: 'var(--aura-section-gap)', position: 'relative' }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24 }}>
        <div>
          <span className="aura-mono" style={{ color: 'var(--aura-accent)', display: 'block', marginBottom: 10 }}>
            How the ledger works
          </span>
          <CinematicHeadline variant="stitch-weave" text={heading} />
        </div>
        <p className="aura-body" style={{ maxWidth: '40ch' }}>
          One continuous thread: citizen voice in, explainable ward priority out.
        </p>
      </div>

      {/* Scroll-drawn dashed thread across desktop */}
      <div aria-hidden="true" className="hidden lg:block" style={{ marginTop: 28, marginBottom: -12 }}>
        <svg viewBox="0 0 1140 44" fill="none" style={{ width: '100%', height: 44, overflow: 'visible' }}>
          <defs>
            <mask id="stitch-journey-mask">
              <path
                ref={maskPathRef}
                d="M12 22 C 210 6, 380 38, 570 22 C 760 6, 940 38, 1128 22"
                pathLength={1}
                stroke="white"
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
              />
            </mask>
          </defs>
          {/* Base line */}
          <path
            d="M12 22 C 210 6, 380 38, 570 22 C 760 6, 940 38, 1128 22"
            stroke="var(--aura-line-strong)"
            strokeWidth="2.5"
            strokeDasharray="8 9"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          {/* Revealed clay thread */}
          <path
            d="M12 22 C 210 6, 380 38, 570 22 C 760 6, 940 38, 1128 22"
            stroke="var(--aura-accent)"
            strokeWidth="3"
            strokeDasharray="8 9"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            mask={reducedMotion ? undefined : 'url(#stitch-journey-mask)'}
          />
        </svg>
      </div>

      <div
        className="aura-grid-12"
        style={{ marginTop: 'var(--aura-header-gap)', alignItems: 'stretch' }}
      >
        {chapters.map((ch, idx) => (
          <div key={ch.step} className="col-span-12 lg:col-span-4">
            <CreamyClassCard
              tint={ch.tint}
              icon={ch.icon}
              tag={ch.tag}
              title={ch.title}
              description={ch.description}
              statValue={ch.statValue}
              statLabel={ch.statLabel}
              asymmetric={idx === 1}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

/**
 * 2. BeforeAfterReveal — Draggable & keyboard-accessible comparison slider.
 */
export function BeforeAfterReveal({
  beforeTitle = 'Scattered raw voice',
  beforeCopy = '“Bhaiya gali 4 mein teen din se paani nahi aa raha, nali bhi bhari hai…”',
  afterTitle = 'Ranked ward brief',
  afterCopy = 'Ward 14 · Water Supply + Drainage · Urgency 88/100 · Jal Board Dispatch #JS-409',
}: {
  beforeTitle?: string;
  beforeCopy?: string;
  afterTitle?: string;
  afterCopy?: string;
}) {
  const [pct, setPct] = useState(52);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const updateFromClientX = (clientX: number) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const next = Math.min(92, Math.max(8, ((clientX - rect.left) / rect.width) * 100));
    setPct(Math.round(next));
  };

  return (
    <div
      ref={trackRef}
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (dragging.current) updateFromClientX(e.clientX);
      }}
      onPointerUp={(e) => {
        dragging.current = false;
        e.currentTarget.releasePointerCapture(e.pointerId);
      }}
      style={{
        position: 'relative',
        borderRadius: 'var(--radius-card)',
        border: '1px solid var(--aura-line-strong)',
        overflow: 'hidden',
        minHeight: 240,
        background: 'var(--aura-tile)',
        boxShadow: 'var(--shadow-aura-lift)',
        userSelect: 'none',
        touchAction: 'none',
        cursor: 'ew-resize',
      }}
    >
      {/* After layer (Crisp Archival Municipal Docket Sheet underneath) */}
      <div
        style={{
          position: 'relative',
          padding: '30px 32px',
          background: 'var(--aura-tile)',
          backgroundImage:
            'linear-gradient(var(--aura-line) 1px, transparent 1px), linear-gradient(90deg, var(--aura-line) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          minHeight: 240,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'flex-end',
          textAlign: 'right',
        }}
      >
        <div
          style={{
            background: 'color-mix(in srgb, var(--aura-tile) 90%, transparent)',
            padding: '14px 18px',
            borderRadius: 14,
            border: '1px solid var(--aura-line)',
            maxWidth: '78%',
          }}
        >
          <span className="aura-mono" style={{ color: 'var(--aura-accent)', fontSize: '0.74rem' }}>
            After JanSetu AI · Stamped Docket
          </span>
          <div style={{ fontWeight: 500, fontSize: '1.28rem', marginTop: 6, color: 'var(--aura-ink)' }}>
            {afterTitle}
          </div>
          <p className="aura-body" style={{ fontSize: '0.9rem', marginTop: 6 }}>
            {afterCopy}
          </p>
        </div>
      </div>

      {/* Before layer (Ruled Scrap-Paper Sheet casting a real paper shadow) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: `inset(0 ${100 - pct}% 0 0)`,
          background: 'var(--aura-oat)',
          backgroundImage:
            'repeating-linear-gradient(transparent, transparent 27px, var(--aura-line-strong) 28px)',
          padding: '30px 32px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'flex-start',
        }}
      >
        <div style={{ maxWidth: '78%' }}>
          <span className="aura-mono" style={{ color: 'var(--aura-muted)', fontSize: '0.74rem' }}>
            Before · Unstructured Voice Note
          </span>
          <div style={{ fontWeight: 500, fontSize: '1.28rem', marginTop: 6, color: 'var(--aura-ink)' }}>
            {beforeTitle}
          </div>
          <p className="aura-hand" style={{ fontSize: '1.42rem', marginTop: 8, color: 'var(--aura-ink)', lineHeight: 1.25 }}>
            {beforeCopy}
          </p>
        </div>
      </div>

      {/* Realistic Paper-Edge Shadow & Brass Slider Handle */}
      <div
        role="slider"
        tabIndex={0}
        aria-label="Compare raw complaint and structured ward brief"
        aria-valuemin={8}
        aria-valuemax={92}
        aria-valuenow={pct}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') setPct((p) => Math.max(8, p - 4));
          if (e.key === 'ArrowRight') setPct((p) => Math.min(92, p + 4));
        }}
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: `${pct}%`,
          width: 2,
          background: 'var(--aura-accent)',
          boxShadow: '4px 0 18px rgba(31, 45, 38, 0.25)',
          transform: 'translateX(-50%)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 34,
            height: 34,
            borderRadius: '50%',
            background: 'var(--aura-tile)',
            border: '2px solid var(--aura-accent)',
            boxShadow: 'var(--shadow-aura)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.7rem',
            color: 'var(--aura-ink)',
          }}
        >
          ↔
        </div>
      </div>
    </div>
  );
}

/**
 * 3. ZineHorizontal — Pinned horizontal scroll story on desktop (pins heading + track together
 * with pinSpacing: true and anticipatePin: 1 so zero overlap occurs); vertical stack on mobile.
 */
export function ZineHorizontal({
  eyebrow,
  heading,
  panels,
}: {
  eyebrow?: string;
  heading?: string;
  panels: Array<{ issue: string; title: string; copy: string; tint: CardTint }>;
}) {
  const { reducedMotion } = useAura();
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined' || window.innerWidth < 960) return;
    if (!wrapRef.current || !trackRef.current) return;

    const ctx = gsap.context(() => {
      const wrap = wrapRef.current!;
      const track = trackRef.current!;

      const getDistance = () => Math.max(0, track.scrollWidth - wrap.clientWidth);
      if (getDistance() <= 0) return;

      gsap.to(track, {
        x: () => -getDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: wrap,
          start: 'top 14%',
          end: () => `+=${getDistance()}`,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      });
    }, wrapRef);

    return () => ctx.revert();
  }, [reducedMotion, panels.length]);

  const tintBg: Record<CardTint, string> = {
    oat: 'var(--aura-oat)',
    mist: 'var(--aura-mist)',
    blush: 'var(--aura-blush)',
    sage: 'var(--aura-sage)',
    butter: 'var(--aura-tint-butter)',
    sky: 'var(--aura-sky)',
    lilac: 'var(--aura-lilac)',
  };

  return (
    <div ref={wrapRef} style={{ overflow: 'hidden', paddingTop: 12, paddingBottom: 44, background: 'var(--aura-paper)' }}>
      {(eyebrow || heading) && (
        <div style={{ marginBottom: 'var(--aura-header-gap)' }}>
          {eyebrow && (
            <span className="aura-mono" style={{ color: 'var(--aura-accent)', display: 'block', marginBottom: 10 }}>
              {eyebrow}
            </span>
          )}
          {heading && <CinematicHeadline variant="train-glide" text={heading} />}
        </div>
      )}

      <div
        ref={trackRef}
        className="flex flex-col lg:flex-row lg:items-end gap-5"
        style={{ width: 'max-content', willChange: 'transform', paddingBottom: 18, position: 'relative' }}
      >
        {/* Paper-Cut Craft Locomotive Engine (Desktop) */}
        <div
          aria-hidden="true"
          className="hidden lg:flex flex-col items-center justify-end"
          style={{ width: 170, flexShrink: 0, position: 'relative', marginRight: -6 }}
        >
          <svg width="168" height="176" viewBox="0 0 168 176" fill="none">
            {/* Puffing Cream Smoke Clouds */}
            <circle cx="48" cy="24" r="12" fill="var(--aura-oat)" stroke="var(--aura-line-strong)" strokeWidth="1.5" />
            <circle cx="68" cy="18" r="15" fill="var(--aura-mist)" stroke="var(--aura-line-strong)" strokeWidth="1.5" />
            <circle cx="92" cy="14" r="11" fill="var(--aura-blush)" stroke="var(--aura-line-strong)" strokeWidth="1.5" />
            {/* Chimney */}
            <path d="M36 62 L40 40 H58 L62 62 Z" fill="var(--aura-ink)" />
            <rect x="34" y="36" width="30" height="6" rx="3" fill="var(--aura-accent)" />
            {/* Boiler & Cabin */}
            <rect x="24" y="62" width="84" height="58" rx="14" fill="var(--aura-accent)" stroke="var(--aura-ink)" strokeWidth="2" />
            <rect x="86" y="42" width="66" height="78" rx="12" fill="var(--aura-oat)" stroke="var(--aura-ink)" strokeWidth="2" />
            {/* Cabin Roof */}
            <path d="M80 42 C80 34 158 34 158 42 Z" fill="var(--aura-ink)" />
            {/* Cabin Window */}
            <rect x="102" y="54" width="34" height="28" rx="7" fill="var(--aura-tile)" stroke="var(--aura-ink)" strokeWidth="1.8" />
            {/* Brass Headlamp */}
            <circle cx="20" cy="86" r="9" fill="var(--aura-butter)" stroke="var(--aura-ink)" strokeWidth="2" />
            {/* Cowcatcher */}
            <path d="M24 120 L6 136 H28 Z" fill="var(--aura-ink)" />
            {/* Chassis */}
            <rect x="18" y="118" width="138" height="12" rx="6" fill="var(--aura-ink)" />
            {/* Wheels */}
            <circle cx="44" cy="142" r="16" fill="var(--aura-tile)" stroke="var(--aura-ink)" strokeWidth="3" />
            <circle cx="44" cy="142" r="5" fill="var(--aura-accent)" />
            <circle cx="86" cy="142" r="16" fill="var(--aura-tile)" stroke="var(--aura-ink)" strokeWidth="3" />
            <circle cx="86" cy="142" r="5" fill="var(--aura-accent)" />
            <circle cx="132" cy="138" r="20" fill="var(--aura-tile)" stroke="var(--aura-ink)" strokeWidth="3.5" />
            <circle cx="132" cy="138" r="6" fill="var(--aura-accent)" />
            {/* Coupling Hook to Bogie 01 */}
            <line x1="152" y1="124" x2="168" y2="124" stroke="var(--aura-ink)" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>

        {panels.map((p, idx) => (
          <div
            key={p.issue}
            style={{
              width: 'min(360px, 86vw)',
              flexShrink: 0,
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Brass Coupling Bar between Carriages (Desktop) */}
            {idx > 0 && (
              <div
                aria-hidden="true"
                className="hidden lg:block"
                style={{
                  position: 'absolute',
                  left: -20,
                  bottom: 34,
                  width: 20,
                  height: 4,
                  background: 'var(--aura-ink)',
                  borderRadius: 2,
                }}
              />
            )}

            {/* Arched Carriage Roof Trim */}
            <div
              aria-hidden="true"
              style={{
                height: 10,
                marginInline: 14,
                borderRadius: '10px 10px 0 0',
                background: idx % 2 === 0 ? 'var(--aura-ink)' : 'var(--aura-accent)',
              }}
            />

            {/* Carriage Body */}
            <div
              style={{
                background: tintBg[p.tint],
                borderRadius: '18px 18px 22px 22px',
                border: '1.5px solid var(--aura-ink)',
                padding: '24px 26px',
                boxShadow: 'var(--shadow-aura)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: 196,
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <span
                    className="aura-mono"
                    style={{
                      color: 'var(--aura-accent)',
                      background: 'var(--aura-tile)',
                      border: '1px solid var(--aura-line)',
                      padding: '3px 10px',
                      borderRadius: 'var(--radius-pill)',
                      fontSize: '0.74rem',
                    }}
                  >
                    {p.issue}
                  </span>
                  {/* Carriage Window */}
                  <span
                    aria-hidden="true"
                    style={{
                      width: 28,
                      height: 18,
                      borderRadius: 6,
                      background: 'var(--aura-tile)',
                      border: '1.5px solid var(--aura-ink)',
                    }}
                  />
                </div>
                <h4 className="aura-card-title" style={{ marginTop: 14, fontSize: '1.5rem' }}>
                  {p.title}
                </h4>
              </div>
              <p className="aura-body" style={{ marginTop: 10, fontSize: '0.92rem' }}>
                {p.copy}
              </p>
            </div>

            {/* Rolling Paper-Cut Wheels (Desktop) */}
            <div
              aria-hidden="true"
              className="hidden lg:flex justify-between px-10"
              style={{ marginTop: -4 }}
            >
              {[0, 1].map((w) => (
                <div
                  key={w}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: 'var(--aura-tile)',
                    border: '3px solid var(--aura-ink)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 3px 6px rgba(31,45,38,0.18)',
                  }}
                >
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--aura-accent)' }} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Stitched Wooden Railway Track */}
      <div
        aria-hidden="true"
        className="hidden lg:block"
        style={{
          marginTop: -14,
          marginBottom: 12,
          height: 12,
          width: '100%',
          borderTop: '2px solid var(--aura-ink)',
          borderBottom: '3px dashed var(--aura-accent-soft)',
        }}
      />
    </div>
  );
}
