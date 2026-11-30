import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Loader2, Sparkles, Globe, FastForward } from 'lucide-react';
import { synthesizeTTS, synthesizeTTSAudio } from '../../services/api';
import { playClick, playTick } from '../../utils/sounds';

interface TTSReaderProps {
  text: string;
  defaultLang?: string;
  compact?: boolean;
  label?: string;
  category?: string;
  trackingId?: string;
}

const FEMALE_VOICE_HINTS = [
  'swara',
  'kalpana',
  'heera',
  'neerja',
  'ananya',
  'lekha',
  'veena',
  'priya',
  'shruti',
  'tanvi',
  'pallavi',
  'meera',
  'kavya',
  'asha',
  'divya',
  'rani',
  'female',
  'woman',
  'google',
];

const MALE_VOICE_HINTS = ['madhur', 'hemant', 'prabhat', 'ravi', 'aarav', 'male', 'man', 'david', 'mark'];

function pickFemaleVoice(voices: SpeechSynthesisVoice[], langCode: string): SpeechSynthesisVoice | undefined {
  const prefix = langCode.toLowerCase().slice(0, 2);
  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix) || v.lang.toLowerCase().includes(prefix));
  const pool = matching.length > 0 ? matching : voices;

  const scoreVoice = (v: SpeechSynthesisVoice) => {
    const name = v.name.toLowerCase();
    let score = 0;
    if (v.lang.toLowerCase() === langCode.toLowerCase()) score += 5;
    if (FEMALE_VOICE_HINTS.some((h) => name.includes(h))) score += 20;
    if (MALE_VOICE_HINTS.some((h) => name.includes(h))) score -= 20;
    return score;
  };

  return [...pool].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0];
}

function getNativeAnnouncement(langCode: string, category?: string, trackingId?: string, fallbackText?: string): string {
  if (!category || !trackingId) return fallbackText || '';
  switch (langCode) {
    case 'mr-IN':
      return `तुमची ${category} संबंधित तक्रार नोंदवली गेली आहे. तुमचा ट्रॅकिंग आयडी ${trackingId} आहे. आम्ही लवकरच यावर कारवाई करू.`;
    case 'gu-IN':
      return `તમારી ${category} અંગેની ફરિયાદ નોંધાઈ ગઈ છે. તમારો ટ્રેકિંગ આઈડી ${trackingId} છે. અમે જલ્દીથી તેનો ઉકેल લાવીશું.`;
    case 'ta-IN':
      return `உங்கள் ${category} தொடர்பான புகார் பதிவு செய்யப்பட்டுள்ளது. உங்கள் கண்காணிப்பு எண் ${trackingId}. விரைவில் நடவடிக்கை எடுக்கப்படும்.`;
    case 'te-IN':
      return `మీ ${category} ఫిర్యాదు నమోదు చేయబడింది. మీ ట్రాకింగ్ ఐడి ${trackingId}. త్వరలోనే చర్య తీసుకుంటాము.`;
    case 'bn-IN':
      return `আপনার ${category} সংক্রান্ত অভিযোগ নথিভুক্ত করা হয়েছে। আপনার ট্র্যাকিং আইডি ${trackingId}। শীঘ্রই ব্যবস্থা নেওয়া হবে।`;
    case 'kn-IN':
      return `ನಿಮ್ಮ ${category} ದೂರು ದಾಖಲಾಗಿದೆ. ನಿಮ್ಮ ಟ್ರ್ಯಾಕಿಂಗ್ ಐಡಿ ${trackingId}. ಶೀಘ್ರದಲ್ಲೇ ಕ್ರಮ ಕೈಗೊಳ್ಳಲಾಗುವುದು.`;
    case 'ml-IN':
      return `നിങ്ങളുടെ ${category} പരാതി രജിസ്റ്റർ ചെയ്തിട്ടുണ്ട്. നിങ്ങളുടെ ട്രാക്കിംഗ് ഐഡി ${trackingId} ആണ്. ഉടൻ നടപടി സ്വീകരിക്കും.`;
    case 'pa-IN':
      return `ਤੁਹਾਡੀ ${category} ਦੀ ਸ਼ਿਕਾਇਤ ਦਰਜ ਕਰ ਲਈ ਗਈ ਹੈ। ਤੁਹਾਡਾ ਟਰੈਕਿੰਗ ਆਈਡੀ ${trackingId} ਹੈ। ਜਲਦੀ ਹੀ ਕਾਰਵਾਈ ਕੀਤੀ ਜਾਵੇਗੀ।`;
    case 'en-IN':
      return `Your complaint regarding ${category} has been logged. Your tracking ID is ${trackingId}. Our ward team will review it shortly.`;
    case 'hi-IN':
    default:
      return `आपकी ${category} की शिकायत दर्ज कर ली गई है। आपका ट्रैकिंग आईडी ${trackingId} है। हम जल्द ही इसका समाधान करेंगे।`;
  }
}

export const SUPPORTED_LANGS = [
  { code: 'hi-IN', label: 'Hindi (हिन्दी)' },
  { code: 'mr-IN', label: 'Marathi (मराठी)' },
  { code: 'gu-IN', label: 'Gujarati (ગુજરાતી)' },
  { code: 'ta-IN', label: 'Tamil (தமிழ்)' },
  { code: 'te-IN', label: 'Telugu (తెలుగు)' },
  { code: 'bn-IN', label: 'Bengali (বাংলা)' },
  { code: 'kn-IN', label: 'Kannada (ಕನ್ನಡ)' },
  { code: 'ml-IN', label: 'Malayalam (മലയാളം)' },
  { code: 'pa-IN', label: 'Punjabi (ਪੰਜਾਬੀ)' },
  { code: 'en-IN', label: 'English' },
];

export const TTSReader: React.FC<TTSReaderProps> = ({
  text,
  defaultLang = 'hi-IN',
  compact = false,
  label = 'Suniye (Listen)',
  category,
  trackingId,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState<string>(defaultLang);
  const [speed, setSpeed] = useState<number>(1.0);
  const [spokenText, setSpokenText] = useState<string | null>(null);
  const [isNvidiaEngine, setIsNvidiaEngine] = useState<boolean>(true);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  const stopAllAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
  };

  // Stop speech synthesis and audio when component unmounts or text changes
  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, [text]);

  const handlePlayTTS = async () => {
    if (!text || !text.trim()) return;
    playClick();

    if (isPlaying) {
      stopAllAudio();
      return;
    }

    setIsLoading(true);
    const nativeTemplate = getNativeAnnouncement(language, category, trackingId, text);
    let textToSpeak = nativeTemplate || text;
    setSpokenText(textToSpeak);

    // 1. Try real multi-language Female Neural Audio from backend (edge-tts)
    try {
      const audioBlob = await synthesizeTTSAudio({
        text: textToSpeak,
        language,
        voice: 'female',
        speed,
      });
      if (audioBlob && audioBlob.size > 100) {
        const url = URL.createObjectURL(audioBlob);
        audioUrlRef.current = url;
        const audio = new Audio(url);
        audioRef.current = audio;
        audio.onended = () => stopAllAudio();
        audio.onerror = () => stopAllAudio();
        setIsLoading(false);
        setIsPlaying(true);
        await audio.play();
        return;
      }
    } catch (err) {
      console.warn('Backend neural audio fallback to browser speechSynthesis:', err);
    }

    // 2. Fallback to browser Web SpeechSynthesis with female voice preference
    if (!category || !trackingId) {
      try {
        const res = await synthesizeTTS({ text, language, speed });
        if (res && res.spoken_text) {
          textToSpeak = res.spoken_text;
          setSpokenText(res.spoken_text);
          setIsNvidiaEngine(res.nvidia_active);
        }
      } catch {
        setIsNvidiaEngine(false);
      }
    }

    setIsLoading(false);

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();

      const speakNow = () => {
        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        utterance.lang = language;
        utterance.rate = speed;
        utterance.pitch = 1.06;

        const voices = window.speechSynthesis.getVoices();
        const femaleVoice = pickFemaleVoice(voices, language);
        if (femaleVoice) {
          utterance.voice = femaleVoice;
        }

        utterance.onend = () => setIsPlaying(false);
        utterance.onerror = () => setIsPlaying(false);

        utteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
        setIsPlaying(true);
      };

      if (window.speechSynthesis.getVoices().length === 0) {
        window.speechSynthesis.onvoiceschanged = () => {
          window.speechSynthesis.onvoiceschanged = null;
          speakNow();
        };
      } else {
        speakNow();
      }
    } else {
      alert('Your browser does not support audio speech synthesis.');
    }
  };

  const toggleLanguage = (e: React.MouseEvent) => {
    e.stopPropagation();
    playTick();
    const codes = SUPPORTED_LANGS.map((l) => l.code);
    const currIndex = codes.indexOf(language);
    const nextLang = codes[(currIndex + 1) % codes.length];
    setLanguage(nextLang);
    setSpokenText(null); // Reset cache for new language
    if (isPlaying) {
      stopAllAudio();
    }
  };

  const cycleSpeed = (e: React.MouseEvent) => {
    e.stopPropagation();
    playTick();
    const speeds = [0.8, 1.0, 1.25, 1.5];
    const currentIndex = speeds.indexOf(speed);
    const nextSpeed = speeds[(currentIndex + 1) % speeds.length];
    setSpeed(nextSpeed);
    if (isPlaying) {
      stopAllAudio();
    }
  };

  const activeLangLabel = SUPPORTED_LANGS.find((l) => l.code === language)?.label || 'Hindi (हिन्दी)';

  if (compact) {
    return (
      <button
        onClick={handlePlayTTS}
        disabled={isLoading}
        title={isPlaying ? 'Stop Audio' : `Listen via Voice Reader (${activeLangLabel})`}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.375rem',
          padding: '0.3rem 0.75rem',
          borderRadius: 'var(--radius-pill)',
          fontSize: '0.75rem',
          fontWeight: 600,
          fontFamily: 'var(--font-body)',
          cursor: 'pointer',
          background: isPlaying ? 'var(--deep-moss)' : 'var(--leaf-pale)',
          color: isPlaying ? '#fff' : 'var(--moss)',
          border: '1px solid var(--leaf-light)',
          transition: 'all 180ms ease',
        }}
      >
        {isLoading ? (
          <Loader2 size={13} style={{ animation: 'spin 0.8s linear infinite' }} />
        ) : isPlaying ? (
          <>
            <VolumeX size={13} />
            <span>Stop</span>
            <span style={{ display: 'flex', gap: 2, alignItems: 'flex-end', height: 12, marginLeft: 4 }}>
              <span style={{ width: 2, height: 10, background: '#fff', animation: 'bounce 0.8s infinite 0ms' }} />
              <span style={{ width: 2, height: 12, background: '#fff', animation: 'bounce 0.8s infinite 150ms' }} />
              <span style={{ width: 2, height: 6, background: '#fff', animation: 'bounce 0.8s infinite 300ms' }} />
            </span>
          </>
        ) : (
          <>
            <Volume2 size={13} />
            <span>{label}</span>
          </>
        )}
      </button>
    );
  }

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, var(--pastel-peach) 0%, var(--aura-paper) 68%)',
        border: '1px solid var(--aura-line)',
        borderRadius: 20,
        padding: '1rem 1.15rem',
        color: 'var(--aura-ink)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.85rem',
        fontFamily: 'var(--font-body)',
        boxShadow: '0 8px 24px rgba(26, 24, 22, 0.05)',
      }}
    >
      {/* Top Row: Talking Cat + Speech Bubble + Language/Speed Pills */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flex: 1, minWidth: 220 }}>
          {/* Talking Cat Sticker */}
          <div
            style={{
              width: 58,
              height: 60,
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              animation: isPlaying
                ? 'ttsCatTalk 0.65s ease-in-out infinite alternate'
                : 'ttsCatIdle 3.2s ease-in-out infinite',
            }}
          >
            <img
              src="/images/aura/voice-cat.png"
              alt="JanSetu Talking Voice Cat"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                filter: 'drop-shadow(0 4px 8px rgba(26, 24, 22, 0.14))',
              }}
            />
          </div>

          {/* Speech Bubble */}
          <div
            style={{
              background: 'var(--aura-paper)',
              border: '1px solid var(--aura-line)',
              borderRadius: '16px 16px 16px 4px',
              padding: '0.55rem 0.85rem',
              boxShadow: '0 4px 12px rgba(26, 24, 22, 0.04)',
              flex: 1,
            }}
          >
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--aura-ink)', display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
              <span>AI Voice Reader</span>
              {isNvidiaEngine && (
                <span
                  className="aura-mono"
                  style={{
                    fontSize: '0.64rem',
                    background: 'var(--aura-sage)',
                    color: 'var(--aura-ink)',
                    padding: '0.1rem 0.45rem',
                    borderRadius: 999,
                    border: '1px solid var(--aura-line)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 3,
                    fontWeight: 500,
                  }}
                >
                  <Sparkles size={10} color="var(--aura-accent)" /> Smart Voice
                </span>
              )}
              {isPlaying && (
                <span style={{ display: 'inline-flex', gap: 2, alignItems: 'flex-end', height: 11, marginLeft: 2 }}>
                  {[0.5, 1, 0.65, 0.9].map((h, i) => (
                    <span
                      key={i}
                      style={{
                        width: 2.5,
                        height: 11 * h,
                        background: 'var(--aura-accent)',
                        borderRadius: 2,
                        animation: `ttsWave 0.55s ease-in-out infinite alternate ${i * 0.12}s`,
                      }}
                    />
                  ))}
                </span>
              )}
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--aura-muted)', marginTop: 2 }}>
              {isPlaying
                ? `“Meow~ Reading aloud in ${activeLangLabel}…”`
                : 'Spoken audio feedback in citizen’s native language'}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          {/* Language Selector Button */}
          <button
            type="button"
            onClick={toggleLanguage}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.35rem 0.7rem',
              borderRadius: 'var(--radius-pill)',
              background: 'var(--aura-paper)',
              border: '1px solid var(--aura-line)',
              color: 'var(--aura-ink)',
              fontSize: '0.75rem',
              fontWeight: 500,
              cursor: 'pointer',
            }}
            title="Switch Spoken Language"
          >
            <Globe size={12} color="var(--aura-accent)" />
            <span>{activeLangLabel}</span>
          </button>

          {/* Speed Selector Button */}
          <button
            type="button"
            onClick={cycleSpeed}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.25rem',
              padding: '0.35rem 0.65rem',
              borderRadius: 'var(--radius-pill)',
              background: 'var(--aura-paper)',
              border: '1px solid var(--aura-line)',
              color: 'var(--aura-ink)',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
            title="Speech Speed Multiplier"
          >
            <FastForward size={12} color="var(--aura-accent)" />
            <span>{speed}x</span>
          </button>
        </div>
      </div>

      {/* Main Play Action Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={handlePlayTTS}
          disabled={isLoading}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            padding: '0.58rem 1.2rem',
            borderRadius: 'var(--radius-pill)',
            fontWeight: 600,
            fontSize: '0.82rem',
            fontFamily: 'var(--font-body)',
            cursor: 'pointer',
            border: 'none',
            background: isPlaying ? '#DC2626' : 'var(--aura-accent)',
            color: isPlaying ? '#FFFFFF' : 'var(--aura-paper)',
            boxShadow: isPlaying ? '0 4px 14px rgba(220,38,38,0.28)' : '0 4px 14px rgba(201,72,44,0.24)',
            transition: 'all 180ms ease',
          }}
        >
          {isLoading ? (
            <>
              <Loader2 size={15} style={{ animation: 'spin 0.8s linear infinite' }} />
              <span>Preparing Voice…</span>
            </>
          ) : isPlaying ? (
            <>
              <VolumeX size={15} />
              <span>Stop Playing</span>
            </>
          ) : (
            <>
              <Volume2 size={15} />
              <span>Play Audio Announcement</span>
            </>
          )}
        </button>

        {isPlaying && (
          <span className="aura-mono" style={{ fontSize: '0.74rem', color: 'var(--aura-accent)' }}>
            Playing audio…
          </span>
        )}
      </div>

      {spokenText && (
        <div
          style={{
            fontSize: '0.82rem',
            color: 'var(--aura-ink)',
            fontStyle: 'italic',
            background: 'var(--aura-tile)',
            padding: '0.65rem 0.9rem',
            borderRadius: 12,
            borderLeft: '3px solid var(--aura-accent)',
            border: '1px solid var(--aura-line)',
            lineHeight: 1.5,
          }}
        >
          &ldquo;{spokenText}&rdquo;
        </div>
      )}

      <style>{`
        @keyframes ttsCatIdle {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-2px) rotate(-2deg); }
        }
        @keyframes ttsCatTalk {
          0% { transform: translateY(0px) scale(1) rotate(-2deg); }
          100% { transform: translateY(-4px) scale(1.06) rotate(2deg); }
        }
        @keyframes ttsWave {
          from { transform: scaleY(0.45); }
          to { transform: scaleY(1.1); }
        }
      `}</style>
    </div>
  );
};

export default TTSReader;
