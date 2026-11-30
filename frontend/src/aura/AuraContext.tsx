import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { useAuraSmoothScroll } from './motion';

export type AuraTheme = 'light' | 'dark' | 'system';

export interface AuraConfig {
  productName: string;
  tagline: string;
  accentHex?: string;
  theme?: AuraTheme;
}

interface AuraContextValue {
  config: AuraConfig;
  theme: AuraTheme;
  setTheme: (t: AuraTheme) => void;
  toggleTheme: () => void;
  reducedMotion: boolean;
  setReducedMotion: (v: boolean) => void;
  toggleReducedMotion: () => void;
}

const DEFAULT_CONFIG: AuraConfig = {
  productName: 'JanSetu',
  tagline: 'Civic voices, stitched into action',
  accentHex: '#C9482C',
  theme: 'light',
};

const AuraContext = createContext<AuraContextValue | null>(null);

export function AuraProvider({
  children,
  config: initialConfig,
}: {
  children: React.ReactNode;
  config?: Partial<AuraConfig>;
}) {
  const mergedConfig = useMemo(
    () => ({ ...DEFAULT_CONFIG, ...initialConfig }),
    [initialConfig]
  );

  const [theme, setTheme] = useState<AuraTheme>(() => {
    if (typeof window === 'undefined') return mergedConfig.theme ?? 'light';
    const saved = localStorage.getItem('aura_theme') as AuraTheme | null;
    return saved || mergedConfig.theme || 'light';
  });

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const saved = localStorage.getItem('aura_reduced_motion');
    if (saved !== null) return saved === 'true';
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });

  // Apply data-theme & accent override on root
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    localStorage.setItem('aura_theme', theme);
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-reduced-motion', String(reducedMotion));
    localStorage.setItem('aura_reduced_motion', String(reducedMotion));
  }, [reducedMotion]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.style.removeProperty('--aura-accent');
    } else if (mergedConfig.accentHex) {
      document.documentElement.style.setProperty('--aura-accent', mergedConfig.accentHex);
    }
  }, [mergedConfig.accentHex, theme]);

  useAuraSmoothScroll(reducedMotion);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const toggleReducedMotion = () => {
    setReducedMotion((prev) => !prev);
  };

  return (
    <AuraContext.Provider
      value={{
        config: mergedConfig,
        theme,
        setTheme,
        toggleTheme,
        reducedMotion,
        setReducedMotion,
        toggleReducedMotion,
      }}
    >
      {children}
    </AuraContext.Provider>
  );
}

export function useAura() {
  const ctx = useContext(AuraContext);
  if (!ctx) {
    throw new Error('useAura must be used inside AuraProvider');
  }
  return ctx;
}
