import React, { useEffect, useRef, useState } from 'react';
import { useAura } from '../../aura/AuraContext';
import './PageLoader.css';

const BRAND_CHARS = [...'JanSetu AI'];
const LETTER_TILTS = ['-3deg', '2deg', '-2deg', '3deg', '-1.5deg', '2.5deg', '-2deg', '0deg', '-2.5deg', '3deg'];

const AMBIENT_SCRAPS = [
  { top: '16%', left: '8%', color: '#E5A93C', shape: 'triangle', dur: '6.5s', delay: '0s', dx: '14px', dy: '-16px' },
  { top: '22%', left: '84%', color: '#D95D39', shape: 'diamond', dur: '7.5s', delay: '0.6s', dx: '-16px', dy: '-14px' },
  { top: '68%', left: '10%', color: '#3A7D6B', shape: 'circle', dur: '8s', delay: '1.1s', dx: '12px', dy: '16px' },
  { top: '72%', left: '86%', color: '#E5A93C', shape: 'triangle', dur: '6.8s', delay: '0.3s', dx: '-14px', dy: '14px' },
  { top: '42%', left: '6%', color: '#D95D39', shape: 'star', dur: '7.2s', delay: '1.5s', dx: '10px', dy: '-12px' },
  { top: '44%', left: '90%', color: '#3A7D6B', shape: 'diamond', dur: '6.2s', delay: '0.9s', dx: '-12px', dy: '-15px' },
] as const;

const GARLAND_CHARMS = [
  { type: 'marigold', fill: '#E5A93C', core: '#D95D39', tilt: '-8deg' },
  { type: 'diamond', fill: '#3A7D6B', core: '#FBF6EC', tilt: '6deg' },
  { type: 'marigold', fill: '#D95D39', core: '#E5A93C', tilt: '-5deg' },
  { type: 'seal', fill: '#1E2B4D', core: '#E5A93C', tilt: '7deg' },
  { type: 'marigold', fill: '#E5A93C', core: '#1E2B4D', tilt: '-6deg' },
  { type: 'diamond', fill: '#D95D39', core: '#FBF6EC', tilt: '5deg' },
  { type: 'marigold', fill: '#3A7D6B', core: '#E5A93C', tilt: '-7deg' },
  { type: 'seal', fill: '#E5A93C', core: '#1E2B4D', tilt: '8deg' },
  { type: 'marigold', fill: '#D95D39', core: '#FBF6EC', tilt: '-4deg' },
  { type: 'diamond', fill: '#1E2B4D', core: '#E5A93C', tilt: '6deg' },
] as const;

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

function getCraftStatus(pct: number): { text: string; step: string } {
  if (pct < 25) return { text: '✂️ CUTTING HANDMADE COTTON PAPER...', step: 'STEP 01 / 04' };
  if (pct < 55) return { text: '🌉 ASSEMBLING JANSETU ARCHES...', step: 'STEP 02 / 04' };
  if (pct < 85) return { text: '🌼 WEAVING MARIGOLD & AI TORAN...', step: 'STEP 03 / 04' };
  if (pct < 100) return { text: '🏷️ STAMPING CIVIC SEAL...', step: 'STEP 04 / 04' };
  return { text: '✨ JANSETU AI READY!', step: 'DONE // 100' };
}

export function PageLoader() {
  const { reducedMotion } = useAura();
  const [visible, setVisible] = useState(true);
  const [pct, setPct] = useState(0);
  const [lettersPhase, setLettersPhase] = useState<'hidden' | 'popped' | 'folded'>('hidden');
  const [uiFaded, setUiFaded] = useState(false);
  const [peeled, setPeeled] = useState(false);

  const parallaxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timers: number[] = [];
    let rafId: number | null = null;

    if (reducedMotion) {
      setLettersPhase('popped');
      setPct(100);
      timers.push(
        window.setTimeout(() => {
          setUiFaded(true);
          setPeeled(true);
        }, 260),
        window.setTimeout(() => {
          setVisible(false);
          document.body.style.overflow = prevOverflow;
          window.dispatchEvent(new CustomEvent('jansetu:preloaderComplete'));
        }, 520)
      );

      return () => {
        timers.forEach((id) => window.clearTimeout(id));
        document.body.style.overflow = prevOverflow;
      };
    }

    // 1. Pop up each origami paper letter card sequentially
    timers.push(
      window.setTimeout(() => {
        setLettersPhase('popped');
      }, 100)
    );

    // 2. Run 0% -> 100% garland bloom & bridge assembly
    timers.push(
      window.setTimeout(() => {
        const durationMs = 2400;
        const start = performance.now();

        const tick = (now: number) => {
          const elapsed = now - start;
          const linear = Math.min(elapsed / durationMs, 1);
          const eased = easeInOutQuart(linear);
          const nextPct = Math.round(eased * 100);
          setPct(nextPct);

          if (linear < 1) {
            rafId = window.requestAnimationFrame(tick);
          } else {
            setPct(100);
            // 3. Pause briefly on completed bridge, then fold out letters & fade UI
            timers.push(
              window.setTimeout(() => {
                setLettersPhase('folded');
                setUiFaded(true);

                // 4. Peel upward the 3 staggered torn-paper curtains
                timers.push(
                  window.setTimeout(() => {
                    setPeeled(true);

                    // 5. Cleanly unmount preloader & dispatch completion event
                    timers.push(
                      window.setTimeout(() => {
                        setVisible(false);
                        document.body.style.overflow = prevOverflow;
                        window.dispatchEvent(new CustomEvent('jansetu:preloaderComplete'));
                      }, 1250)
                    );
                  }, 320)
                );
              }, 350)
            );
          }
        };

        rafId = window.requestAnimationFrame(tick);
      }, 220)
    );

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      timers.forEach((id) => window.clearTimeout(id));
      document.body.style.overflow = prevOverflow;
    };
  }, [reducedMotion]);

  if (!visible) return null;

  const applyTilt = (clientX: number, clientY: number) => {
    if (reducedMotion || !parallaxRef.current) return;
    const nx = (clientX / window.innerWidth - 0.5) * 2;
    const ny = (clientY / window.innerHeight - 0.5) * 2;
    const rotY = (nx * 7).toFixed(2);
    const rotX = (-ny * 6).toFixed(2);
    const transX = (nx * 8).toFixed(1);
    const transY = (ny * 6).toFixed(1);
    parallaxRef.current.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) translate3d(${transX}px, ${transY}px, 0)`;
  };

  const resetTilt = () => {
    if (!parallaxRef.current) return;
    parallaxRef.current.style.transform = 'rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
  };

  const activeCharmCount = Math.floor(pct / 10);
  const { text: statusText, step: stepText } = getCraftStatus(pct);

  return (
    <div
      id="craft-preloader"
      role="status"
      aria-live="polite"
      aria-label="Loading JanSetu AI"
      className={peeled ? 'is-peeled-complete' : undefined}
      onMouseMove={(e) => applyTilt(e.clientX, e.clientY)}
      onMouseLeave={resetTilt}
      onTouchMove={(e) => {
        if (e.touches && e.touches[0]) {
          applyTilt(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
      onTouchEnd={resetTilt}
    >
      {/* 3-Layer Torn Craft Paper Curtains */}
      <div className={`paper-curtain-layer layer-sage${peeled ? ' is-peeled' : ''}`} />
      <div className={`paper-curtain-layer layer-terracotta${peeled ? ' is-peeled' : ''}`} />
      <div className={`paper-curtain-layer layer-cream${peeled ? ' is-peeled' : ''}`} />

      {/* Ambient Floating Origami Paper Scraps */}
      <div aria-hidden="true">
        {AMBIENT_SCRAPS.map((s, idx) => (
          <div
            key={idx}
            className="floating-paper-scrap"
            style={
              {
                top: s.top,
                left: s.left,
                '--dur': s.dur,
                '--delay': s.delay,
                '--dx': s.dx,
                '--dy': s.dy,
              } as React.CSSProperties
            }
          >
            {s.shape === 'triangle' && (
              <svg width="22" height="22" viewBox="0 0 24 24">
                <polygon points="12,3 22,20 2,20" fill={s.color} stroke="#1E2B4D" strokeWidth="2" strokeLinejoin="round" />
              </svg>
            )}
            {s.shape === 'diamond' && (
              <svg width="20" height="20" viewBox="0 0 24 24">
                <polygon points="12,2 22,12 12,22 2,12" fill={s.color} stroke="#1E2B4D" strokeWidth="2" />
              </svg>
            )}
            {s.shape === 'star' && (
              <svg width="22" height="22" viewBox="0 0 24 24">
                <path
                  d="M12 2 L14.5 9.5 L22 12 L14.5 14.5 L12 22 L9.5 14.5 L2 12 L9.5 9.5 Z"
                  fill={s.color}
                  stroke="#1E2B4D"
                  strokeWidth="1.8"
                />
              </svg>
            )}
            {s.shape === 'circle' && (
              <svg width="18" height="18" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="8" fill={s.color} stroke="#1E2B4D" strokeWidth="2" />
              </svg>
            )}
          </div>
        ))}
      </div>

      {/* Top Header: Hand-stamped Brand Tag & Postage Stamp Counter */}
      <header
        className="preloader-header"
        style={{ opacity: uiFaded ? 0 : 1 }}
      >
        <div className="preloader-brand-pill">
          <span className="flex h-2.5 w-2.5 rounded-full bg-[#D95D39] animate-ping" />
          <span className="font-['Space_Mono'] text-[11px] sm:text-xs font-bold tracking-wider text-[#1E2B4D] uppercase">
            जनसेतु • AI CIVIC BRIDGE
          </span>
        </div>

        <div className="postage-stamp">
          <div className="font-['Space_Mono'] text-[9px] sm:text-[10px] font-bold tracking-widest text-[#D95D39] uppercase">
            STAMP
          </div>
          <div className="font-['Space_Mono'] text-lg sm:text-2xl font-bold leading-none text-[#1E2B4D] tabular-nums">
            <span>{String(pct).padStart(3, '0')}</span>
            <span className="text-xs sm:text-sm text-[#D95D39]">%</span>
          </div>
        </div>
      </header>

      {/* Center Stage: Paper-Cutout Bridge Illustration + Origami Letter Tiles */}
      <main
        className="preloader-stage"
        style={{
          opacity: uiFaded ? 0 : 1,
          transform: uiFaded ? 'translateY(-24px)' : 'translateY(0)',
        }}
      >
        <div ref={parallaxRef} className="parallax-craft-group flex w-full flex-col items-center">
          {/* Handcrafted SVG Paper-Cutout Bridge ("Setu") */}
          <div className="preloader-bridge-wrap">
            <svg viewBox="0 0 360 155" className="w-full h-auto overflow-visible" aria-hidden="true">
              {/* Piece 1: Turmeric Paper Sun & Clouds */}
              <g className={`bridge-piece${pct >= 90 ? ' is-assembled' : ''}`}>
                <circle cx="285" cy="40" r="22" fill="#E5A93C" stroke="#1E2B4D" strokeWidth="2.5" />
                <circle
                  className="sun-spin-ring"
                  cx="285"
                  cy="40"
                  r="15"
                  fill="none"
                  stroke="#FFFDF9"
                  strokeWidth="1.8"
                  strokeDasharray="3 3"
                />
                <path
                  className="cloud-drift"
                  d="M55 42 Q65 30 78 36 Q90 28 102 38 Q114 40 110 50 L52 50 Z"
                  fill="#FFFDF9"
                  stroke="#1E2B4D"
                  strokeWidth="2"
                />
              </g>

              {/* Piece 2: Indigo River Waves */}
              <g className={`bridge-piece${pct >= 15 ? ' is-assembled' : ''}`}>
                <rect x="20" y="118" width="320" height="22" rx="11" fill="#2B4C7E" stroke="#1E2B4D" strokeWidth="2.5" />
                <path
                  className="river-wave-flow"
                  d="M42 129 Q62 123 82 129 T122 129 T162 129 T202 129 T242 129 T282 129 T318 129"
                  fill="none"
                  stroke="#FBF6EC"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </g>

              {/* Piece 3: Terracotta Cutout Pillars */}
              <g className={`bridge-piece${pct >= 35 ? ' is-assembled' : ''}`}>
                <rect x="74" y="64" width="22" height="56" rx="4" fill="#D95D39" stroke="#1E2B4D" strokeWidth="2.5" />
                <rect x="169" y="64" width="22" height="56" rx="4" fill="#D95D39" stroke="#1E2B4D" strokeWidth="2.5" />
                <rect x="264" y="64" width="22" height="56" rx="4" fill="#D95D39" stroke="#1E2B4D" strokeWidth="2.5" />
              </g>

              {/* Piece 4: Double Kraft & Cream Arches */}
              <g className={`bridge-piece${pct >= 55 ? ' is-assembled' : ''}`}>
                <path d="M96 118 C96 82, 169 82, 169 118" fill="none" stroke="#E5A93C" strokeWidth="10" strokeLinecap="round" />
                <path d="M191 118 C191 82, 264 82, 264 118" fill="none" stroke="#E5A93C" strokeWidth="10" strokeLinecap="round" />
                <path d="M96 118 C96 82, 169 82, 169 118" fill="none" stroke="#1E2B4D" strokeWidth="2.5" strokeDasharray="5 4" />
                <path d="M191 118 C191 82, 264 82, 264 118" fill="none" stroke="#1E2B4D" strokeWidth="2.5" strokeDasharray="5 4" />
              </g>

              {/* Piece 5: Sage Green Bridge Deck & Pennants */}
              <g className={`bridge-piece${pct >= 75 ? ' is-assembled' : ''}`}>
                <rect x="34" y="54" width="292" height="14" rx="7" fill="#3A7D6B" stroke="#1E2B4D" strokeWidth="2.5" />
                <line x1="48" y1="61" x2="312" y2="61" stroke="#FBF6EC" strokeWidth="1.8" strokeDasharray="6 5" />
                <polygon className="pennant-flutter" points="85,42 93,54 77,54" fill="#D95D39" stroke="#1E2B4D" strokeWidth="1.8" />
                <polygon className="pennant-flutter" points="180,40 189,54 171,54" fill="#E5A93C" stroke="#1E2B4D" strokeWidth="1.8" />
                <polygon className="pennant-flutter" points="275,42 283,54 267,54" fill="#D95D39" stroke="#1E2B4D" strokeWidth="1.8" />
              </g>
            </svg>
          </div>

          {/* Origami Cutout Brand Letters */}
          <h1
            className="flex flex-wrap items-center justify-center gap-1 sm:gap-2.5 select-none"
            aria-label="JanSetu AI"
          >
            {BRAND_CHARS.map((char, idx) => {
              if (char === ' ') {
                return <span key={idx} className="w-1.5 sm:w-4" />;
              }

              const accentClass =
                idx >= 3 && idx <= 6 ? 'is-accent' : idx >= 8 ? 'is-ai' : '';
              const phaseClass =
                lettersPhase === 'popped'
                  ? 'is-popped'
                  : lettersPhase === 'folded'
                    ? 'is-folded-out'
                    : '';
              const delayMs =
                lettersPhase === 'folded' ? idx * 25 : idx * 45;

              return (
                <span
                  key={idx}
                  className={`craft-letter-card ${accentClass} ${phaseClass}`.trim()}
                  style={
                    {
                      '--tilt': LETTER_TILTS[idx % LETTER_TILTS.length],
                      '--float-delay': `${0.7 + idx * 0.12}s`,
                      transitionDelay: `${delayMs}ms`,
                    } as React.CSSProperties
                  }
                >
                  {char}
                </span>
              );
            })}
          </h1>

          <p className="preloader-subtitle text-[11px] sm:text-sm font-semibold text-[#1E2B4D]/85">
            Connecting Every Citizen with Intelligent Public Services
          </p>
        </div>
      </main>

      {/* Bottom Stage: Marigold & Block-Print Origami Garland */}
      <footer
        className="preloader-footer"
        style={{ opacity: uiFaded ? 0 : 1 }}
      >
        <div className="preloader-garland-card">
          {/* 10-Charm Origami Toran Track */}
          <div className="flex items-center justify-between gap-1 sm:gap-2">
            {GARLAND_CHARMS.map((cfg, idx) => (
              <div
                key={idx}
                className={`craft-charm${idx < activeCharmCount ? ' is-bloomed' : ''}`}
                style={
                  {
                    '--charm-tilt': cfg.tilt,
                    '--charm-delay': `${idx * 0.14}s`,
                  } as React.CSSProperties
                }
              >
                {cfg.type === 'marigold' && (
                  <svg viewBox="0 0 40 40" className="w-full h-full">
                    <circle cx="20" cy="20" r="16" fill={cfg.fill} stroke="#1E2B4D" strokeWidth="2.5" strokeDasharray="5 3" />
                    <circle cx="20" cy="20" r="10" fill={cfg.fill} stroke="#1E2B4D" strokeWidth="2" />
                    <circle cx="20" cy="20" r="4.5" fill={cfg.core} />
                  </svg>
                )}
                {cfg.type === 'diamond' && (
                  <svg viewBox="0 0 40 40" className="w-full h-full">
                    <polygon points="20,3 37,20 20,37 3,20" fill={cfg.fill} stroke="#1E2B4D" strokeWidth="2.5" strokeLinejoin="round" />
                    <circle cx="20" cy="20" r="5" fill={cfg.core} />
                  </svg>
                )}
                {cfg.type === 'seal' && (
                  <svg viewBox="0 0 40 40" className="w-full h-full">
                    <rect x="6" y="6" width="28" height="28" rx="8" fill={cfg.fill} stroke="#1E2B4D" strokeWidth="2.5" />
                    <circle cx="20" cy="20" r="6" fill="none" stroke={cfg.core} strokeWidth="2.5" />
                  </svg>
                )}
              </div>
            ))}
          </div>

          {/* Craft Step Status Row */}
          <div className="preloader-status-row text-[10px] sm:text-xs">
            <span className="truncate">{statusText}</span>
            <span className="preloader-step-pill">
              {stepText}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
