import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAura } from '../../AuraContext';
import { useAuth } from '../../../context/AuthContext';
import { AURA_EASE } from '../../motion';
import { MagneticButton } from '../interactions/Buttons';
import { BrandMark } from '../nav/AuraNavbar';
import { CinematicHeadline } from '../storytelling/CinematicHeadline';

export type AuraFooterVariant =
  | 'editorial'
  | 'bento'
  | 'typography'
  | 'interactive-craft'
  | 'premium-saas';

export interface FooterNavItem {
  label: string;
  to?: string;
  href?: string;
  scrollTo?: string;
  onClick?: () => void;
}

export interface FooterNavGroup {
  title: string;
  accent?: 'cream' | 'sage' | 'blush' | 'lavender';
  items: FooterNavItem[];
}

export interface FooterSocialItem {
  label: string;
  href?: string;
  to?: string;
  icon: 'mail' | 'phone' | 'copy' | 'shield' | 'arrow';
  action?: 'copy-url';
}

export interface AuraFooterProps {
  variant?: AuraFooterVariant;
  projectName?: string;
  logo?: React.ReactNode;
  tagline?: string;
  description?: string;
  ctaEyebrow?: string;
  ctaHeadline?: React.ReactNode;
  ctaDescription?: string;
  ctaLabel?: string;
  onCtaClick?: () => void;
  navGroups?: FooterNavGroup[];
  socials?: FooterSocialItem[];
  legalLinks?: FooterNavItem[];
  colors?: {
    background?: string;
    surface?: string;
    ink?: string;
    accent?: string;
    border?: string;
  };
}

const DEFAULT_NAV_GROUPS: FooterNavGroup[] = [
  {
    title: 'Portal',
    accent: 'sage',
    items: [
      { label: 'Citizen Portal', to: '/' },
      { label: 'Officer Desk', to: '/dashboard' },
      { label: 'Citizen Profile', to: '/profile' },
    ],
  },
  {
    title: 'Civic Flow',
    accent: 'cream',
    items: [
      { label: 'File Grievance', scrollTo: 'citizen-workbench' },
      { label: 'Live Ward Map', scrollTo: 'ward-map' },
      { label: 'Priority Math', scrollTo: 'priority-math' },
    ],
  },
  {
    title: 'Transparency',
    accent: 'blush',
    items: [
      { label: 'Honest Answers', scrollTo: 'faq-section' },
      { label: 'CPGRAMS Bridge', scrollTo: 'faq-section' },
      { label: '22-Dialect AI', scrollTo: 'citizen-workbench' },
    ],
  },
  {
    title: 'Direct Desk',
    accent: 'lavender',
    items: [
      { label: '1969 Civic Helpline', href: 'tel:1969' },
      { label: 'Email Ward Desk', href: 'mailto:desk@jansetu.in' },
      { label: 'Open Officer Console', to: '/dashboard' },
    ],
  },
];

const DEFAULT_SOCIALS: FooterSocialItem[] = [
  { label: 'Email Desk', href: 'mailto:desk@jansetu.in', icon: 'mail' },
  { label: '1969 Helpline', href: 'tel:1969', icon: 'phone' },
  { label: 'Officer Console', to: '/dashboard', icon: 'shield' },
  { label: 'Copy Portal Link', action: 'copy-url', icon: 'copy' },
];

const DEFAULT_LEGAL_LINKS: FooterNavItem[] = [
  { label: 'MIT Open License', scrollTo: 'faq-section' },
  { label: 'Open Audit Formula', scrollTo: 'priority-math' },
  { label: 'Citizen Charter', scrollTo: 'citizen-workbench' },
];

const ACCENT_DOT: Record<NonNullable<FooterNavGroup['accent']>, string> = {
  cream: 'var(--aura-cream)',
  sage: 'var(--aura-sage)',
  blush: 'var(--aura-blush)',
  lavender: 'var(--pastel-lavender, var(--aura-mist))',
};

function scrollSmoothly(targetId?: string) {
  if (!targetId) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const el = document.getElementById(targetId);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function guardOfficerLink(
  e: React.MouseEvent,
  to: string,
  openAuthModal: (tab?: 'login' | 'register', nextPath?: string) => void
) {
  if (
    (to === '/dashboard' || to === '/admin') &&
    typeof window !== 'undefined' &&
    localStorage.getItem('jansetu_admin_auth') !== 'true'
  ) {
    e.preventDefault();
    openAuthModal('login', '/dashboard');
  }
}

function EditorialLink({
  item,
  inkColor,
  onGuard,
}: {
  item: FooterNavItem;
  inkColor: string;
  onGuard?: (e: React.MouseEvent, to: string) => void;
}) {
  const [hovered, setHovered] = useState(false);

  const sharedStyle: React.CSSProperties = {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    color: inkColor,
    fontSize: '0.93rem',
    fontWeight: 500,
    textDecoration: 'none',
    background: 'none',
    border: 'none',
    padding: '3px 0',
    cursor: 'pointer',
    textAlign: 'left',
    width: 'fit-content',
    opacity: hovered ? 1 : 0.84,
    transition: 'opacity 180ms ease, transform 200ms ease',
    transform: hovered ? 'translateX(3px)' : 'translateX(0px)',
  };

  const underline = (
    <span
      aria-hidden="true"
      style={{
        position: 'absolute',
        left: 0,
        bottom: 0,
        width: '100%',
        height: 1.5,
        background: 'var(--aura-accent)',
        transform: hovered ? 'scaleX(1)' : 'scaleX(0)',
        transformOrigin: 'left center',
        transition: 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    />
  );

  if (item.to) {
    const dest = item.to;
    return (
      <NavLink
        to={dest}
        style={sharedStyle}
        onClick={(e) => onGuard?.(e, dest)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <span>{item.label}</span>
        {underline}
      </NavLink>
    );
  }

  if (item.href) {
    return (
      <a
        href={item.href}
        style={sharedStyle}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <span>{item.label}</span>
        {underline}
      </a>
    );
  }

  return (
    <button
      type="button"
      style={sharedStyle}
      onClick={() => {
        if (item.onClick) item.onClick();
        else scrollSmoothly(item.scrollTo);
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span>{item.label}</span>
      {underline}
    </button>
  );
}

function renderSocialIcon(icon: FooterSocialItem['icon'], copied: boolean) {
  if (icon === 'copy') return copied ? <Check size={14} /> : <Copy size={14} />;
  if (icon === 'mail') return <Mail size={14} />;
  if (icon === 'phone') return <Phone size={14} />;
  if (icon === 'shield') return <ShieldCheck size={14} />;
  return <ArrowUpRight size={14} />;
}

/**
 * AuraFooter — Reusable Soft Pastel Editorial Footer for AURA.
 * Supports 5 variants: editorial, bento, typography, interactive-craft, premium-saas.
 */
export function AuraFooter({
  variant = 'editorial',
  projectName = 'JanSetu',
  logo,
  tagline = 'Civic Ledger & Red Thread',
  description = 'Open digital public infrastructure that turns 22 Indian dialects into ranked, transparent municipal action alongside CPGRAMS.',
  ctaEyebrow = 'OPEN CIVIC INFRASTRUCTURE',
  ctaHeadline,
  ctaDescription = 'File a voice note or photo in any language, or inspect live ward demand clusters in real time.',
  ctaLabel = 'Lodge a grievance',
  onCtaClick,
  navGroups = DEFAULT_NAV_GROUPS,
  socials = DEFAULT_SOCIALS,
  legalLinks = DEFAULT_LEGAL_LINKS,
  colors,
}: AuraFooterProps) {
  const { reducedMotion } = useAura();
  const { openAuthModal } = useAuth();
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [wordmarkHovered, setWordmarkHovered] = useState(false);

  const bg = colors?.background ?? 'var(--aura-paper)';
  const surface = colors?.surface ?? 'var(--aura-cream)';
  const ink = colors?.ink ?? 'var(--aura-ink)';
  const border = colors?.border ?? 'var(--aura-line)';

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(false);
    }
  };

  const handleCta = () => {
    if (onCtaClick) {
      onCtaClick();
    } else {
      scrollSmoothly('citizen-workbench');
    }
  };

  const isBento = variant === 'bento';
  const isTypography = variant === 'typography';
  const isCraft = variant === 'interactive-craft';
  const isSaas = variant === 'premium-saas';

  const containerMotion = reducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.15 },
        transition: { duration: 0.55, ease: AURA_EASE.expoOut },
      };

  return (
    <footer
      aria-label={`${projectName} Footer`}
      style={{
        background: bg,
        color: ink,
        marginTop: 'clamp(56px, 7vw, 104px)',
        paddingTop: 'clamp(44px, 6vw, 76px)',
        paddingBottom: 28,
        borderTop: `1px solid ${border}`,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Subtle pastel ambient wash */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(60% 45% at 12% 8%, var(--aura-sage) 0%, transparent 65%), radial-gradient(50% 40% at 88% 12%, var(--aura-blush) 0%, transparent 65%)',
          opacity: 0.34,
          pointerEvents: 'none',
        }}
      />

      <div className="aura-container" style={{ position: 'relative', zIndex: 1 }}>
        {/* 1. Large Rounded Pastel Editorial CTA Container */}
        {!isTypography && (
          <motion.section
            {...containerMotion}
            style={{
              position: 'relative',
              borderRadius: isSaas ? 24 : 32,
              border: isCraft ? `1.5px dashed ${border}` : `1px solid ${border}`,
              background: isCraft
                ? 'linear-gradient(135deg, var(--aura-cream) 0%, var(--aura-blush) 100%)'
                : isSaas
                  ? surface
                  : 'linear-gradient(135deg, var(--aura-sage) 0%, var(--aura-cream) 52%, var(--pastel-lavender, var(--aura-mist)) 100%)',
              padding: 'clamp(28px, 4.5vw, 56px)',
              boxShadow: 'var(--shadow-aura)',
              overflow: 'hidden',
            }}
          >
            {/* Animated Decorative SVG Line */}
            <svg
              aria-hidden="true"
              viewBox="0 0 600 120"
              fill="none"
              style={{
                position: 'absolute',
                right: -20,
                bottom: -14,
                width: 'min(420px, 55%)',
                height: 'auto',
                opacity: 0.35,
                pointerEvents: 'none',
              }}
            >
              <motion.path
                d="M12 96 C 120 18, 220 112, 340 44 C 430 -4, 510 76, 588 26"
                stroke="var(--aura-accent)"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeDasharray={isCraft ? '6 6' : undefined}
                initial={reducedMotion ? undefined : { pathLength: 0, opacity: 0.2 }}
                whileInView={reducedMotion ? undefined : { pathLength: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, ease: AURA_EASE.expoOut }}
              />
            </svg>

            <div
              style={{
                position: 'relative',
                zIndex: 1,
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 28,
              }}
            >
              <div style={{ maxWidth: 620 }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <Sparkles size={14} style={{ color: 'var(--aura-accent)' }} />
                  <span
                    className="aura-mono"
                    style={{ fontSize: '0.74rem', letterSpacing: '0.1em', color: 'var(--aura-accent)' }}
                  >
                    {ctaEyebrow}
                  </span>
                </div>

                <CinematicHeadline
                  variant="editorial-ink"
                  className=""
                  text={ctaHeadline ? undefined : 'A ward ledger that'}
                  accentText={ctaHeadline ? undefined : 'listens back.'}
                  accentColor="var(--aura-accent)"
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 400,
                    fontSize: 'clamp(2.2rem, 4.8vw, 3.9rem)',
                    lineHeight: 0.98,
                    letterSpacing: '-0.03em',
                    color: ink,
                    margin: 0,
                  }}
                >
                  {ctaHeadline}
                </CinematicHeadline>

                <p
                  style={{
                    marginTop: 14,
                    marginBottom: 0,
                    fontSize: '0.98rem',
                    lineHeight: 1.6,
                    color: 'var(--aura-muted)',
                    maxWidth: '50ch',
                  }}
                >
                  {ctaDescription}
                </p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
                <MagneticButton variant="primary" onClick={handleCta}>
                  {ctaLabel}
                </MagneticButton>
                <NavLink
                  to="/dashboard"
                  onClick={(e) => guardOfficerLink(e, '/dashboard', openAuthModal)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '12px 20px',
                    borderRadius: 'var(--radius-pill)',
                    border: `1px solid ${border}`,
                    background: 'var(--aura-paper)',
                    color: ink,
                    textDecoration: 'none',
                    fontSize: '0.9rem',
                    fontWeight: 500,
                  }}
                >
                  Officer Desk
                  <ArrowUpRight size={15} />
                </NavLink>
              </div>
            </div>
          </motion.section>
        )}

        {/* Typography Variant Header */}
        {isTypography && (
          <motion.section
            {...containerMotion}
            style={{
              paddingBottom: 36,
              borderBottom: `1px solid ${border}`,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 24,
            }}
          >
            <div>
              <span className="aura-mono" style={{ fontSize: '0.74rem', color: 'var(--aura-accent)', letterSpacing: '0.1em' }}>
                {ctaEyebrow}
              </span>
              <CinematicHeadline
                variant="editorial-ink"
                className=""
                text={ctaHeadline ? undefined : 'A ward ledger that'}
                accentText={ctaHeadline ? undefined : 'listens back.'}
                accentColor={ink}
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 400,
                  fontSize: 'clamp(2.5rem, 5.5vw, 4.4rem)',
                  lineHeight: 0.96,
                  letterSpacing: '-0.03em',
                  marginTop: 10,
                  marginBottom: 0,
                }}
              >
                {ctaHeadline}
              </CinematicHeadline>
            </div>
            <MagneticButton variant="primary" onClick={handleCta}>
              {ctaLabel}
            </MagneticButton>
          </motion.section>
        )}

        {/* 2. Brand Identity + 3. Four Organized Navigation Groups */}
        <div
          className="aura-grid-12"
          style={{
            marginTop: 'clamp(36px, 5vw, 56px)',
            gap: isBento ? 16 : 32,
            alignItems: 'start',
          }}
        >
          {/* Brand Identity Block */}
          <motion.div
            {...containerMotion}
            className="col-span-12 lg:col-span-4"
            style={
              isBento
                ? {
                    background: surface,
                    border: `1px solid ${border}`,
                    borderRadius: 24,
                    padding: 24,
                    boxShadow: 'var(--shadow-aura)',
                  }
                : undefined
            }
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {logo ?? <BrandMark />}
              <div>
                <div style={{ fontWeight: 600, fontSize: '1.12rem', color: ink, letterSpacing: '-0.01em' }}>
                  {projectName} AI
                </div>
                <div className="aura-mono" style={{ fontSize: '0.72rem', color: 'var(--aura-accent)' }}>
                  {tagline}
                </div>
              </div>
            </div>

            <p
              style={{
                marginTop: 14,
                fontSize: '0.92rem',
                lineHeight: 1.62,
                color: 'var(--aura-muted)',
                maxWidth: '38ch',
              }}
            >
              {description}
            </p>

            {/* 4. Social / Civic Action Links with Hover Elevation */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 18 }}>
              {socials.map((item) => {
                const isCopy = item.action === 'copy-url';
                const label = isCopy && copiedUrl ? 'Link Copied' : item.label;
                const pillStyle: React.CSSProperties = {
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '7px 12px',
                  borderRadius: 'var(--radius-pill)',
                  border: `1px solid ${border}`,
                  background: isCopy && copiedUrl ? 'var(--aura-sage)' : 'var(--aura-paper)',
                  color: ink,
                  fontSize: '0.78rem',
                  fontWeight: 500,
                  textDecoration: 'none',
                  cursor: 'pointer',
                };

                if (item.to) {
                  const dest = item.to;
                  return (
                    <motion.div key={item.label} whileHover={reducedMotion ? undefined : { y: -2 }}>
                      <NavLink
                        to={dest}
                        onClick={(e) => guardOfficerLink(e, dest, openAuthModal)}
                        style={pillStyle}
                      >
                        {renderSocialIcon(item.icon, false)}
                        <span>{label}</span>
                      </NavLink>
                    </motion.div>
                  );
                }

                if (item.href) {
                  return (
                    <motion.a
                      key={item.label}
                      href={item.href}
                      style={pillStyle}
                      whileHover={reducedMotion ? undefined : { y: -2 }}
                    >
                      {renderSocialIcon(item.icon, false)}
                      <span>{label}</span>
                    </motion.a>
                  );
                }

                return (
                  <motion.button
                    key={item.label}
                    type="button"
                    onClick={isCopy ? handleCopyUrl : undefined}
                    style={pillStyle}
                    whileHover={reducedMotion ? undefined : { y: -2 }}
                  >
                    {renderSocialIcon(item.icon, copiedUrl)}
                    <span>{label}</span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>

          {/* Four Organized Navigation Groups */}
          <nav
            aria-label="Footer Navigation"
            className="col-span-12 lg:col-span-8"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
              gap: isBento ? 14 : 24,
            }}
          >
            {navGroups.slice(0, 4).map((group, idx) => (
              <motion.div
                key={group.title}
                initial={reducedMotion ? undefined : { opacity: 0, y: 14 }}
                whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.06, ease: AURA_EASE.expoOut }}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  ...(isBento
                    ? {
                        background: group.accent ? ACCENT_DOT[group.accent] : surface,
                        border: `1px solid ${border}`,
                        borderRadius: 20,
                        padding: 18,
                      }
                    : {}),
                }}
              >
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, marginBottom: 4 }}>
                  <span
                    aria-hidden="true"
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: group.accent ? ACCENT_DOT[group.accent] : 'var(--aura-sage)',
                      border: `1px solid ${border}`,
                    }}
                  />
                  <span className="aura-mono" style={{ fontSize: '0.72rem', letterSpacing: '0.08em', color: 'var(--aura-muted)' }}>
                    {group.title.toUpperCase()}
                  </span>
                </div>

                {group.items.map((item) => (
                  <EditorialLink
                    key={item.label}
                    item={item}
                    inkColor={ink}
                    onGuard={(e, to) => guardOfficerLink(e, to, openAuthModal)}
                  />
                ))}
              </motion.div>
            ))}
          </nav>
        </div>

        {/* 5. Oversized Brand Wordmark Visual Signature */}
        <motion.div
          initial={reducedMotion ? undefined : { opacity: 0, y: 24 }}
          whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: AURA_EASE.expoOut }}
          onMouseEnter={() => setWordmarkHovered(true)}
          onMouseLeave={() => setWordmarkHovered(false)}
          style={{
            marginTop: 'clamp(28px, 4vw, 48px)',
            paddingTop: 12,
            paddingBottom: 6,
            textAlign: 'center',
            userSelect: 'none',
            cursor: 'default',
          }}
        >
          <div
            aria-hidden="true"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(3.2rem, 16vw, 13.5rem)',
              lineHeight: 0.85,
              letterSpacing: '-0.04em',
              color: wordmarkHovered ? 'var(--aura-accent)' : 'transparent',
              WebkitTextStroke: wordmarkHovered ? '1.5px var(--aura-accent)' : `1.2px ${ink}`,
              opacity: wordmarkHovered ? 0.9 : 0.24,
              transition: 'color 300ms ease, -webkit-text-stroke 300ms ease, opacity 300ms ease',
            }}
          >
            {projectName}
          </div>
        </motion.div>

        {/* 6. Minimal Copyright & Legal Links */}
        <div
          style={{
            marginTop: 16,
            paddingTop: 18,
            borderTop: `1px solid ${border}`,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
          }}
        >
          <div
            className="aura-mono"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '8px 18px',
              fontSize: '0.74rem',
              color: 'var(--aura-muted)',
              width: '100%',
              justifyContent: 'space-between',
            }}
          >
            <span>© {new Date().getFullYear()} {projectName} AI · Open Digital Public Infrastructure</span>
            <div style={{ display: 'inline-flex', flexWrap: 'wrap', gap: 14 }}>
              {legalLinks.map((link) => (
                <EditorialLink key={link.label} item={link} inkColor="var(--aura-muted)" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
