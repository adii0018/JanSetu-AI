import React, { useEffect, useState } from 'react';

export function PageLoader() {
  const [loading, setLoading] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setFadeOut(true);
    }, 450);

    const removeTimer = setTimeout(() => {
      setLoading(false);
    }, 800);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (!loading) return null;

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        width: '100vw',
        background: 'var(--aura-paper, #FDFBF6)',
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 99999,
        opacity: fadeOut ? 0 : 1,
        visibility: fadeOut ? 'hidden' : 'visible',
        transition: 'opacity 360ms cubic-bezier(0.16, 1, 0.3, 1), visibility 360ms ease',
        pointerEvents: fadeOut ? 'none' : 'auto',
        overflow: 'hidden',
      }}
    >
      {/* Printmaker Corner Registration Marks */}
      <div aria-hidden="true" style={{ position: 'absolute', inset: 28, pointerEvents: 'none' }}>
        <svg style={{ position: 'absolute', top: 0, left: 0, width: 20, height: 20 }} viewBox="0 0 20 20" fill="none">
          <path d="M1 19V1H19" stroke="var(--aura-line-strong, rgba(31,45,38,0.2))" strokeWidth="1.2" />
        </svg>
        <svg style={{ position: 'absolute', top: 0, right: 0, width: 20, height: 20 }} viewBox="0 0 20 20" fill="none">
          <path d="M1 1H19V19" stroke="var(--aura-line-strong, rgba(31,45,38,0.2))" strokeWidth="1.2" />
        </svg>
        <svg style={{ position: 'absolute', bottom: 0, left: 0, width: 20, height: 20 }} viewBox="0 0 20 20" fill="none">
          <path d="M1 1V19H19" stroke="var(--aura-line-strong, rgba(31,45,38,0.2))" strokeWidth="1.2" />
        </svg>
        <svg style={{ position: 'absolute', bottom: 0, right: 0, width: 20, height: 20 }} viewBox="0 0 20 20" fill="none">
          <path d="M19 1V19H1" stroke="var(--aura-line-strong, rgba(31,45,38,0.2))" strokeWidth="1.2" />
        </svg>
      </div>

      {/* Center Craft Emblem */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.15rem',
          position: 'relative',
          zIndex: 10,
        }}
      >
        <svg viewBox="0 0 64 64" fill="none" width="84" height="84">
          <circle
            cx="32"
            cy="32"
            r="30"
            fill="var(--aura-oat, #EFE7DB)"
            stroke="var(--aura-line, rgba(31,45,38,0.13))"
            strokeWidth="1.5"
          />
          <path
            className="aura-bridge-arc"
            d="M12 34 Q32 12 52 34"
            stroke="var(--aura-ink, #1F2D26)"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          <line
            x1="10"
            y1="43"
            x2="54"
            y2="43"
            stroke="var(--aura-accent, #C9482C)"
            strokeWidth="3"
            strokeDasharray="6 6"
            strokeLinecap="round"
          />
        </svg>

        <div
          style={{
            fontFamily: 'var(--font-body, "Geist", sans-serif)',
            fontSize: '1.25rem',
            fontWeight: 500,
            color: 'var(--aura-ink, #1F2D26)',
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
              fontSize: '1.45rem',
              color: 'var(--aura-accent, #C9482C)',
            }}
          >
            civic ledger
          </span>
        </div>
      </div>

      <style>{`
        .aura-bridge-arc {
          stroke-dasharray: 63;
          stroke-dashoffset: 63;
          animation: auraBridgeDraw 1.2s cubic-bezier(0.16, 1, 0.3, 1) infinite;
        }

        @keyframes auraBridgeDraw {
          0%   { stroke-dashoffset: 63;  opacity: 0.35; }
          50%  { stroke-dashoffset: 0;   opacity: 1;   }
          100% { stroke-dashoffset: -63; opacity: 0.35; }
        }
      `}</style>
    </div>
  );
}
