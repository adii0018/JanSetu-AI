import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Sun, Moon, User as UserIcon, LogIn, LogOut, BarChart3, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAura } from '../../AuraContext';
import { useAuth } from '../../../context/AuthContext';
import { LanguageSelector } from '../../../components/layout/LanguageSelector';
import { playClick, playNav } from '../../../utils/sounds';

/**
 * BrandMark — Animated running-stitch civic bridge SVG.
 */
export function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 10,
        background: 'var(--aura-ink)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path
          d="M6 28 Q24 9 42 28"
          stroke="var(--aura-paper)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <line
          x1="6"
          y1="35"
          x2="42"
          y2="35"
          stroke="var(--aura-accent)"
          strokeWidth="3"
          strokeDasharray="5 5"
          strokeLinecap="round"
        />
        <circle cx="10" cy="28" r="2.5" fill="var(--aura-butter)" />
        <circle cx="38" cy="28" r="2.5" fill="var(--aura-butter)" />
      </svg>
    </div>
  );
}

/**
 * MagneticNavLink — Clay underline draws from entry side on hover/active.
 */
export function MagneticNavLink({
  to,
  children,
  onClick,
}: {
  to: string;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <NavLink
      to={to}
      onClick={() => {
        playNav();
        onClick?.();
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={({ isActive }) => ({
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '8px 14px',
        minHeight: 40,
        borderRadius: 'var(--radius-pill)',
        textDecoration: 'none',
        fontFamily: 'var(--font-body)',
        fontSize: '0.88rem',
        fontWeight: isActive ? 500 : 400,
        color: isActive ? 'var(--aura-ink)' : 'var(--aura-muted)',
        background: isActive ? 'var(--aura-oat)' : 'transparent',
        transition: 'color 180ms ease, background 180ms ease',
      })}
    >
      {({ isActive }) => (
        <>
          <span>{children}</span>
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 14,
              right: 14,
              bottom: 5,
              height: 2,
              borderRadius: 2,
              background: 'var(--aura-accent)',
              transformOrigin: hovered ? 'left center' : 'right center',
              transform: hovered || isActive ? 'scaleX(1)' : 'scaleX(0)',
              transition: 'transform 260ms var(--ease-expo-out)',
            }}
          />
        </>
      )}
    </NavLink>
  );
}

/**
 * AuraNavbar — Floating translucent cream pill that hides on scroll down and returns on scroll up.
 */
export function AuraNavbar() {
  const { theme, toggleTheme } = useAura();
  const { user, logout, openAuthModal } = useAuth();
  const location = useLocation();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y > 140 && y > lastY.current + 6) {
        setHidden(true);
      } else if (y < lastY.current - 6 || y < 80) {
        setHidden(false);
      }
      lastY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header
        style={{
          position: 'sticky',
          top: 12,
          zIndex: 100,
          maxWidth: 'var(--aura-container)',
          marginInline: 'auto',
          paddingInline: 'var(--aura-side-pad)',
          pointerEvents: 'none',
          translate: hidden ? '0 -120%' : '0 0',
          transition: 'translate 340ms var(--ease-expo-out)',
        }}
      >
        <div
          style={{
            pointerEvents: 'auto',
            height: 62,
            padding: '0 14px',
            borderRadius: 'var(--radius-pill)',
            background: scrolled
              ? 'color-mix(in srgb, var(--aura-paper) 88%, transparent)'
              : 'color-mix(in srgb, var(--aura-paper) 72%, transparent)',
            backdropFilter: 'blur(16px)',
            border: '1px solid var(--aura-line)',
            boxShadow: scrolled ? 'var(--shadow-aura)' : 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          {/* Brand */}
          <NavLink
            to="/"
            onClick={playNav}
            style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}
          >
            <BrandMark />
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span
                style={{
                  fontFamily: 'var(--font-body)',
                  fontWeight: 500,
                  fontSize: '1.05rem',
                  letterSpacing: '-0.02em',
                  color: 'var(--aura-ink)',
                }}
              >
                JanSetu
              </span>
              <span
                className="aura-mono hidden sm:inline"
                style={{ color: 'var(--aura-accent)', fontSize: '0.76rem' }}
              >
                civic ledger
              </span>
            </div>
          </NavLink>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
            <MagneticNavLink to="/">
              <MessageSquare size={14} style={{ display: 'inline', marginRight: 4 }} />
              Citizen Portal
            </MagneticNavLink>
            <MagneticNavLink to="/dashboard">
              <BarChart3 size={14} style={{ display: 'inline', marginRight: 4 }} />
              Officer Desk
            </MagneticNavLink>
          </nav>

          {/* Right Utilities */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="hidden sm:block">
              <LanguageSelector />
            </div>

            <button
              type="button"
              onClick={() => {
                playClick();
                toggleTheme();
              }}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={theme === 'dark' ? 'Switch to Creamy Light' : 'Switch to Obsidian Dark'}
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                border: '1px solid var(--aura-line)',
                background: 'var(--aura-tile)',
                color: 'var(--aura-ink)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            {user ? (
              <div className="hidden md:flex items-center gap-1.5">
                <NavLink
                  to="/profile"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 12px',
                    borderRadius: 'var(--radius-pill)',
                    background: 'var(--aura-oat)',
                    color: 'var(--aura-ink)',
                    fontSize: '0.82rem',
                    fontWeight: 500,
                    textDecoration: 'none',
                  }}
                >
                  <UserIcon size={14} />
                  <span>{(user as { full_name?: string; email?: string }).full_name?.split(' ')[0] || user.email?.split('@')[0] || 'Citizen'}</span>
                </NavLink>
                <button
                  type="button"
                  onClick={logout}
                  aria-label="Log out"
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    border: '1px solid var(--aura-line)',
                    background: 'var(--aura-tile)',
                    color: 'var(--aura-muted)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="hidden md:inline-flex"
                style={{
                  alignItems: 'center',
                  gap: 6,
                  padding: '8px 16px',
                  minHeight: 38,
                  borderRadius: 'var(--radius-pill)',
                  background: 'var(--aura-ink)',
                  color: 'var(--aura-paper)',
                  border: 'none',
                  fontSize: '0.84rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                <LogIn size={14} />
                <span>Sign in</span>
              </button>
            )}

            {/* Mobile menu trigger */}
            <button
              type="button"
              className="md:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                border: '1px solid var(--aura-line)',
                background: 'var(--aura-tile)',
                color: 'var(--aura-ink)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <Menu size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen Serif MobileMenu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 200,
              background: 'var(--aura-paper)',
              padding: '28px var(--aura-side-pad)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <BrandMark />
                <span style={{ fontWeight: 500, color: 'var(--aura-ink)' }}>JanSetu</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  border: '1px solid var(--aura-line)',
                  background: 'var(--aura-tile)',
                  color: 'var(--aura-ink)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={20} />
              </button>
            </div>

            <nav style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {[
                { label: 'Citizen Portal', to: '/' },
                { label: 'Officer Desk', to: '/dashboard' },
                { label: 'Profile', to: '/profile' },
              ].map((item, i) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'clamp(2.4rem, 9vw, 3.6rem)',
                    lineHeight: 1.05,
                    color: 'var(--aura-ink)',
                    textDecoration: 'none',
                    borderBottom: '1px solid var(--aura-line)',
                    paddingBottom: 12,
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>{item.label}</span>
                  <span className="aura-mono" style={{ color: 'var(--aura-accent)' }}>
                    0{i + 1}
                  </span>
                </NavLink>
              ))}
            </nav>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <LanguageSelector />
              {!user && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openAuthModal('login');
                  }}
                  style={{
                    padding: '12px 20px',
                    borderRadius: 'var(--radius-pill)',
                    background: 'var(--aura-ink)',
                    color: 'var(--aura-paper)',
                    border: 'none',
                    fontWeight: 500,
                  }}
                >
                  Sign in
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
