import React, { useEffect, useRef, useState } from 'react';
import { Copy, Check, FileText } from 'lucide-react';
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
        background: 'linear-gradient(135deg, var(--pastel-lavender) 0%, var(--aura-paper) 55%)',
        border: '1px solid var(--aura-line)',
        borderRadius: 26,
        padding: '1.35rem 1.5rem',
        boxShadow: '0 16px 44px rgba(26, 24, 22, 0.06)',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        color: 'var(--aura-ink)',
      }}
    >
      {/* Top Horizontal Row: Title on Left, Verified Badges on Right when done */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.85rem',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 400,
                fontSize: '1.5rem',
                letterSpacing: '-0.02em',
                color: 'var(--aura-ink)',
                margin: 0,
                lineHeight: 1.1,
              }}
            >
              Live Summary
            </h3>
            <div
              aria-label="Processing Status"
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: isThinking || phase === 'done' ? 'var(--aura-accent)' : 'var(--aura-line-strong)',
              }}
            />
            {isThinking && (
              <span className="aura-mono" style={{ fontSize: '0.72rem', color: 'var(--aura-accent)' }}>
                Reading…
              </span>
            )}
          </div>
          <p style={{ fontSize: '0.84rem', color: 'var(--aura-muted)', margin: '4px 0 0' }}>
            Instant complaint readout &amp; voice playback.
          </p>
        </div>

        {phase === 'done' && result && (
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <ResultStamp visible={true} />
            <Badge variant="ok">{result.category}</Badge>
            <Badge variant={urgencyVariant(result.urgency)}>
              Urgency {result.urgency}/100
            </Badge>
          </div>
        )}
      </div>

      {/* Systematic 2-Column Layout: Left = Tracking ID + Readout Log, Right = Talking Cat Voice Reader */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: phase === 'done' && result ? 'repeat(auto-fit, minmax(280px, 1fr))' : '1fr',
          gap: '1rem',
          alignItems: 'stretch',
        }}
      >
        {/* Left Column: Tracking ID (when done) + Readout Log */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {phase === 'done' && result && (
            <div
              style={{
                padding: '0.85rem 1rem',
                background: 'var(--aura-paper)',
                border: '1px solid var(--aura-line)',
                borderRadius: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.75rem',
              }}
            >
              <div>
                <div
                  className="aura-mono"
                  style={{
                    fontSize: '0.68rem',
                    color: 'var(--aura-muted)',
                    letterSpacing: '0.06em',
                  }}
                >
                  OFFICIAL TRACKING ID
                </div>
                <div
                  className="aura-mono"
                  style={{
                    fontSize: '1.2rem',
                    fontWeight: 700,
                    color: 'var(--aura-ink)',
                    letterSpacing: '0.04em',
                    marginTop: 2,
                  }}
                >
                  {result.tracking_id}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <button
                  onClick={handleCopyId}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.42rem 0.85rem',
                    borderRadius: 'var(--radius-pill)',
                    background: copied ? 'var(--aura-sage)' : 'var(--aura-tile)',
                    border: '1px solid var(--aura-line)',
                    color: 'var(--aura-ink)',
                    fontSize: '0.76rem',
                    fontWeight: 500,
                    fontFamily: 'var(--font-body)',
                    cursor: 'pointer',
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
                    padding: '0.42rem 0.9rem',
                    borderRadius: 'var(--radius-pill)',
                    background: 'var(--aura-ink)',
                    border: 'none',
                    color: 'var(--aura-paper)',
                    fontSize: '0.76rem',
                    fontWeight: 500,
                    fontFamily: 'var(--font-body)',
                    cursor: 'pointer',
                  }}
                >
                  <FileText size={13} />
                  <span>Print Slip</span>
                </button>
              </div>
            </div>
          )}

          {/* Readout Body */}
          <div
            ref={consoleBodyRef}
            data-lenis-prevent="true"
            style={{
              flex: 1,
              minHeight: phase === 'idle' ? 76 : 160,
              maxHeight: 280,
              overflowY: 'auto',
              overscrollBehavior: 'contain',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.8rem',
              lineHeight: 1.65,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: phase === 'idle' ? 'center' : 'flex-start',
              gap: '0.25rem',
              background: 'var(--aura-paper)',
              border: '1px solid var(--aura-line)',
              borderRadius: 18,
              padding: '0.9rem 1.1rem',
            }}
          >
            {phase === 'idle' && (
              <div style={{ padding: '0.5rem 0', textAlign: 'center', color: 'var(--aura-muted)', fontSize: '0.84rem' }}>
                Your complaint summary and tracking ID will appear here after you submit.
              </div>
            )}

            {phase === 'error' && errorMsg && (
              <div
                role="alert"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.4rem',
                  padding: '0.75rem 0.9rem',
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
        </div>

        {/* Right Column: Talking Cat Voice Reader */}
        {phase === 'done' && result && (
          <div style={{ animation: 'fade-slide-up 300ms ease forwards' }}>
            {(() => {
              const isEnglish = result.language?.toLowerCase().includes('english') && !result.language?.toLowerCase().includes('hindi');
              const ttsText = isEnglish
                ? `Your complaint regarding ${result.category} has been successfully logged. Your tracking ID is ${result.tracking_id}. Our AI priority engine has queued it for action.`
                : `Aapki ${result.category} ki shikayat darj kar li gayi hai. Aapka tracking ID ${result.tracking_id} hai. Hum jald hi iska samadhan karenge.`;
              return (
                <TTSReader
                  text={ttsText}
                  defaultLang={isEnglish ? 'en-IN' : 'hi-IN'}
                  category={result.category}
                  trackingId={result.tracking_id}
                />
              );
            })()}
          </div>
        )}
      </div>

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
