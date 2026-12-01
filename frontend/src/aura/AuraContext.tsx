import React, { createContext, useContext, useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { flushSync } from 'react-dom';
import { useAuraSmoothScroll } from './motion';

export type AuraTheme = 'light' | 'dark' | 'system';

export interface ThemeTransitionOrigin {
  x: number;
  y: number;
}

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
  toggleTheme: (origin?: React.MouseEvent<HTMLElement> | ThemeTransitionOrigin) => void;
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

function applyThemeToDom(theme: AuraTheme, accentHex?: string) {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  if (theme === 'dark') {
    root.style.removeProperty('--aura-accent');
  } else if (accentHex) {
    root.style.setProperty('--aura-accent', accentHex);
  }
}

function resolveTransitionOrigin(
  input?: React.MouseEvent<HTMLElement> | ThemeTransitionOrigin
): ThemeTransitionOrigin {
  if (typeof window === 'undefined') return { x: 0, y: 0 };
  if (input && 'currentTarget' in input && input.currentTarget) {
    const rect = input.currentTarget.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
  }
  if (input && 'clientX' in input && (input.clientX !== 0 || input.clientY !== 0)) {
    return { x: input.clientX, y: input.clientY };
  }
  if (input && 'x' in input && 'y' in input) {
    return { x: input.x, y: input.y };
  }
  return { x: window.innerWidth - 64, y: 40 };
}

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

  const fallbackTimerRef = useRef<number | null>(null);

  // Apply data-theme & accent override on root
  useEffect(() => {
    applyThemeToDom(theme, mergedConfig.accentHex);
    localStorage.setItem('aura_theme', theme);
  }, [theme, mergedConfig.accentHex]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-reduced-motion', String(reducedMotion));
    localStorage.setItem('aura_reduced_motion', String(reducedMotion));
  }, [reducedMotion]);

  useEffect(() => {
    return () => {
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
      }
    };
  }, []);

  useAuraSmoothScroll(reducedMotion);

  const toggleTheme = useCallback(
    (origin?: React.MouseEvent<HTMLElement> | ThemeTransitionOrigin) => {
      const nextTheme: AuraTheme = theme === 'dark' ? 'light' : 'dark';

      if (typeof window === 'undefined' || reducedMotion) {
        setTheme(nextTheme);
        return;
      }

      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => {
          ready: Promise<void>;
          finished: Promise<void>;
        };
      };

      if (typeof doc.startViewTransition === 'function') {
        const { x, y } = resolveTransitionOrigin(origin);
        const endRadius = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y)
        );

        const transition = doc.startViewTransition(() => {
          applyThemeToDom(nextTheme, mergedConfig.accentHex);
          localStorage.setItem('aura_theme', nextTheme);
          flushSync(() => {
            setTheme(nextTheme);
          });
        });

        transition.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${endRadius}px at ${x}px ${y}px)`,
                ],
                opacity: [0.88, 1],
              },
              {
                duration: 680,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)',
              }
            );
          })
          .catch(() => {
            // Ignore aborted transitions when toggled rapidly
          });
        return;
      }

      // Soft cross-fade fallback for browsers without View Transitions API
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
      }
      document.documentElement.classList.add('aura-theme-soft');
      setTheme(nextTheme);
      fallbackTimerRef.current = window.setTimeout(() => {
        document.documentElement.classList.remove('aura-theme-soft');
        fallbackTimerRef.current = null;
      }, 600);
    },
    [theme, reducedMotion, mergedConfig.accentHex]
  );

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
