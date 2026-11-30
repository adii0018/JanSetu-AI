import React, { useEffect, useState } from 'react';

export function PageLoader() {
  const [loading, setLoading] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setFadeOut(true);
    }, 950);

    const removeTimer = setTimeout(() => {
      setLoading(false);
    }, 1350);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (!loading) return null;

  return (
    <div
      aria-label="Loading JanSetu"
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        width: '100vw',
        background: 'var(--aura-paper, #FDFBF6)',
        backgroundImage:
          'radial-gradient(circle at 20% 20%, var(--pastel-peach, rgba(255,227,211,0.35)) 0%, transparent 45%), radial-gradient(circle at 80% 80%, var(--pastel-sky, rgba(216,238,254,0.35)) 0%, transparent 45%)',
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 99999,
        opacity: fadeOut ? 0 : 1,
        visibility: fadeOut ? 'hidden' : 'visible',
        transform: fadeOut ? 'scale(1.02)' : 'scale(1)',
        transition: 'opacity 380ms cubic-bezier(0.16, 1, 0.3, 1), transform 380ms cubic-bezier(0.16, 1, 0.3, 1), visibility 380ms ease',
        pointerEvents: fadeOut ? 'none' : 'auto',
        overflow: 'hidden',
      }}
    >
      {/* Printmaker Corner Registration Marks */}
      <div aria-hidden="true" style={{ position: 'absolute', inset: 'clamp(16px, 3vw, 32px)', pointerEvents: 'none' }}>
        <svg style={{ position: 'absolute', top: 0, left: 0, width: 22, height: 22 }} viewBox="0 0 20 20" fill="none">
          <path d="M1 19V1H19" stroke="var(--aura-line-strong, rgba(31,45,38,0.22))" strokeWidth="1.4" />
        </svg>
        <svg style={{ position: 'absolute', top: 0, right: 0, width: 22, height: 22 }} viewBox="0 0 20 20" fill="none">
          <path d="M1 1H19V19" stroke="var(--aura-line-strong, rgba(31,45,38,0.22))" strokeWidth="1.4" />
        </svg>
        <svg style={{ position: 'absolute', bottom: 0, left: 0, width: 22, height: 22 }} viewBox="0 0 20 20" fill="none">
          <path d="M1 1V19H19" stroke="var(--aura-line-strong, rgba(31,45,38,0.22))" strokeWidth="1.4" />
        </svg>
        <svg style={{ position: 'absolute', bottom: 0, right: 0, width: 22, height: 22 }} viewBox="0 0 20 20" fill="none">
          <path d="M19 1V19H1" stroke="var(--aura-line-strong, rgba(31,45,38,0.22))" strokeWidth="1.4" />
        </svg>
      </div>

      {/* Center Open Handcrafted Seal Stage (no card box) */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.25rem',
        }}
      >
        {/* Top-Right Floating Cut-Paper Swatches */}
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: -10,
            right: 26,
            width: 22,
            height: 22,
            borderRadius: 6,
            background: 'var(--pastel-sky)',
            border: '1px solid var(--aura-line)',
            transform: 'rotate(12deg)',
            animation: 'craftFloatA 2.2s ease-in-out infinite',
          }}
        />
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            bottom: -10,
            left: 28,
            width: 18,
            height: 18,
            borderRadius: '50%',
            background: 'var(--pastel-peach)',
            border: '1px solid var(--aura-line)',
            animation: 'craftFloatB 2s ease-in-out infinite',
          }}
        />

        {/* Animated Stitched Bridge Emblem */}
        <div style={{ position: 'relative', width: 104, height: 104, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {/* Rotating Dashed Outer Stamp Ring */}
          <svg
            viewBox="0 0 104 104"
            fill="none"
            width="104"
            height="104"
            style={{ position: 'absolute', inset: 0, animation: 'craftSpinSlow 12s linear infinite' }}
          >
            <circle
              cx="52"
              cy="52"
              r="48"
              stroke="var(--aura-accent, #C9482C)"
              strokeWidth="1.6"
              strokeDasharray="5 6"
              opacity="0.7"
            />
          </svg>

          {/* Inner Cream/Obsidian Craft Medallion with Animated Thread Stitch */}
          <svg viewBox="0 0 80 80" fill="none" width="80" height="80">
            <circle
              cx="40"
              cy="40"
              r="36"
              fill="var(--aura-cream, #F4EFE4)"
              stroke="var(--aura-line-strong)"
              strokeWidth="1.4"
            />
            {/* Bridge Arch Drawing */}
            <path
              d="M16 44 Q40 16 64 44"
              stroke="var(--aura-ink, #1A1816)"
              strokeWidth="4.5"
              strokeLinecap="round"
              fill="none"
              strokeDasharray="90"
              strokeDashoffset="90"
              style={{ animation: 'craftDrawBridge 0.75s cubic-bezier(0.16, 1, 0.3, 1) forwards' }}
            />
            {/* Red Thread Dashed Stitch Drawing */}
            <path
              d="M14 55 L66 55"
              stroke="var(--aura-accent, #C9482C)"
              strokeWidth="3.2"
              strokeDasharray="6 6"
              strokeLinecap="round"
              style={{ animation: 'craftStitchRun 0.8s linear infinite' }}
            />
            {/* Tiny Needle Dot gliding across the bridge */}
            <circle cx="40" cy="30" r="3.5" fill="var(--aura-accent, #C9482C)" style={{ animation: 'craftPulseDot 1.1s ease-in-out infinite' }} />
          </svg>
        </div>

        {/* Brand Wordmark */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-body, "Geist", sans-serif)',
              fontSize: '1.35rem',
              fontWeight: 500,
              color: 'var(--aura-ink, #1A1816)',
              letterSpacing: '-0.02em',
              display: 'flex',
              alignItems: 'baseline',
              gap: '0.4rem',
            }}
          >
            <span>JanSetu</span>
            <span
              style={{
                fontFamily: 'var(--font-display, "Instrument Serif", serif)',
                fontStyle: 'italic',
                fontSize: '1.6rem',
                color: 'var(--aura-accent, #C9482C)',
              }}
            >
              AI
            </span>
          </div>

          {/* Perforated Craft Ticket Progress Bar */}
          <div
            style={{
              width: 170,
              height: 6,
              borderRadius: 999,
              background: 'var(--aura-cream)',
              border: '1px solid var(--aura-line)',
              overflow: 'hidden',
              marginTop: 4,
            }}
          >
            <div
              style={{
                height: '100%',
                borderRadius: 999,
                background: 'var(--aura-accent, #C9482C)',
                animation: 'craftProgressFill 0.95s cubic-bezier(0.22, 1, 0.36, 1) forwards',
              }}
            />
          </div>

          <span
            className="aura-mono"
            style={{
              fontSize: '0.7rem',
              color: 'var(--aura-muted)',
              letterSpacing: '0.06em',
              marginTop: 4,
            }}
          >
            STITCHING WARD LEDGER…
          </span>
        </div>
      </div>

      <style>{`
        @keyframes craftSpinSlow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes craftDrawBridge {
          from { stroke-dashoffset: 90; }
          to { stroke-dashoffset: 0; }
        }
        @keyframes craftStitchRun {
          from { stroke-dashoffset: 24; }
          to { stroke-dashoffset: 0; }
        }
        @keyframes craftProgressFill {
          from { width: 10%; }
          to { width: 100%; }
        }
        @keyframes craftPulseDot {
          0%, 100% { transform: scale(0.9); opacity: 0.7; }
          50% { transform: scale(1.25); opacity: 1; }
        }
        @keyframes craftFloatA {
          0%, 100% { transform: rotate(12deg) translateY(0px); }
          50% { transform: rotate(18deg) translateY(-4px); }
        }
        @keyframes craftFloatB {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(4px); }
        }
      `}</style>
    </div>
  );
}
