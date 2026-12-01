import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { NavLink, useLocation } from 'react-router-dom';
import {
  X,
  User as UserIcon,
  LogIn,
  LogOut,
  BarChart3,
  MessageSquare,
  ArrowUpRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThemeToggleButton } from '../interactions/ThemeToggleButton';
import { RegistrationMarks } from '../visuals/PaperCraftPrimitives';
import { useAura } from '../../AuraContext';
import { useAuth } from '../../../context/AuthContext';
import { LanguageSelector } from '../../../components/layout/LanguageSelector';
import { playClick, playNav } from '../../../utils/sounds';

/**
 * BrandMark — Official JanSetu emblem (arch bridge + sun + dual anchor beacons).
 */
export function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 256 256"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0, display: 'block' }}
    >
      <rect x="4" y="4" width="248" height="248" rx="64" fill="#141311" />
      <circle cx="128" cy="84" r="14" fill="#FBBF24" />
      <path d="M 76 168 C 96 112, 160 112, 180 168" stroke="#FFFFFF" strokeWidth="18" strokeLinecap="round" />
      <circle cx="76" cy="168" r="10" fill="#F97316" />
      <circle cx="180" cy="168" r="10" fill="#10B981" />
    </svg>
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
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <NavLink
      to={to}
      onClick={(e) => {
        playNav();
        onClick?.(e);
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
  const { reducedMotion } = useAura();
  const { user, logout, openAuthModal } = useAuth();
  const location = useLocation();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuHovered, setMenuHovered] = useState(false);
  const [menuOrigin, setMenuOrigin] = useState({ x: 320, y: 40 });
  const [hoveredDrawerItem, setHoveredDrawerItem] = useState<string | null>(null);
  const lastY = useRef(0);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  const openMenuFromButton = (e: React.MouseEvent<HTMLButtonElement>) => {
    playClick();
    const rect = e.currentTarget.getBoundingClientRect();
    setMenuOrigin({
      x: Math.round(rect.left + rect.width / 2),
      y: Math.round(rect.top + rect.height / 2),
    });
    setMobileOpen(true);
  };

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
            <MagneticNavLink
              to="/dashboard"
              onClick={(e) => {
                if (localStorage.getItem('jansetu_admin_auth') !== 'true') {
                  e.preventDefault();
                  openAuthModal('login', '/dashboard');
                }
              }}
            >
              <BarChart3 size={14} style={{ display: 'inline', marginRight: 4 }} />
              Officer Desk
            </MagneticNavLink>
          </nav>

          {/* Right Utilities */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="hidden sm:block">
              <LanguageSelector />
            </div>

            <ThemeToggleButton />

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

            {/* Creative 3-dot orbital menu trigger */}
            <motion.button
              type="button"
              onClick={openMenuFromButton}
              onMouseEnter={() => setMenuHovered(true)}
              onMouseLeave={() => setMenuHovered(false)}
              whileHover={reducedMotion ? undefined : { scale: 1.07 }}
              whileTap={reducedMotion ? undefined : { scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              title="Open Civic Dispatch Menu"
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
                gap: menuHovered ? 4.5 : 3.2,
                cursor: 'pointer',
                transition: 'gap 220ms var(--ease-expo-out)',
              }}
            >
              {[0, 1, 2].map((dot) => (
                <motion.span
                  key={dot}
                  animate={
                    mobileOpen
                      ? { scale: 0.5, opacity: 0.4 }
                      : menuHovered && !reducedMotion
                        ? { y: dot === 1 ? -2.5 : 1.5, scale: dot === 1 ? 1.2 : 1 }
                        : { y: 0, scale: 1, opacity: 1 }
                  }
                  transition={{ duration: 0.22, delay: dot * 0.04, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: '50%',
                    background: dot === 1 ? 'var(--aura-accent)' : 'var(--aura-ink)',
                    display: 'block',
                  }}
                />
              ))}
            </motion.button>
          </div>
        </div>
      </header>

      {/* Full-screen Creative Editorial Dispatch Menu (Portaled to body to avoid parent stacking-context clipping) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="Navigation menu"
                initial={
                  reducedMotion
                    ? { opacity: 0 }
                    : {
                        clipPath: `circle(0px at ${menuOrigin.x}px ${menuOrigin.y}px)`,
                        opacity: 0.94,
                      }
                }
                animate={
                  reducedMotion
                    ? { opacity: 1 }
                    : {
                        clipPath: `circle(160vmax at ${menuOrigin.x}px ${menuOrigin.y}px)`,
                        opacity: 1,
                      }
                }
                exit={
                  reducedMotion
                    ? { opacity: 0 }
                    : {
                        clipPath: `circle(0px at ${menuOrigin.x}px ${menuOrigin.y}px)`,
                        opacity: 0.92,
                      }
                }
                transition={{ duration: 0.54, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  position: 'fixed',
                  inset: 0,
                  width: '100vw',
                  height: '100dvh',
                  zIndex: 10050,
                  background: 'var(--aura-paper)',
                  padding: 'clamp(16px, 3vw, 36px) var(--aura-side-pad)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 16,
                  overflowY: 'auto',
                  boxSizing: 'border-box',
                }}
              >
                {/* Ambient radial glow & paper registration marks */}
                <div
                  aria-hidden="true"
                  style={{
                    position: 'fixed',
                    inset: 0,
                    pointerEvents: 'none',
                    background:
                      'radial-gradient(circle at 84% 16%, var(--aura-accent-pale) 0%, transparent 46%), radial-gradient(circle at 14% 85%, color-mix(in srgb, var(--aura-butter) 14%, transparent) 0%, transparent 44%)',
                    zIndex: 0,
                  }}
                />
                <RegistrationMarks />

                {/* Top Header Bar */}
                <motion.div
                  initial={reducedMotion ? false : { opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.32, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    position: 'relative',
                    zIndex: 2,
                    maxWidth: 'var(--aura-container)',
                    width: '100%',
                    marginInline: 'auto',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    flexShrink: 0,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <BrandMark size={38} />
                    <span style={{ fontWeight: 600, fontSize: '1.08rem', color: 'var(--aura-ink)', lineHeight: 1.1 }}>
                      JanSetu
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <ThemeToggleButton size={42} iconSize={16} />
                    <motion.button
                      type="button"
                      onClick={() => {
                        playClick();
                        setMobileOpen(false);
                      }}
                      whileHover={reducedMotion ? undefined : { rotate: 90, scale: 1.07 }}
                      whileTap={reducedMotion ? undefined : { scale: 0.92 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                      aria-label="Close menu"
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: '50%',
                        border: '1px solid var(--aura-line-strong)',
                        background: 'var(--aura-tile)',
                        color: 'var(--aura-ink)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <X size={19} />
                    </motion.button>
                  </div>
                </motion.div>

                {/* Centerpiece: Clean 3-Item Editorial Navigation */}
                <nav
                  aria-label="Full screen navigation"
                  style={{
                    position: 'relative',
                    zIndex: 2,
                    maxWidth: 860,
                    width: '100%',
                    marginInline: 'auto',
                    marginBlock: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  {[
                    {
                      label: 'Citizen Portal',
                      subtitle: 'File a civic grievance or track your status',
                      to: '/',
                      Icon: MessageSquare,
                    },
                    {
                      label: 'Officer Desk',
                      subtitle: 'Ward priorities, hotspots & live analytics',
                      to: '/dashboard',
                      Icon: BarChart3,
                    },
                    {
                      label: 'Profile',
                      subtitle: 'Your submitted complaints & account',
                      to: '/profile',
                      Icon: UserIcon,
                    },
                  ].map((item, i) => {
                    const isActive = location.pathname === item.to;
                    const isHovered = hoveredDrawerItem === item.to;
                    const Icon = item.Icon;
                    return (
                      <motion.div
                        key={item.to}
                        initial={reducedMotion ? false : { opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reducedMotion ? undefined : { opacity: 0, y: 12 }}
                        transition={{
                          duration: 0.4,
                          delay: reducedMotion ? 0 : 0.1 + i * 0.07,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        <NavLink
                          to={item.to}
                          onClick={(e) => {
                            if (
                              (item.to === '/dashboard' || item.to === '/admin') &&
                              localStorage.getItem('jansetu_admin_auth') !== 'true'
                            ) {
                              e.preventDefault();
                              playClick();
                              setMobileOpen(false);
                              openAuthModal('login', '/dashboard');
                              return;
                            }
                            playNav();
                            setMobileOpen(false);
                          }}
                          onMouseEnter={() => setHoveredDrawerItem(item.to)}
                          onMouseLeave={() => setHoveredDrawerItem(null)}
                          style={{
                            position: 'relative',
                            textDecoration: 'none',
                            padding: 'clamp(14px, 2.2vw, 22px) clamp(14px, 2vw, 22px)',
                            borderRadius: 22,
                            borderWidth: 1,
                            borderStyle: 'solid',
                            borderColor:
                              isHovered || isActive ? 'var(--aura-line-strong)' : 'transparent',
                            borderBottomColor:
                              isHovered || isActive ? 'var(--aura-line-strong)' : 'var(--aura-line)',
                            background:
                              isHovered || isActive
                                ? 'color-mix(in srgb, var(--aura-tile) 88%, var(--aura-accent-pale))'
                                : 'transparent',
                            boxShadow: isHovered ? 'var(--shadow-aura)' : 'none',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 16,
                            transition: 'background 220ms ease, border-color 220ms ease, box-shadow 220ms ease, transform 260ms var(--ease-expo-out)',
                            transform: isHovered && !reducedMotion ? 'translateX(8px)' : 'translateX(0px)',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(14px, 2.4vw, 24px)', minWidth: 0 }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                              <span className="aura-mono" style={{ color: 'var(--aura-accent)', fontSize: '0.76rem', fontWeight: 600 }}>
                                0{i + 1}
                              </span>
                              <span
                                style={{
                                  width: 32,
                                  height: 32,
                                  borderRadius: 10,
                                  background: isActive ? 'var(--aura-ink)' : 'var(--aura-oat)',
                                  color: isActive ? 'var(--aura-paper)' : 'var(--aura-ink)',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  transition: 'all 200ms ease',
                                }}
                              >
                                <Icon size={15} />
                              </span>
                            </div>

                            <div style={{ minWidth: 0 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                                <span
                                  style={{
                                    fontFamily: 'var(--font-display)',
                                    fontSize: 'clamp(1.85rem, 5vw, 3.25rem)',
                                    lineHeight: 1.04,
                                    letterSpacing: '-0.025em',
                                    color: 'var(--aura-ink)',
                                  }}
                                >
                                  {item.label}
                                </span>
                                {isActive && (
                                  <span
                                    className="aura-mono"
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: 5,
                                      padding: '3px 10px',
                                      borderRadius: 'var(--radius-pill)',
                                      background: 'var(--aura-accent-pale)',
                                      border: '1px solid var(--aura-accent-soft)',
                                      color: 'var(--aura-accent)',
                                      fontSize: '0.68rem',
                                    }}
                                  >
                                    <span
                                      style={{
                                        width: 6,
                                        height: 6,
                                        borderRadius: '50%',
                                        background: 'var(--aura-accent)',
                                      }}
                                    />
                                    ACTIVE
                                  </span>
                                )}
                              </div>
                              <p
                                style={{
                                  marginTop: 4,
                                  fontFamily: 'var(--font-body)',
                                  fontSize: 'clamp(0.84rem, 1.25vw, 0.96rem)',
                                  color: 'var(--aura-muted)',
                                  lineHeight: 1.4,
                                }}
                              >
                                {item.subtitle}
                              </p>
                            </div>
                          </div>

                          <span
                            style={{
                              width: 40,
                              height: 40,
                              borderRadius: '50%',
                              border: '1px solid var(--aura-line-strong)',
                              background: isHovered || isActive ? 'var(--aura-ink)' : 'var(--aura-tile)',
                              color: isHovered || isActive ? 'var(--aura-paper)' : 'var(--aura-ink)',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                              transition: 'all 220ms var(--ease-expo-out)',
                              transform: isHovered && !reducedMotion ? 'translate(2px, -2px)' : 'none',
                            }}
                          >
                            <ArrowUpRight size={17} />
                          </span>
                        </NavLink>
                      </motion.div>
                    );
                  })}
                </nav>

                {/* Bottom Controls */}
                <motion.div
                  initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.34, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    position: 'relative',
                    zIndex: 2,
                    maxWidth: 'var(--aura-container)',
                    width: '100%',
                    marginInline: 'auto',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    flexShrink: 0,
                  }}
                >
                  <LanguageSelector dropDirection="up" />

                    {user ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <NavLink
                          to="/profile"
                          onClick={() => setMobileOpen(false)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 7,
                            padding: '10px 16px',
                            borderRadius: 'var(--radius-pill)',
                            background: 'var(--aura-tile)',
                            border: '1px solid var(--aura-line-strong)',
                            color: 'var(--aura-ink)',
                            fontSize: '0.86rem',
                            fontWeight: 500,
                            textDecoration: 'none',
                          }}
                        >
                          <UserIcon size={14} />
                          <span>
                            {(user as { full_name?: string; email?: string }).full_name?.split(' ')[0] ||
                              user.email?.split('@')[0] ||
                              'Citizen'}
                          </span>
                        </NavLink>
                        <button
                          type="button"
                          onClick={() => {
                            setMobileOpen(false);
                            logout();
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '10px 16px',
                            borderRadius: 'var(--radius-pill)',
                            background: 'var(--aura-ink)',
                            color: 'var(--aura-paper)',
                            border: 'none',
                            fontSize: '0.86rem',
                            fontWeight: 500,
                            cursor: 'pointer',
                          }}
                        >
                          <LogOut size={14} />
                          <span>Log out</span>
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          playClick();
                          setMobileOpen(false);
                          openAuthModal('login');
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 7,
                          padding: '11px 22px',
                          borderRadius: 'var(--radius-pill)',
                          background: 'var(--aura-ink)',
                          color: 'var(--aura-paper)',
                          border: 'none',
                          fontSize: '0.88rem',
                          fontWeight: 500,
                          cursor: 'pointer',
                        }}
                      >
                        <LogIn size={14} />
                        <span>Sign in</span>
                      </button>
                    )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
