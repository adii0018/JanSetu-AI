import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useAura } from '../../AuraContext';
import { playClick } from '../../../utils/sounds';

/**
 * ThemeToggleButton — Tactile Sun/Moon button with smooth orbital rotation
 * that triggers the cinematic radial theme reveal from its center coordinates.
 */
export function ThemeToggleButton({
  size = 38,
  iconSize = 15,
  style,
}: {
  size?: number;
  iconSize?: number;
  style?: React.CSSProperties;
}) {
  const { theme, toggleTheme, reducedMotion } = useAura();
  const isDark = theme === 'dark';

  return (
    <motion.button
      type="button"
      onClick={(e) => {
        playClick();
        toggleTheme(e);
      }}
      whileHover={reducedMotion ? undefined : { scale: 1.07 }}
      whileTap={reducedMotion ? undefined : { scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={isDark ? 'Switch to Creamy Light' : 'Switch to Obsidian Dark'}
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        border: '1px solid var(--aura-line)',
        background: 'var(--aura-tile)',
        color: 'var(--aura-ink)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
        ...style,
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={isDark ? 'sun' : 'moon'}
          initial={reducedMotion ? false : { opacity: 0, rotate: -90, scale: 0.55 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0, rotate: 90, scale: 0.55 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {isDark ? <Sun size={iconSize} /> : <Moon size={iconSize} />}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
