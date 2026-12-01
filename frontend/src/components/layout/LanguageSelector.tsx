import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, ChevronDown, Check, Search } from 'lucide-react';
import { playClick, playTick } from '../../utils/sounds';
import { useAura } from '../../aura/AuraContext';

export interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag?: string;
}

export const LANGUAGES: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇮🇳' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', flag: '🇮🇳' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', flag: '🇮🇳' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', flag: '🇮🇳' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', flag: '🇮🇳' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', flag: '🇮🇳' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', flag: '🇮🇳' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', flag: '🇮🇳' },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', flag: '🇮🇳' },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া', flag: '🇮🇳' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', flag: '🇮🇳' },
  { code: 'sa', name: 'Sanskrit', nativeName: 'संस्कृतम्', flag: '🇮🇳' },
  { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', flag: '🇮🇳' },
  { code: 'gom', name: 'Konkani', nativeName: 'कोंकणी', flag: '🇮🇳' },
  { code: 'mai', name: 'Maithili', nativeName: 'मैथिली', flag: '🇮🇳' },
  { code: 'doi', name: 'Dogri', nativeName: 'डोगरी', flag: '🇮🇳' },
  { code: 'mni-Mtei', name: 'Manipuri', nativeName: 'ꯃꯤꯇꯩꯂꯣꯟ', flag: '🇮🇳' },
  { code: 'ks', name: 'Kashmiri', nativeName: 'कश्मीरी', flag: '🇮🇳' },
  { code: 'brx', name: 'Bodo', nativeName: 'बड़ो', flag: '🇮🇳' },
  { code: 'sat', name: 'Santali', nativeName: 'ସାନ୍ତାଳୀ', flag: '🇮🇳' },
];

declare global {
  interface Window {
    google?: any;
    googleTranslateElementInit?: () => void;
  }
}

export function LanguageSelector({
  dropDirection = 'down',
}: {
  dropDirection?: 'down' | 'up';
}) {
  const { reducedMotion } = useAura();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState<Language>(LANGUAGES[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const langPulseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    // Read saved language preference
    const savedCode = localStorage.getItem('jansetu_lang') || 'en';
    const matched = LANGUAGES.find((l) => l.code === savedCode) || LANGUAGES[0];
    setSelectedLang(matched);

    // Initialize Google Translate script dynamically if not present
    if (!document.getElementById('google-translate-script')) {
      window.googleTranslateElementInit = () => {
        if (window.google && window.google.translate) {
          new window.google.translate.TranslateElement(
            {
              pageLanguage: 'en',
              includedLanguages: LANGUAGES.map((l) => l.code).join(','),
              layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
              autoDisplay: false,
            },
            'google_translate_element'
          );
        }
      };
      const script = document.createElement('script');
      script.id = 'google-translate-script';
      script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      document.body.appendChild(script);
    }

    // Aggressively suppress Google Translate top banner iframe
    const bannerSuppressor = setInterval(() => {
      if (document.body.style.top && document.body.style.top !== '0px') {
        document.body.style.top = '0px';
        document.body.style.position = 'static';
      }
      const bannerFrames = document.querySelectorAll(
        '.goog-te-banner-frame, iframe.goog-te-banner-frame, .VIpgJd-yD051d-Lg4t2b'
      );
      bannerFrames.forEach((el) => {
        const elem = el as HTMLElement;
        elem.style.display = 'none';
        elem.style.visibility = 'hidden';
      });
    }, 300);

    return () => clearInterval(bannerSuppressor);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      if (langPulseTimerRef.current !== null) {
        window.clearTimeout(langPulseTimerRef.current);
      }
    };
  }, []);

  const triggerLanguagePulse = () => {
    if (reducedMotion || typeof document === 'undefined') return;
    if (langPulseTimerRef.current !== null) {
      window.clearTimeout(langPulseTimerRef.current);
    }
    const root = document.documentElement;
    root.classList.remove('aura-lang-switching');
    // Force reflow so rapid switches replay the dissolve
    void root.offsetWidth;
    root.classList.add('aura-lang-switching');
    langPulseTimerRef.current = window.setTimeout(() => {
      root.classList.remove('aura-lang-switching');
      langPulseTimerRef.current = null;
    }, 500);
  };

  const handleSelectLanguage = (lang: Language) => {
    playTick();
    setSelectedLang(lang);
    setIsOpen(false);
    setSearchQuery('');
    localStorage.setItem('jansetu_lang', lang.code);
    triggerLanguagePulse();

    // Set Google Translate cookie
    const hostname = window.location.hostname;
    document.cookie = `googtrans=/en/${lang.code}; path=/;`;
    document.cookie = `googtrans=/en/${lang.code}; path=/; domain=${hostname};`;

    // Try to change native combo box if already rendered
    const combo = document.querySelector('.goog-te-combo') as HTMLSelectElement | null;
    if (combo) {
      combo.value = lang.code;
      combo.dispatchEvent(new Event('change'));
    } else {
      window.location.reload();
    }
  };

  const filteredLanguages = LANGUAGES.filter(
    (l) =>
      l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.nativeName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div ref={dropdownRef} style={{ position: 'relative' }}>
      {/* Hidden Google Translate anchor */}
      <div id="google_translate_element" style={{ display: 'none', height: 0, overflow: 'hidden' }} />

      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => { playClick(); setIsOpen(!isOpen); }}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.45rem',
          padding: '0.45rem 0.85rem',
          borderRadius: 999,
          background: isOpen ? 'var(--aura-oat)' : 'var(--aura-tile)',
          border: '1px solid var(--aura-line)',
          color: 'var(--aura-ink)',
          fontWeight: 500,
          fontSize: '0.8125rem',
          cursor: 'pointer',
          transition: 'all 180ms ease',
          whiteSpace: 'nowrap',
          fontFamily: 'var(--font-body)',
        }}
        title="Select Language / भाषा चुनें"
      >
        <Globe size={15} color="var(--aura-accent)" />
        <span>{selectedLang.nativeName}</span>
        <ChevronDown
          size={14}
          style={{
            transform: isOpen ? 'rotate(180deg)' : 'none',
            transition: 'transform 200ms ease',
            color: 'var(--aura-muted)',
          }}
        />
      </button>

      {/* Language Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={
              reducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    scale: 0.94,
                    y: dropDirection === 'up' ? 8 : -8,
                    filter: 'blur(4px)',
                  }
            }
            animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    scale: 0.95,
                    y: dropDirection === 'up' ? 6 : -6,
                    filter: 'blur(3px)',
                  }
            }
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'absolute',
              ...(dropDirection === 'up'
                ? { bottom: 'calc(100% + 10px)', left: 0, transformOrigin: 'bottom left' }
                : { top: 'calc(100% + 8px)', right: 0, transformOrigin: 'top right' }),
              width: 'min(280px, calc(100vw - 36px))',
              maxHeight: 'min(370px, 55dvh)',
              background: 'var(--aura-tile)',
              borderRadius: 20,
              boxShadow: 'var(--shadow-aura-lift)',
              border: '1px solid var(--aura-line-strong)',
              padding: '0.65rem',
              zIndex: 1000,
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
            }}
          >
            {/* Header */}
            <div style={{ padding: '0.35rem 0.5rem 0.5rem', borderBottom: '1px solid var(--aura-line)' }}>
              <div
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  color: 'var(--aura-accent)',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  marginBottom: '0.45rem',
                }}
              >
                🌐 Select Language — 22 Languages
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.35rem 0.65rem',
                  borderRadius: 12,
                  background: 'var(--aura-oat)',
                  border: '1px solid var(--aura-line)',
                }}
              >
                <Search size={13} color="var(--aura-muted)" />
                <input
                  type="text"
                  placeholder="Search language..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    outline: 'none',
                    fontSize: '0.8125rem',
                    color: 'var(--aura-ink)',
                    width: '100%',
                    fontWeight: 500,
                    fontFamily: 'var(--font-body)',
                  }}
                  autoFocus
                />
              </div>
            </div>

            {/* Language List */}
            <div style={{ overflowY: 'auto', maxHeight: 255, display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {filteredLanguages.map((lang) => {
                const isSelected = selectedLang.code === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleSelectLanguage(lang)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.5rem 0.65rem',
                      borderRadius: 12,
                      border: 'none',
                      background: isSelected ? 'var(--aura-accent-pale)' : 'transparent',
                      color: isSelected ? 'var(--aura-accent)' : 'var(--aura-ink)',
                      fontWeight: isSelected ? 700 : 500,
                      fontSize: '0.8125rem',
                      cursor: 'pointer',
                      transition: 'background 140ms ease',
                      textAlign: 'left',
                      fontFamily: 'var(--font-body)',
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.background = 'var(--aura-oat)';
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontSize: '0.9rem' }}>{lang.flag}</span>
                      <span>{lang.nativeName}</span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--aura-muted)', fontWeight: 400 }}>
                        ({lang.name})
                      </span>
                    </div>
                    {isSelected && <Check size={14} color="var(--aura-accent)" strokeWidth={3} />}
                  </button>
                );
              })}
              {filteredLanguages.length === 0 && (
                <div style={{ padding: '1rem', textAlign: 'center', fontSize: '0.8125rem', color: 'var(--aura-muted)' }}>
                  No language found for "{searchQuery}"
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
