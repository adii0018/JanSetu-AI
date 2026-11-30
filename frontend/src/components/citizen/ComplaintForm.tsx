import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Loader2,
  Mic,
  MicOff,
  ArrowUp,
  Globe,
  CheckCircle2,
  MessageCircle,
  Droplets,
  AlertTriangle,
  Zap,
  Trash2,
} from 'lucide-react';
import { submitComplaint } from '../../services/api';
import type { Complaint, Channel } from '../../services/types';
import type { ConsoleState } from './AiConsole';
import { playClick, playSubmit, playSuccess, playError } from '../../utils/sounds';
import { useAuth } from '../../context/AuthContext';

interface ComplaintFormProps {
  onConsoleUpdate: (state: ConsoleState) => void;
}

const LANGUAGES = [
  'Hindi + English',
  'Hindi',
  'English',
  'Marathi',
  'Gujarati',
  'Tamil',
  'Telugu',
  'Bengali',
  'Kannada',
  'Malayalam',
  'Punjabi',
  'Odia',
  'Assamese',
];

const QUICK_PROMPTS = [
  { label: 'No water supply', text: '10 din se paani nahi aa raha', Icon: Droplets, color: '#0284C7' },
  { label: 'Potholes near school', text: 'Potholes near school causing accidents', Icon: AlertTriangle, color: '#D97706' },
  { label: 'Sparking wire', text: 'Electric wire sparking on main road', Icon: Zap, color: '#C9482C' },
  { label: 'Drainage overflow', text: 'Drainage overflow near market area', Icon: Trash2, color: '#15803D' },
];

const ANIMATED_PLACEHOLDERS = [
  'Describe your issue in Hindi, English, Marathi, Tamil, or any dialect…',
  '“Gali 4 mein 3 din se paani nahi aa raha hai…” (Hindi)',
  '“Potholes near school gate causing traffic…” (English)',
  '“माझ्या वॉर्डात रस्त्यावरचा दिवा बंद आहे…” (Marathi)',
  '“தெருவிளக்கு எரியவில்லை, சரிசெய்யவும்…” (Tamil)',
  '“બજાર પાસે ગટર ઉભરાઈ રહી છે…” (Gujarati)',
];

export function ComplaintForm({ onConsoleUpdate }: ComplaintFormProps) {
  const { user } = useAuth();
  const [language, setLanguage] = useState('Hindi + English');
  const [text, setText] = useState('');
  const [usedVoice, setUsedVoice] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [focused, setFocused] = useState(false);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const [recognitionInstance, setRecognitionInstance] = useState<any>(null);
  const [submittedTicket, setSubmittedTicket] = useState<Complaint | null>(null);

  useEffect(() => {
    if (text.length > 0) return;
    const timer = window.setInterval(() => {
      setPlaceholderIdx((prev) => (prev + 1) % ANIMATED_PLACEHOLDERS.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [text.length]);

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
        'Odia': 'or-IN',
        'Assamese': 'as-IN',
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

  const isReady = text.trim().length >= 10 && !submitting;

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!isReady) return;
    playSubmit();
    if (isListening && recognitionInstance) {
      try { recognitionInstance.stop(); } catch { /* ignore */ }
      setIsListening(false);
    }
    setSubmitting(true);
    setSubmittedTicket(null);
    onConsoleUpdate({ phase: 'thinking', lines: [], result: null, errorMsg: null });

    const channel: Channel = usedVoice ? 'voice' : 'text';

    try {
      const result: Complaint = await submitComplaint({
        ward_id: 0,
        raw_text: text.trim(),
        language,
        channel,
        user_id: user?.id,
        user_email: user?.email,
      });
      playSuccess();
      setSubmittedTicket(result);
      onConsoleUpdate({ phase: 'done', lines: [], result, errorMsg: null });
    } catch (err: unknown) {
      playError();
      onConsoleUpdate({
        phase: 'error',
        lines: [],
        result: null,
        errorMsg: err instanceof Error ? err.message : 'Submission failed',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingBlock: '0.5rem' }}>
      {/* Centered Clean Prompt Heading */}
      <div style={{ textAlign: 'center' }}>
        <h3
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 400,
            fontSize: 'clamp(1.75rem, 3.2vw, 2.35rem)',
            letterSpacing: '-0.025em',
            color: 'var(--aura-ink)',
            margin: 0,
            lineHeight: 1.1,
          }}
        >
          What&apos;s happening in your neighbourhood?
        </h3>
        <p style={{ margin: '6px 0 0', fontSize: '0.9rem', color: 'var(--aura-muted)' }}>
          Describe the issue or tap the mic — we&apos;ll route it to the right ward.
        </p>
      </div>

      {/* Floating ChatGPT / Perplexity-Style Composer Box */}
      <form onSubmit={handleSubmit} noValidate>
        <div
          style={{
            background: 'var(--aura-paper)',
            borderRadius: 26,
            border: `1.5px solid ${
              isListening
                ? '#DC2626'
                : focused
                  ? 'var(--aura-accent)'
                  : 'var(--aura-line-strong)'
            }`,
            boxShadow: focused
              ? '0 20px 50px rgba(201, 72, 44, 0.1)'
              : '0 16px 44px rgba(26, 24, 22, 0.07)',
            padding: '1rem 1.15rem 0.85rem',
            transition: 'border-color 180ms ease, box-shadow 200ms ease',
          }}
        >
          <div style={{ position: 'relative' }}>
            {text.length === 0 && (
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  pointerEvents: 'none',
                  overflow: 'hidden',
                  fontFamily: 'var(--font-body)',
                  fontSize: '1rem',
                  lineHeight: 1.6,
                  color: 'var(--aura-muted)',
                  opacity: 0.72,
                }}
              >
                <AnimatePresence mode="wait">
                  <motion.span
                    key={placeholderIdx}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                    style={{ display: 'block' }}
                  >
                    {ANIMATED_PLACEHOLDERS[placeholderIdx]}
                  </motion.span>
                </AnimatePresence>
              </div>
            )}

            <textarea
              id="complaint-text"
              rows={3}
              value={text}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onChange={(e) => {
                setText(e.target.value);
                setUsedVoice(false);
              }}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && isReady) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              aria-label="Describe your civic issue"
              required
              minLength={10}
              maxLength={2000}
              style={{
                position: 'relative',
                zIndex: 1,
                width: '100%',
                border: 'none',
                background: 'transparent',
                outline: 'none',
                fontFamily: 'var(--font-body)',
                fontSize: '1rem',
                lineHeight: 1.6,
                color: 'var(--aura-ink)',
                resize: 'none',
              }}
            />
          </div>

          {/* Bottom Composer Action Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              marginTop: 10,
              paddingTop: 10,
              borderTop: '1px solid var(--aura-line)',
            }}
          >
            {/* Left: Language Selector + Voice Mic */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 12px',
                  borderRadius: 999,
                  background: 'var(--aura-tile)',
                  border: '1px solid var(--aura-line)',
                  fontSize: '0.8rem',
                  color: 'var(--aura-ink)',
                  cursor: 'pointer',
                }}
              >
                <Globe size={13} color="var(--aura-accent)" />
                <select
                  aria-label="Preferred language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    color: 'var(--aura-ink)',
                    fontSize: '0.8rem',
                    fontWeight: 500,
                    cursor: 'pointer',
                    fontFamily: 'var(--font-body)',
                  }}
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang} value={lang} style={{ background: 'var(--aura-paper)', color: 'var(--aura-ink)' }}>
                      {lang}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={toggleListening}
                aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 12px',
                  borderRadius: 999,
                  border: `1px solid ${isListening ? '#DC2626' : 'var(--aura-line)'}`,
                  background: isListening ? '#DC2626' : 'var(--aura-tile)',
                  color: isListening ? '#FFFFFF' : 'var(--aura-ink)',
                  fontSize: '0.8rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 160ms ease',
                }}
              >
                {isListening ? <MicOff size={14} /> : <Mic size={14} color="var(--aura-accent)" />}
                <span>{isListening ? 'Listening…' : 'Voice'}</span>
              </button>
            </div>

            {/* Right: Circular Send Arrow Button */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {text.length > 0 && (
                <span className="aura-mono" style={{ fontSize: '0.72rem', color: 'var(--aura-muted)' }}>
                  {text.length}/2000
                </span>
              )}
              <button
                type="submit"
                disabled={!isReady}
                aria-label="Submit complaint"
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  background: isReady ? 'var(--aura-ink)' : 'var(--aura-oat)',
                  color: isReady ? 'var(--aura-paper)' : 'var(--aura-muted)',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: isReady ? 'pointer' : 'not-allowed',
                  transition: 'transform 150ms ease, background 180ms ease',
                }}
              >
                {submitting ? (
                  <Loader2 size={16} style={{ animation: 'spin 0.8s linear infinite' }} />
                ) : (
                  <ArrowUp size={18} />
                )}
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Quick Prompt Suggestions Below Composer */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
        {QUICK_PROMPTS.map(({ label, text: promptText, Icon, color }) => (
          <button
            key={label}
            type="button"
            onClick={() => {
              playClick();
              setText(promptText);
              setUsedVoice(false);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              padding: '7px 14px',
              borderRadius: 999,
              border: '1px solid var(--aura-line)',
              background: text === promptText ? 'var(--aura-sage)' : 'var(--aura-paper)',
              color: 'var(--aura-ink)',
              fontSize: '0.8rem',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'background 150ms ease, transform 150ms ease',
            }}
          >
            <Icon size={14} color={color} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Inline Submitted Ticket Confirmation */}
      {submittedTicket && (
        <div
          style={{
            padding: '0.85rem 1.1rem',
            borderRadius: 16,
            background: 'var(--aura-sage)',
            border: '1px solid var(--aura-line)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--aura-ink)', fontSize: '0.88rem' }}>
            <CheckCircle2 size={17} color="var(--aura-accent)" />
            <span>
              Submitted! Tracking ID: <strong className="aura-mono">{submittedTicket.tracking_id}</strong>
            </span>
          </div>
          <span className="aura-mono" style={{ fontSize: '0.74rem', color: 'var(--aura-muted)' }}>
            {submittedTicket.category} · Urgency {submittedTicket.urgency}/100
          </span>
        </div>
      )}

      {/* Subtle WhatsApp Link */}
      <div style={{ textAlign: 'center' }}>
        <a
          href="https://wa.me/918800001915?text=Hi%20JanSetu%20I%20want%20to%20file%20a%20complaint"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.8rem',
            color: 'var(--aura-muted)',
            textDecoration: 'none',
          }}
        >
          <MessageCircle size={14} color="var(--aura-accent)" />
          <span>Prefer WhatsApp? Message +91 88000 01915</span>
        </a>
      </div>
    </div>
  );
}
