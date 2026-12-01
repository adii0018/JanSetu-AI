import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Mail,
  Lock,
  User as UserIcon,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAura } from '../../aura/AuraContext';
import { BrandMark } from '../../aura/components/nav/AuraNavbar';
import { PaperClip, RegistrationMarks } from '../../aura/components/visuals/PaperCraftPrimitives';
import { AURA_SPRING } from '../../aura/motion';
import { playClick } from '../../utils/sounds';
import { useToast } from '../ui/Toast';

declare global {
  interface Window {
    google?: any;
  }
}

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, authModalTab, login } = useAuth();
  const { theme, reducedMotion } = useAura();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'login' | 'register'>(authModalTab);
  const [loading, setLoading] = useState(false);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [cityWard] = useState('');
  const [aadhaarNumber, setAadhaarNumber] = useState('');

  const googleBtnRef = React.useRef<HTMLDivElement>(null);

  const handleGoogleTokenResponse = async (credential: string) => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/api/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential }),
      });
      const data = await res.json();
      if (res.ok) {
        login(data.access_token, data.user);
        showToast(`Signed in with Google as ${data.user.full_name}`, 'success');
      } else {
        const errMsg = typeof data.detail === 'string' ? data.detail : 'Google Sign-In failed';
        showToast(errMsg, 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Google Auth error', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Check URL hash for OAuth redirect
  useEffect(() => {
    if (window.location.hash.includes('id_token=')) {
      const params = new URLSearchParams(window.location.hash.substring(1));
      const idToken = params.get('id_token');
      if (idToken) {
        window.history.replaceState(null, '', window.location.pathname);
        handleGoogleTokenResponse(idToken);
      }
    }
  }, []);

  // Initialize Google GSI SDK & render native button
  useEffect(() => {
    if (isAuthModalOpen && window.google?.accounts?.id) {
      try {
        const clientId =
          import.meta.env.VITE_GOOGLE_CLIENT_ID ||
          '638891147252-42r3rqpa5bcl4m0ulrk4ljvkomiihspf.apps.googleusercontent.com';
        window.google.accounts.id.initialize({
          client_id: clientId,
          auto_select: false,
          callback: async (response: any) => {
            if (response.credential) {
              handleGoogleTokenResponse(response.credential);
            }
          },
        });

        if (googleBtnRef.current) {
          googleBtnRef.current.innerHTML = '';
          const containerWidth = googleBtnRef.current.clientWidth || 320;
          window.google.accounts.id.renderButton(googleBtnRef.current, {
            type: 'standard',
            theme: theme === 'dark' ? 'filled_black' : 'outline',
            size: 'large',
            text: 'continue_with',
            width: Math.min(340, Math.max(240, containerWidth)),
            shape: 'pill',
          });
        }
      } catch (err) {
        console.warn('Google GSI init/render warning:', err);
      }
    }
  }, [isAuthModalOpen, theme]);

  // Sync tab with authModalTab
  useEffect(() => {
    setTab(authModalTab);
  }, [authModalTab]);

  // Close on Escape and lock body scroll while open
  useEffect(() => {
    if (!isAuthModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isAuthModalOpen, closeAuthModal]);

  const handleTabSwitch = (newTab: 'login' | 'register') => {
    playClick();
    setTab(newTab);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    playClick();

    // Admin shortcut: check BEFORE setting loading
    if (email.trim().toLowerCase() === 'admin@jansetu.in' && password === 'admin@123') {
      localStorage.setItem('jansetu_admin_auth', 'true');
      closeAuthModal();
      navigate('/admin');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || 'Login failed');
      }
      login(data.access_token, data.user);
      showToast(`Welcome back, ${data.user.full_name}!`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Login failed. Please check credentials.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          email,
          password,
          city_ward: cityWard || 'Pan-India',
          aadhaar_number: aadhaarNumber || null,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || 'Registration failed');
      }
      login(data.access_token, data.user);
      showToast(`Account created successfully! Welcome, ${data.user.full_name}`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Registration failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const isAadhaarValid = aadhaarNumber.replace(/\D/g, '').length >= 12;

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '0.68rem 0.85rem 0.68rem 2.35rem',
    borderRadius: 14,
    border: '1px solid var(--aura-line-strong)',
    background: 'var(--aura-paper)',
    color: 'var(--aura-ink)',
    fontSize: '0.875rem',
    fontFamily: 'var(--font-body)',
    outline: 'none',
    transition: 'border-color 180ms ease, box-shadow 180ms ease',
  };

  const labelStyle: React.CSSProperties = {
    fontSize: '0.74rem',
    fontWeight: 600,
    fontFamily: 'var(--font-mono)',
    letterSpacing: '0.03em',
    textTransform: 'uppercase',
    color: 'var(--aura-muted)',
    display: 'block',
    marginBottom: 6,
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isAuthModalOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Citizen Sign In or Registration"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
          onClick={closeAuthModal}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10060,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(12, 11, 10, 0.62)',
            backdropFilter: 'blur(10px)',
            padding: '1rem',
            overflowY: 'auto',
            perspective: 1200,
          }}
        >
          {/* 3D Paper Dossier Unfold Entrance (distinct from circular radial transitions) */}
          <motion.div
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 46, scale: 0.92, rotateX: 11 }
            }
            animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 28, scale: 0.94, rotateX: -7 }
            }
            transition={
              reducedMotion
                ? { duration: 0.01 }
                : { type: 'spring', stiffness: 265, damping: 24, mass: 0.88 }
            }
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: 456,
              marginBlock: 'auto',
              transformOrigin: 'center top',
            }}
          >
            {/* Tactile PaperClip pinned to top edge */}
            <PaperClip
              rotate={-8}
              style={{ position: 'absolute', top: -16, left: 32, zIndex: 20 }}
            />

            <div
              style={{
                background: 'var(--aura-tile)',
                color: 'var(--aura-ink)',
                borderRadius: 26,
                border: '1px solid var(--aura-line-strong)',
                boxShadow: 'var(--shadow-aura-lift)',
                overflow: 'hidden',
                position: 'relative',
              }}
            >
              {/* Craft Ledger Header */}
              <div
                style={{
                  background: 'var(--aura-oat)',
                  padding: 'clamp(22px, 3vw, 28px) clamp(20px, 3vw, 28px) 20px',
                  borderBottom: '1.5px dashed var(--aura-line-strong)',
                  position: 'relative',
                }}
              >
                <RegistrationMarks />

                <motion.button
                  type="button"
                  onClick={() => {
                    playClick();
                    closeAuthModal();
                  }}
                  whileHover={reducedMotion ? undefined : { rotate: 90, scale: 1.07 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.92 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                  aria-label="Close sign in dialog"
                  style={{
                    position: 'absolute',
                    top: 16,
                    right: 16,
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    border: '1px solid var(--aura-line-strong)',
                    background: 'var(--aura-tile)',
                    color: 'var(--aura-ink)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    zIndex: 5,
                  }}
                >
                  <X size={16} />
                </motion.button>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <BrandMark size={30} />
                  <span
                    className="aura-mono"
                    style={{
                      color: 'var(--aura-accent)',
                      fontSize: '0.7rem',
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                    }}
                  >
                    CITIZEN LEDGER · AUTH
                  </span>
                </div>

                <h2
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'clamp(1.7rem, 4vw, 2.05rem)',
                    fontWeight: 400,
                    letterSpacing: '-0.02em',
                    color: 'var(--aura-ink)',
                    lineHeight: 1.08,
                  }}
                >
                  {tab === 'login' ? 'Welcome back, Citizen' : 'Create Citizen Account'}
                </h2>
                <p style={{ fontSize: '0.84rem', color: 'var(--aura-muted)', marginTop: 6, lineHeight: 1.45 }}>
                  {tab === 'login'
                    ? 'Access your filed dockets, tracking status, and ward history.'
                    : 'Register with Aadhaar for a Verified Citizen Badge.'}
                </p>

                {/* Sliding Craft Pill Switcher */}
                <div
                  style={{
                    display: 'flex',
                    background: 'var(--aura-paper)',
                    borderRadius: 'var(--radius-pill)',
                    padding: 4,
                    marginTop: 16,
                    border: '1px solid var(--aura-line)',
                  }}
                >
                  {[
                    { id: 'login' as const, label: 'Sign In' },
                    { id: 'register' as const, label: 'Register' },
                  ].map((item) => {
                    const active = tab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleTabSwitch(item.id)}
                        style={{
                          position: 'relative',
                          flex: 1,
                          padding: '8px 12px',
                          borderRadius: 'var(--radius-pill)',
                          border: 'none',
                          background: 'transparent',
                          color: active ? 'var(--aura-paper)' : 'var(--aura-ink)',
                          fontFamily: 'var(--font-body)',
                          fontWeight: 500,
                          fontSize: '0.83rem',
                          cursor: 'pointer',
                        }}
                      >
                        {active && (
                          <motion.span
                            layoutId="auth-mode-pill"
                            transition={AURA_SPRING.snappy}
                            style={{
                              position: 'absolute',
                              inset: 0,
                              borderRadius: 'var(--radius-pill)',
                              background: 'var(--aura-ink)',
                              zIndex: 0,
                            }}
                          />
                        )}
                        <span style={{ position: 'relative', zIndex: 1 }}>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Form Body */}
              <div style={{ padding: 'clamp(18px, 3vw, 26px)' }}>
                {/* Native GIS Google Sign-In Button */}
                <div
                  ref={googleBtnRef}
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    marginBottom: 16,
                    minHeight: 42,
                  }}
                />

                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                  <div style={{ flex: 1, height: 1, background: 'var(--aura-line)' }} />
                  <span
                    className="aura-mono"
                    style={{
                      fontSize: '0.68rem',
                      color: 'var(--aura-muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                    }}
                  >
                    or with email
                  </span>
                  <div style={{ flex: 1, height: 1, background: 'var(--aura-line)' }} />
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  {tab === 'login' ? (
                    <motion.form
                      key="login-form"
                      onSubmit={handleLoginSubmit}
                      initial={reducedMotion ? false : { opacity: 0, x: -14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={reducedMotion ? undefined : { opacity: 0, x: 14 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
                    >
                      <div>
                        <label style={labelStyle}>Email Address</label>
                        <div style={{ position: 'relative' }}>
                          <Mail
                            size={15}
                            style={{
                              position: 'absolute',
                              left: 13,
                              top: '50%',
                              transform: 'translateY(-50%)',
                              color: 'var(--aura-muted)',
                            }}
                          />
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="citizen@gmail.com"
                            style={inputStyle}
                          />
                        </div>
                      </div>

                      <div>
                        <label style={labelStyle}>Password</label>
                        <div style={{ position: 'relative' }}>
                          <Lock
                            size={15}
                            style={{
                              position: 'absolute',
                              left: 13,
                              top: '50%',
                              transform: 'translateY(-50%)',
                              color: 'var(--aura-muted)',
                            }}
                          />
                          <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            style={inputStyle}
                          />
                        </div>
                      </div>

                      <motion.button
                        type="submit"
                        disabled={loading}
                        whileHover={reducedMotion || loading ? undefined : { y: -1.5 }}
                        whileTap={reducedMotion || loading ? undefined : { scale: 0.98 }}
                        transition={AURA_SPRING.snappy}
                        style={{
                          width: '100%',
                          marginTop: 6,
                          minHeight: 46,
                          borderRadius: 'var(--radius-pill)',
                          border: 'none',
                          background: 'var(--aura-ink)',
                          color: 'var(--aura-paper)',
                          fontFamily: 'var(--font-body)',
                          fontWeight: 500,
                          fontSize: '0.92rem',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 8,
                          cursor: loading ? 'not-allowed' : 'pointer',
                          opacity: loading ? 0.72 : 1,
                        }}
                      >
                        <span>{loading ? 'Signing In…' : 'Sign In to Portal'}</span>
                        <ArrowRight size={16} />
                      </motion.button>
                    </motion.form>
                  ) : (
                    <motion.form
                      key="register-form"
                      onSubmit={handleRegisterSubmit}
                      initial={reducedMotion ? false : { opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={reducedMotion ? undefined : { opacity: 0, x: -14 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
                    >
                      <div>
                        <label style={labelStyle}>Full Name</label>
                        <div style={{ position: 'relative' }}>
                          <UserIcon
                            size={15}
                            style={{
                              position: 'absolute',
                              left: 13,
                              top: '50%',
                              transform: 'translateY(-50%)',
                              color: 'var(--aura-muted)',
                            }}
                          />
                          <input
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Aditya Singh Rajput"
                            style={inputStyle}
                          />
                        </div>
                      </div>

                      <div>
                        <label style={labelStyle}>Gmail / Email Address</label>
                        <div style={{ position: 'relative' }}>
                          <Mail
                            size={15}
                            style={{
                              position: 'absolute',
                              left: 13,
                              top: '50%',
                              transform: 'translateY(-50%)',
                              color: 'var(--aura-muted)',
                            }}
                          />
                          <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="aditya@gmail.com"
                            style={inputStyle}
                          />
                        </div>
                      </div>

                      <div>
                        <label style={labelStyle}>Password</label>
                        <div style={{ position: 'relative' }}>
                          <Lock
                            size={15}
                            style={{
                              position: 'absolute',
                              left: 13,
                              top: '50%',
                              transform: 'translateY(-50%)',
                              color: 'var(--aura-muted)',
                            }}
                          />
                          <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            style={inputStyle}
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          style={{
                            ...labelStyle,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}
                        >
                          <span>Aadhaar Number (Optional)</span>
                          {isAadhaarValid && (
                            <span
                              style={{
                                color: 'var(--aura-accent)',
                                fontSize: '0.68rem',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 3,
                              }}
                            >
                              <CheckCircle2 size={12} /> Verified
                            </span>
                          )}
                        </label>
                        <div style={{ position: 'relative' }}>
                          <ShieldCheck
                            size={15}
                            style={{
                              position: 'absolute',
                              left: 13,
                              top: '50%',
                              transform: 'translateY(-50%)',
                              color: isAadhaarValid ? 'var(--aura-accent)' : 'var(--aura-muted)',
                            }}
                          />
                          <input
                            type="text"
                            maxLength={14}
                            value={aadhaarNumber}
                            onChange={(e) => setAadhaarNumber(e.target.value)}
                            placeholder="1234 5678 9012"
                            style={{
                              ...inputStyle,
                              border: `1px solid ${
                                isAadhaarValid ? 'var(--aura-accent)' : 'var(--aura-line-strong)'
                              }`,
                            }}
                          />
                        </div>
                      </div>

                      <motion.button
                        type="submit"
                        disabled={loading}
                        whileHover={reducedMotion || loading ? undefined : { y: -1.5 }}
                        whileTap={reducedMotion || loading ? undefined : { scale: 0.98 }}
                        transition={AURA_SPRING.snappy}
                        style={{
                          width: '100%',
                          marginTop: 4,
                          minHeight: 46,
                          borderRadius: 'var(--radius-pill)',
                          border: 'none',
                          background: 'var(--aura-accent)',
                          color: theme === 'dark' ? '#0A0A0B' : '#FFFFFF',
                          fontFamily: 'var(--font-body)',
                          fontWeight: 500,
                          fontSize: '0.92rem',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 8,
                          cursor: loading ? 'not-allowed' : 'pointer',
                          opacity: loading ? 0.72 : 1,
                        }}
                      >
                        <span>{loading ? 'Creating Account…' : 'Complete Registration'}</span>
                        <ArrowRight size={16} />
                      </motion.button>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
