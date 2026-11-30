import React, { useState, useEffect, useCallback } from 'react';
import { Loader2, ChevronDown, Mic, MicOff, MessageCircle, Sparkles, Edit3, Send, Bot, User as UserIcon, CheckCircle2, Volume2, Globe } from 'lucide-react';
import { LanguageChips } from './LanguageChips';
import { getWards, submitComplaint } from '../../services/api';
import type { Ward, Complaint, Channel } from '../../services/types';
import type { ConsoleState } from './AiConsole';
import { ErrorState } from '../ui/ErrorState';
import { playClick, playSubmit, playSuccess, playError } from '../../utils/sounds';
import { useAuth } from '../../context/AuthContext';

interface ComplaintFormProps {
  onConsoleUpdate: (state: ConsoleState) => void;
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.85rem 1.1rem',
  border: '1.5px solid rgba(18, 53, 36, 0.12)',
  borderRadius: 20,
  fontFamily: 'var(--font-body)',
  fontSize: '0.9375rem',
  color: 'var(--ink)',
  background: '#FFFFFF',
  appearance: 'none',
  outline: 'none',
  transition: 'all 200ms ease',
};

export function ComplaintForm({ onConsoleUpdate }: ComplaintFormProps) {
  const { user } = useAuth();
  const [language, setLanguage] = useState('Hindi + English');
  const [wardId, setWardId] = useState<number | ''>('');
  const [text, setText] = useState('');
  const [usedVoice, setUsedVoice] = useState(false);
  const [wards, setWards] = useState<Ward[]>([]);
  const [wardsLoading, setWardsLoading] = useState(true);
  const [wardsError, setWardsError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [recognitionInstance, setRecognitionInstance] = useState<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      const LANG_MAP: Record<string, string> = {
        'Hindi + English': 'hi-IN',
        'Hindi': 'hi-IN',
        'English': 'en-IN',
        'Marathi': 'mr-IN',
        'Gujarati': 'gu-IN',
        'Tamil': 'ta-IN',
        'Telugu': 'te-IN',
        'Bengali': 'bn-IN',
        'Kannada': 'kn-IN',
        'Malayalam': 'ml-IN',
        'Punjabi': 'pa-IN',
      };
      rec.lang = LANG_MAP[language] || 'hi-IN';
      rec.onresult = (event: any) => {
        let t = '';
        for (let i = 0; i < event.results.length; i++) t += event.results[i][0].transcript;
        if (t.trim()) {
          setText(t);
          setUsedVoice(true);
        }
      };
      rec.onend = () => setIsListening(false);
      rec.onerror = () => setIsListening(false);
      setRecognitionInstance(rec);
      setSpeechSupported(true);
    } else {
      setSpeechSupported(false);
    }
  }, [language]);

  const toggleListening = () => {
    playClick();
    if (!recognitionInstance) {
      alert('Voice dictation requires Chrome or Edge browser.');
      return;
    }
    if (isListening) {
      try { recognitionInstance.stop(); } catch { /* ignore */ }
      setIsListening(false);
    } else {
      try {
        recognitionInstance.start();
        setIsListening(true);
        setUsedVoice(true);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const loadWards = useCallback(async () => {
    setWardsLoading(true); setWardsError(null);
    try { setWards(await getWards()); } catch { setWardsError('Could not load wards.'); } finally { setWardsLoading(false); }
  }, []);

  useEffect(() => { loadWards(); }, [loadWards]);

  const isReady = text.trim().length >= 10 && !submitting;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isReady) return;
    playSubmit();
    if (isListening && recognitionInstance) {
      try { recognitionInstance.stop(); } catch { /* ignore */ }
      setIsListening(false);
    }
    setSubmitting(true);
    onConsoleUpdate({ phase: 'thinking', lines: [], result: null, errorMsg: null });

    const channel: Channel = usedVoice ? 'voice' : 'text';

    try {
      const result: Complaint = await submitComplaint({
        ward_id: wardId ? (wardId as number) : 0,
        raw_text: text.trim(),
        language,
        channel,
        user_id: user?.id,
        user_email: user?.email,
      });
      playSuccess();
      onConsoleUpdate({ phase: 'done', lines: [], result, errorMsg: null });
    } catch (err: unknown) {
      playError();
      onConsoleUpdate({ phase: 'error', lines: [], result: null, errorMsg: err instanceof Error ? err.message : 'Submission failed' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        background: 'var(--aura-tile)',
        borderRadius: 24,
        border: '1px solid var(--aura-line)',
        boxShadow: 'var(--shadow-aura)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* ── Top Ledger Header Bar (Pastel Sky) ───────────────────────────────── */}
      <div
        style={{
          background: 'var(--pastel-sky)',
          padding: '1.25rem 1.5rem',
          color: 'var(--aura-ink)',
          borderBottom: '1px dashed var(--aura-line-strong)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.85rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
          {/* Tactile Clay Emblem */}
          <div style={{ position: 'relative' }}>
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: 15,
                background: 'var(--aura-tile)',
                border: '1px solid var(--aura-line-strong)',
                boxShadow: 'var(--shadow-aura)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Bot size={22} color="var(--aura-accent)" />
            </div>
            <span
              style={{
                position: 'absolute',
                bottom: -2,
                right: -2,
                width: 11,
                height: 11,
                borderRadius: '50%',
                background: 'var(--aura-accent)',
                border: '2px solid var(--aura-tile)',
              }}
            />
          </div>

          <div>
            <div style={{ fontWeight: 600, fontSize: '1.16rem', color: 'var(--aura-ink)', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              JanSetu Civic Intake
              <span
                className="aura-mono"
                style={{
                  fontSize: '0.68rem',
                  background: 'var(--aura-accent)',
                  color: '#FFFFFF',
                  padding: '0.16rem 0.6rem',
                  borderRadius: 100,
                }}
              >
                LIVE
              </span>
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--aura-muted)', marginTop: 2 }}>
              Speak or type in 22 Indian languages — AI parses ward &amp; urgency.
            </div>
          </div>
        </div>

        {/* Top Channel Pill */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <span className="aura-mono" style={{ fontSize: '0.72rem', background: 'var(--pastel-sky-pill)', color: 'var(--aura-ink)', padding: '0.32rem 0.75rem', borderRadius: 100, border: '1px solid var(--aura-line)' }}>
            22 Dialects · Voice + Text
          </span>
        </div>
      </div>

      {/* ── Chat Body & Conversation Thread ─────────────────────────── */}
      <div style={{ padding: '1.4rem', display: 'flex', flexDirection: 'column', gap: '1.15rem', background: 'var(--aura-paper)' }}>
        
        {/* AI Assistant Opening Message Bubble */}
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 12,
              background: 'var(--aura-oat)',
              border: '1px solid var(--aura-line)',
              color: 'var(--aura-accent)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Sparkles size={16} color="var(--aura-accent)" />
          </div>

          <div
            style={{
              background: 'var(--aura-tile)',
              borderRadius: '4px 20px 20px 20px',
              padding: '0.95rem 1.15rem',
              border: '1px solid var(--aura-line)',
              maxWidth: '92%',
            }}
          >
            <div style={{ fontWeight: 750, fontSize: '0.85rem', color: '#123524', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
              JanSetu AI
              <span style={{ fontSize: '0.7rem', fontWeight: 500, color: '#64748B' }}>• Just now</span>
            </div>
            <div style={{ fontSize: '0.9rem', color: '#334155', lineHeight: 1.55 }}>
              Namaste! Main aapka civic AI assistant hoon. Apni samasya <b>voice me bole</b> ya <b>hindi/english me type kare</b>. Niche sample chips par tap karke bhi start kar sakte hain!
            </div>
          </div>
        </div>

        {/* Quick Sample Prompts as Interactive Chat Chips */}
        <div style={{ marginLeft: '2.75rem', display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          {[
            '💧 10 din se paani nahi aa raha',
            '🛣️ Potholes near school causing accidents',
            '⚡ Electric wire sparking on main road',
            '🧹 Drainage overflow near market area',
          ].map((sample, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                playClick();
                const cleanSample = sample.replace(/^[^a-zA-Z0-9\u0900-\u097F]+/, '').trim();
                setText(cleanSample);
                setUsedVoice(false);
              }}
              style={{
                fontSize: '0.78rem',
                padding: '0.35rem 0.85rem',
                borderRadius: 100,
                background: '#FFFFFF',
                border: '1px solid rgba(18, 53, 36, 0.15)',
                color: '#123524',
                cursor: 'pointer',
                fontWeight: 600,
                boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                transition: 'all 160ms ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#F0FFF4';
                e.currentTarget.style.borderColor = '#25D366';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#FFFFFF';
                e.currentTarget.style.borderColor = 'rgba(18, 53, 36, 0.15)';
                e.currentTarget.style.transform = 'none';
              }}
            >
              {sample}
            </button>
          ))}
        </div>

        {/* Real-time Listening Waveform Visualizer Bubble */}
        {isListening && (
          <div style={{ marginLeft: '2.75rem' }}>
            <div
              style={{
                padding: '0.75rem 1.1rem',
                background: '#FEF2F2',
                border: '1px solid #FECACA',
                borderRadius: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.85rem', color: '#DC2626', fontWeight: 700 }}>
                <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: '#DC2626', boxShadow: '0 0 10px #DC2626', animation: 'pulse 0.8s infinite' }} />
                🔴 Listening… speak naturally in your language
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                {[0.4, 0.9, 0.5, 1.0, 0.6, 0.8, 0.4].map((h, idx) => (
                  <span
                    key={idx}
                    style={{
                      width: 3.5,
                      height: 18 * h,
                      borderRadius: 2,
                      background: '#DC2626',
                      animation: `pulse 0.6s infinite ease-in-out alternate ${idx * 0.1}s`,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Language Selection Chips Bar */}
        <div>
          <div className="aura-mono" style={{ fontSize: '0.75rem', color: 'var(--aura-muted)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
            <Globe size={13} color="var(--aura-accent)" /> Preferred language
          </div>
          <LanguageChips value={language} onChange={setLanguage} />
        </div>

        {/* ── Interactive Horizontal Chat Input Bar ──────────────────── */}
        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.25rem' }}>
          <div
            style={{
              background: 'var(--aura-tile)',
              borderRadius: 20,
              border: `1.5px solid ${isListening ? '#DC2626' : text.length > 0 ? 'var(--aura-accent)' : 'var(--aura-line-strong)'}`,
              padding: '0.75rem 0.9rem 0.75rem 1.1rem',
              boxShadow: 'var(--shadow-aura)',
              transition: 'all 200ms ease',
            }}
          >
            <textarea
              id="complaint-text"
              rows={4}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setUsedVoice(false);
              }}
              placeholder="Write or dictate your neighbourhood issue in Hindi, Marathi, Tamil, English, or any local dialect…"
              required
              minLength={10}
              maxLength={2000}
              style={{
                width: '100%',
                border: 'none',
                background: 'transparent',
                backgroundImage:
                  'repeating-linear-gradient(transparent, transparent 27px, var(--aura-line) 28px)',
                outline: 'none',
                fontFamily: 'var(--font-body)',
                fontSize: '0.96rem',
                lineHeight: '28px',
                color: 'var(--aura-ink)',
                resize: 'none',
                paddingTop: 2,
              }}
            />

            {/* Input Action Controls Toolbar */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--aura-line)', paddingTop: '0.6rem', marginTop: '0.35rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                {/* Voice Mic Button */}
                <button
                  type="button"
                  onClick={toggleListening}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.45rem 0.95rem',
                    borderRadius: 100,
                    background: isListening ? '#DC2626' : 'var(--aura-accent)',
                    border: 'none',
                    color: '#FFFFFF',
                    fontWeight: 500,
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    transition: 'all 180ms ease',
                  }}
                >
                  {isListening ? (
                    <>
                      <MicOff size={13} /> Stop Dictating
                    </>
                  ) : (
                    <>
                      <Mic size={13} /> Dictate Voice
                    </>
                  )}
                </button>

                <span className="aura-mono" style={{ fontSize: '0.74rem', color: 'var(--aura-muted)' }}>
                  {usedVoice ? 'Speech transcribed' : 'Text or voice'}
                </span>
              </div>

              {/* Chat Send Button */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span className="aura-mono" style={{ fontSize: '0.72rem', color: 'var(--aura-muted)' }}>{text.length}/2000</span>

                <button
                  type="submit"
                  disabled={!isReady}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.45rem',
                    padding: '0.55rem 1.25rem',
                    borderRadius: 100,
                    background: isReady ? 'var(--aura-ink)' : 'var(--aura-oat)',
                    color: isReady ? 'var(--aura-paper)' : 'var(--aura-muted)',
                    border: '1px solid var(--aura-line)',
                    fontWeight: 500,
                    fontSize: '0.86rem',
                    cursor: isReady ? 'pointer' : 'not-allowed',
                    transition: 'all 200ms ease',
                  }}
                >
                  {submitting ? (
                    <>
                      <Loader2 size={15} style={{ animation: 'spin 0.8s linear infinite' }} /> Submitting…
                    </>
                  ) : (
                    <>
                      Dispatch <Send size={14} />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* WhatsApp Bot Quick Banner underneath */}
          <div
            style={{
              padding: '0.75rem 1.1rem',
              background: 'var(--aura-sage)',
              borderRadius: 16,
              border: '1px solid var(--aura-line)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <MessageCircle size={17} color="var(--aura-accent)" />
              <span style={{ fontSize: '0.82rem', color: 'var(--aura-ink)', fontWeight: 500 }}>
                WhatsApp intake: <b>+91 88000 01915</b>
              </span>
            </div>
            <a
              href="https://wa.me/918800001915?text=Hi%20JanSetu%20I%20want%20to%20file%20a%20complaint"
              target="_blank"
              rel="noopener noreferrer"
              className="aura-mono"
              style={{
                fontSize: '0.78rem',
                color: 'var(--aura-accent)',
                textDecoration: 'none',
              }}
            >
              Open WhatsApp →
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}
