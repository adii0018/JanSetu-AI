import React, { useEffect, useRef, useState } from 'react';
import { Terminal, Copy, Check, FileText } from 'lucide-react';
import { Badge, urgencyVariant } from '../ui/Badge';
import { ResultStamp } from './ResultStamp';
import { TTSReader } from '../ui/TTSReader';
import type { Complaint } from '../../services/types';
import { playClick } from '../../utils/sounds';
import { GrievanceReceiptModal } from './GrievanceReceiptModal';

interface ConsoleState {
  phase: 'idle' | 'thinking' | 'done' | 'error';
  lines: string[];
  result: Complaint | null;
  errorMsg: string | null;
}

interface AiConsoleProps {
  state: ConsoleState;
}

const PROCESSING_LINES = [
  '▸ Receiving input payload…',
  '▸ Normalising text encoding (UTF-8)…',
  '▸ Detecting category via NLP classifier…',
  '▸ Estimating urgency score…',
  '▸ Tagging geographic location…',
  '▸ Correlating with infra & budget data…',
  '▸ Computing priority weight…',
  '▸ Writing to demand database…',
];

function useTypingLines(
  phase: ConsoleState['phase'],
  result: Complaint | null
): string[] {
  const [visibleLines, setVisibleLines] = useState<string[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const indexRef = useRef(0);

  useEffect(() => {
    if (phase === 'idle') {
      setVisibleLines([]);
      indexRef.current = 0;
      return;
    }

    if (phase === 'thinking') {
      setVisibleLines([]);
      indexRef.current = 0;

      const showNext = () => {
        const i = indexRef.current;
        if (i >= PROCESSING_LINES.length) return;
        setVisibleLines((prev) => [...prev, PROCESSING_LINES[i]]);
        indexRef.current = i + 1;
        timerRef.current = setTimeout(showNext, 380);
      };
      timerRef.current = setTimeout(showNext, 180);
    }

    if (phase === 'done' && result) {
      // Show final reconciled lines
      setVisibleLines([
        ...PROCESSING_LINES,
        `  → Category: ${result.category}`,
        `  → Urgency score: ${result.urgency}/100`,
        `  → Confidence: ${result.confidence}%`,
        `✓ Added to demand database`,
      ]);
    }

    if (phase === 'error') {
      setVisibleLines(['✗ API error — see error state below.']);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [phase, result]);

  return visibleLines;
}

export function AiConsole({ state }: AiConsoleProps) {
  const { phase, result, errorMsg } = state;
  const visibleLines = useTypingLines(phase, result);
  const consoleBodyRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);

  useEffect(() => {
    if (consoleBodyRef.current && (phase === 'thinking' || phase === 'done')) {
      consoleBodyRef.current.scrollTop = consoleBodyRef.current.scrollHeight;
    }
  }, [visibleLines, phase]);

  const handleCopyId = () => {
    if (!result?.tracking_id) return;
    playClick();
    navigator.clipboard.writeText(result.tracking_id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isThinking = phase === 'thinking';

  return (
    <div
      style={{
        background: 'var(--pastel-lavender)',
        border: '1px solid var(--aura-line)',
        borderRadius: 24,
        padding: '1.25rem',
        boxShadow: 'var(--shadow-aura)',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        minHeight: 360,
        color: 'var(--aura-ink)',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem',
          borderBottom: '1px solid var(--aura-line)',
          paddingBottom: '0.875rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Terminal size={16} color="var(--aura-accent)" aria-hidden="true" />
          <span
            className="aura-mono"
            style={{
              fontSize: '0.78rem',
              color: 'var(--aura-ink)',
              fontWeight: 500,
            }}
          >
            AI dispatch trace
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          {isThinking && (
            <span className="aura-mono" style={{ fontSize: '0.72rem', color: 'var(--aura-accent)' }}>
              Parsing…
            </span>
          )}
          <div
            aria-label="Processing Status"
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: isThinking ? 'var(--aura-accent)' : phase === 'done' ? 'var(--aura-accent)' : 'var(--aura-line-strong)',
            }}
          />
        </div>
      </div>

      {/* Animated Craft Cat — AI Voice Reader Companion (Pastel Peach) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '10px 14px',
          background: 'var(--pastel-peach)',
          borderRadius: 16,
          border: '1px solid var(--aura-line)',
        }}
      >
        <svg
          width="46"
          height="46"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          style={{ flexShrink: 0 }}
        >
          {/* Tail wagging */}
          <path
            d="M48 48 Q58 42 54 30"
            stroke="var(--aura-accent)"
            strokeWidth="3"
            strokeLinecap="round"
            style={{ transformOrigin: '48px 48px', animation: 'catTailWag 2.8s ease-in-out infinite' }}
          />
          {/* Cat head & ears */}
          <path
            d="M14 26 L18 10 L28 20 H36 L46 10 L50 26 C53 34 48 50 32 50 C16 50 11 34 14 26 Z"
            fill="var(--aura-tile)"
            stroke="var(--aura-ink)"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Inner ears */}
          <path d="M19 15 L24 20 L18 22 Z" fill="var(--aura-blush)" />
          <path d="M45 15 L40 20 L46 22 Z" fill="var(--aura-blush)" />
          {/* Blinking eyes */}
          <circle cx="25" cy="31" r="2.5" fill="var(--aura-ink)" style={{ transformOrigin: '25px 31px', animation: 'catBlink 4s infinite' }} />
          <circle cx="39" cy="31" r="2.5" fill="var(--aura-ink)" style={{ transformOrigin: '39px 31px', animation: 'catBlink 4s infinite' }} />
          {/* Nose & speaking mouth */}
          <polygon points="30,36 34,36 32,38.5" fill="var(--aura-accent)" />
          <path
            d={isThinking || phase === 'done' ? 'M28 41 Q32 46 36 41' : 'M28 41 Q32 43 36 41'}
            stroke="var(--aura-ink)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>

        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="aura-mono" style={{ fontSize: '0.74rem', color: 'var(--aura-accent)', fontWeight: 500 }}>
              AI Voice Reader · Smart Voice
            </span>
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--aura-ink)', marginTop: 2 }}>
            {isThinking
              ? '“Listening & stitching your ward docket…”'
              : phase === 'done'
              ? '“Docket ready! Tap Read Aloud below for native audio.”'
              : '“Spoken audio feedback in citizen’s native language.”'}
          </div>
        </div>
        <style>{`
          @keyframes catBlink {
            0%, 92%, 100% { transform: scaleY(1); }
            96% { transform: scaleY(0.1); }
          }
          @keyframes catTailWag {
            0%, 100% { transform: rotate(-6deg); }
            50% { transform: rotate(8deg); }
          }
        `}</style>
      </div>

      {/* Console body */}
      <div
        ref={consoleBodyRef}
        style={{
          flex: 1,
          maxHeight: 220,
          overflowY: 'auto',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.8rem',
          lineHeight: 1.75,
          display: 'flex',
          flexDirection: 'column',
          gap: '0.25rem',
          background: 'var(--aura-tile)',
          border: '1px dashed var(--aura-line-strong)',
          borderRadius: 14,
          padding: '0.9rem 1rem',
        }}
      >
        {phase === 'idle' && (
          <div style={{ padding: '1.5rem 0', textAlign: 'center', color: 'var(--aura-muted)', fontStyle: 'italic', fontSize: '0.85rem' }}>
            Submit a grievance on the left to watch live AI entity extraction &amp; priority scoring…
          </div>
        )}

        {phase === 'error' && errorMsg && (
          <div
            role="alert"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
              padding: '0.875rem 1rem',
              background: 'var(--aura-blush)',
              border: '1px solid var(--aura-accent)',
              borderRadius: 12,
              color: 'var(--aura-accent)',
            }}
          >
            <span style={{ fontWeight: 600 }}>✗ Submission failed</span>
            <span style={{ color: 'var(--aura-muted)', fontSize: '0.75rem' }}>{errorMsg}</span>
          </div>
        )}

        {(phase === 'thinking' || phase === 'done') &&
          visibleLines.map((line, i) => {
            const isSuccess = line.startsWith('✓');
            const isResult = line.startsWith('  →');
            return (
              <div
                key={i}
                style={{
                  color: isSuccess
                    ? 'var(--aura-accent)'
                    : isResult
                    ? 'var(--aura-ink)'
                    : 'var(--aura-muted)',
                  fontWeight: isSuccess ? 600 : 400,
                }}
              >
                {line}
              </div>
            );
          })}
      </div>

      {/* Result reveal */}
      {phase === 'done' && result && (
        <div
          style={{
            borderTop: '1px solid rgba(255,255,255,0.1)',
            paddingTop: '1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            animation: 'fade-slide-up 300ms ease forwards',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
            <ResultStamp visible={true} />

            {/* Badges */}
            <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap' }}>
              <Badge variant="ok">{result.category}</Badge>
              <Badge variant={urgencyVariant(result.urgency)}>
                Urgency {result.urgency}/100
              </Badge>
            </div>
          </div>

          {/* Tracking ID Copy Box */}
          <div
            style={{
              padding: '0.75rem 1rem',
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(111,191,115,0.2)',
              borderRadius: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.6875rem',
                  color: 'rgba(255,255,255,0.45)',
                  letterSpacing: '0.06em',
                }}
              >
                OFFICIAL TRACKING ID
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  color: 'var(--leaf-light)',
                  letterSpacing: '0.05em',
                  marginTop: 2,
                }}
              >
                {result.tracking_id}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <button
                onClick={handleCopyId}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.35rem 0.75rem',
                  borderRadius: 'var(--radius-pill)',
                  background: copied ? 'var(--moss)' : 'rgba(255,255,255,0.1)',
                  border: 'none',
                  color: '#fff',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  fontFamily: 'var(--font-body)',
                  cursor: 'pointer',
                  transition: 'all 150ms ease',
                }}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span>{copied ? 'Copied!' : 'Copy ID'}</span>
              </button>

              <button
                onClick={() => {
                  playClick();
                  setShowReceipt(true);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.35rem 0.85rem',
                  borderRadius: 'var(--radius-pill)',
                  background: '#25D366',
                  border: 'none',
                  color: '#123524',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  fontFamily: 'var(--font-body)',
                  cursor: 'pointer',
                  transition: 'all 150ms ease',
                }}
              >
                <FileText size={13} />
                <span>Print Slip</span>
              </button>
            </div>
          </div>

          {/* AI Voice Reader */}
          <div>
            {(() => {
              const isEnglish = result.language?.toLowerCase().includes('english') && !result.language?.toLowerCase().includes('hindi');
              const ttsText = isEnglish
                ? `Your complaint regarding ${result.category} has been successfully logged. Your tracking ID is ${result.tracking_id}. Our AI priority engine has queued it for action.`
                : `Aapki ${result.category} ki shikayat darj kar li gayi hai. Aapka tracking ID ${result.tracking_id} hai. Hum jald hi iska samadhan karenge.`;
              return (
                <TTSReader
                  text={ttsText}
                  defaultLang={isEnglish ? 'en-IN' : 'hi-IN'}
                />
              );
            })()}
          </div>
        </div>
      )}

      {/* Official Printable Grievance Receipt Slip */}
      {result && (
        <GrievanceReceiptModal
          complaint={result}
          isOpen={showReceipt}
          onClose={() => setShowReceipt(false)}
        />
      )}
    </div>
  );
}

export type { ConsoleState };
