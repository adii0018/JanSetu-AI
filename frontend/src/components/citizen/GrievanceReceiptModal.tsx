import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Printer, Share2, Copy, Check, X, Calendar, MapPin } from 'lucide-react';
import type { Complaint } from '../../services/types';
import { playClick } from '../../utils/sounds';
import { WashiTape, RegistrationMarks } from '../../aura/components/visuals/PaperCraftPrimitives';
import { BrandMark } from '../../aura/components/nav/AuraNavbar';
import { AURA_SPRING } from '../../aura/motion';

interface GrievanceReceiptModalProps {
  complaint: Complaint | null;
  isOpen: boolean;
  onClose: () => void;
  wardName?: string;
}

const DEPARTMENT_ROUTING: Record<string, string> = {
  'Water Supply': 'Municipal Jal Board & Drainage Division',
  Road: 'Public Works Department (PWD) — Infrastructure Cell',
  Electricity: 'State Electricity Distribution Board (Urban Grid)',
  Sanitation: 'Municipal Solid Waste & Swachhata Mission',
  Health: 'Chief Medical Health Officer (CMHO) — Public Health',
  Education: 'District Education & School Welfare Board',
  Other: 'Central Citizen Redressal & Civic Affairs Cell',
};

/** Generates deterministic barcode bar widths from the tracking ID */
function buildBarcodeBars(seed: string): number[] {
  const bars: number[] = [];
  for (let i = 0; i < 28; i++) {
    const code = seed.charCodeAt(i % seed.length) || 65;
    bars.push(((code + i * 7) % 3) + 1);
  }
  return bars;
}

export function GrievanceReceiptModal({
  complaint,
  isOpen,
  onClose,
  wardName,
}: GrievanceReceiptModalProps) {
  const [copied, setCopied] = useState(false);
  const [stampKey, setStampKey] = useState(0);

  if (!isOpen || !complaint) return null;

  const department = DEPARTMENT_ROUTING[complaint.category] || 'Urban Civic Action Department';
  const displayWard = wardName || `Ward #${complaint.ward_id}`;
  const formattedDate = complaint.created_at
    ? new Date(complaint.created_at).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

  const bars = buildBarcodeBars(complaint.tracking_id || 'JS-00000');

  const handlePrint = () => {
    playClick();
    window.print();
  };

  const handleCopyId = () => {
    playClick();
    navigator.clipboard.writeText(complaint.tracking_id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsAppShare = () => {
    playClick();
    const message = `*JanSetu Civic Ledger Receipt*\nTracking ID: ${complaint.tracking_id}\nCategory: ${complaint.category}\nWard: ${displayWard}\nStatus: ${complaint.status.toUpperCase()}\nTrack online: ${window.location.origin}/?track=${complaint.tracking_id}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Printable Civic Grievance Receipt"
      className="aura-receipt-backdrop"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(10, 10, 11, 0.72)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.25rem',
        overflowY: 'auto',
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={AURA_SPRING.soft}
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'relative',
          maxWidth: 620,
          width: '100%',
          background: '#FFFFFF',
          color: '#1F2D26',
          borderRadius: 4,
          boxShadow: '0 28px 64px -16px rgba(0, 0, 0, 0.45), 0 4px 14px rgba(31, 45, 38, 0.14)',
          border: '1px solid rgba(31, 45, 38, 0.14)',
          overflow: 'hidden',
        }}
      >
        <WashiTape rotate={-2} width={86} style={{ position: 'absolute', top: -11, left: '50%', translate: '-50% 0', zIndex: 10 }} />

        {/* Crushed / Crumpled White Paper Texture + Diagonal Crease Folds Overlay */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 2,
            backgroundImage: [
              'linear-gradient(128deg, transparent 22%, rgba(31,45,38,0.035) 22.4%, rgba(255,255,255,0.6) 23%, transparent 24%)',
              'linear-gradient(38deg, transparent 58%, rgba(31,45,38,0.03) 58.3%, rgba(255,255,255,0.5) 59%, transparent 60%)',
              'linear-gradient(164deg, transparent 74%, rgba(31,45,38,0.03) 74.3%, transparent 75.5%)',
              'radial-gradient(circle at 18% 28%, rgba(239,231,219,0.35), transparent 45%)',
              'radial-gradient(circle at 82% 72%, rgba(239,231,219,0.28), transparent 42%)',
            ].join(', '),
          }}
        >
          <svg width="100%" height="100%" style={{ opacity: 0.22, mixBlendMode: 'multiply' }}>
            <filter id="aura-crushed-paper">
              <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="5" seed="7" result="noise" />
              <feDiffuseLighting in="noise" lightingColor="#FFFFFF" surfaceScale="2.4">
                <feDistantLight azimuth="45" elevation="58" />
              </feDiffuseLighting>
            </filter>
            <rect width="100%" height="100%" filter="url(#aura-crushed-paper)" />
          </svg>
        </div>

        {/* Folded Dog-Ear Paper Corner */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: 32,
            height: 32,
            background: 'linear-gradient(225deg, rgba(10,10,11,0.18) 50%, #F1EDE5 50%)',
            boxShadow: '-2px 2px 6px rgba(31,45,38,0.12)',
            zIndex: 5,
            pointerEvents: 'none',
          }}
        />

        {/* Top Perforated White Paper Edge */}
        <svg aria-hidden="true" viewBox="0 0 600 12" preserveAspectRatio="none" style={{ width: '100%', height: 10, display: 'block', position: 'relative', zIndex: 3 }}>
          <path
            d="M0,12 L0,6 Q10,0 20,6 T40,6 T60,6 T80,6 T100,6 T120,6 T140,6 T160,6 T180,6 T200,6 T220,6 T240,6 T260,6 T280,6 T300,6 T320,6 T340,6 T360,6 T380,6 T400,6 T420,6 T440,6 T460,6 T480,6 T500,6 T520,6 T540,6 T560,6 T580,6 T600,6 L600,12 Z"
            fill="#F5F3EE"
          />
        </svg>

        {/* Printable Receipt Sheet */}
        <div
          id="jansetu-printable-receipt"
          style={{
            position: 'relative',
            zIndex: 3,
            padding: 'clamp(22px, 3vw, 34px)',
            background: 'transparent',
          }}
        >
          <RegistrationMarks color="rgba(31, 45, 38, 0.22)" />

          {/* Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: 16,
              paddingBottom: 18,
              borderBottom: '1.5px solid #1F2D26',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <BrandMark size={40} />
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.65rem', lineHeight: 1, color: '#1F2D26' }}>
                  JanSetu <span style={{ fontStyle: 'italic', color: '#C9482C' }}>Civic Ledger</span>
                </div>
                <div className="aura-mono" style={{ fontSize: '0.72rem', color: '#586056', marginTop: 4 }}>
                  Official Grievance Acknowledgment Slip
                </div>
              </div>
            </div>

            {/* Interactive Rubber Ink Stamp */}
            <motion.button
              key={stampKey}
              type="button"
              onClick={() => {
                playClick();
                setStampKey((k) => k + 1);
              }}
              initial={{ scale: 1.25, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={AURA_SPRING.snappy}
              title="Tap to re-stamp"
              style={{
                border: '2px solid #C9482C',
                color: '#C9482C',
                background: 'rgba(201, 72, 44, 0.06)',
                padding: '6px 12px',
                borderRadius: 6,
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                fontWeight: 600,
                letterSpacing: '0.06em',
                rotate: '-5deg',
                cursor: 'pointer',
                textAlign: 'center',
              }}
            >
              <div>VERIFIED • WARD LEDGER</div>
              <div style={{ fontSize: '0.62rem', opacity: 0.85 }}>{complaint.status.toUpperCase()}</div>
            </motion.button>
          </div>

          {/* Docket ID + Timestamp Row */}
          <div
            style={{
              marginTop: 18,
              padding: '14px 16px',
              background: '#EFE7DB',
              border: '1px solid rgba(31, 45, 38, 0.14)',
              borderRadius: 12,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div>
              <div className="aura-mono" style={{ fontSize: '0.7rem', color: '#586056' }}>
                Docket Tracking ID
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '1.35rem', fontWeight: 600, color: '#1F2D26' }}>
                  {complaint.tracking_id}
                </span>
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="no-print"
                  aria-label="Copy tracking ID"
                  style={{
                    border: '1px solid rgba(31,45,38,0.18)',
                    background: '#FFFFFF',
                    borderRadius: 999,
                    padding: '4px 10px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.72rem',
                    color: copied ? '#C9482C' : '#1F2D26',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    cursor: 'pointer',
                  }}
                >
                  {copied ? <Check size={12} /> : <Copy size={12} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div className="aura-mono" style={{ fontSize: '0.7rem', color: '#586056', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
                <Calendar size={12} /> Filed on
              </div>
              <div className="aura-mono" style={{ fontSize: '0.8rem', color: '#1F2D26', marginTop: 2 }}>
                {formattedDate}
              </div>
            </div>
          </div>

          {/* Structured Metadata Grid */}
          <div
            style={{
              marginTop: 18,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 14,
              paddingBottom: 18,
              borderBottom: '1.5px dashed rgba(31, 45, 38, 0.22)',
            }}
          >
            <div>
              <div className="aura-mono" style={{ fontSize: '0.7rem', color: '#586056' }}>Ward &amp; Constituency</div>
              <div style={{ fontWeight: 500, fontSize: '0.96rem', marginTop: 3, display: 'flex', alignItems: 'center', gap: 5 }}>
                <MapPin size={14} color="#C9482C" /> {displayWard}
              </div>
            </div>
            <div>
              <div className="aura-mono" style={{ fontSize: '0.7rem', color: '#586056' }}>Category &amp; Urgency</div>
              <div style={{ fontWeight: 500, fontSize: '0.96rem', marginTop: 3 }}>
                {complaint.category} · <span style={{ color: '#C9482C' }}>{complaint.urgency}/100</span>
              </div>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <div className="aura-mono" style={{ fontSize: '0.7rem', color: '#586056' }}>Routed Municipal Department</div>
              <div style={{ fontWeight: 500, fontSize: '0.94rem', marginTop: 3 }}>{department}</div>
            </div>
          </div>

          {/* Ruled Paper Citizen Statement */}
          <div style={{ marginTop: 18 }}>
            <div className="aura-mono" style={{ fontSize: '0.7rem', color: '#586056', marginBottom: 6 }}>
              Recorded Citizen Statement
            </div>
            <div
              style={{
                background: '#FFFFFF',
                border: '1px solid rgba(31, 45, 38, 0.14)',
                borderRadius: 12,
                padding: '14px 16px',
                fontSize: '0.94rem',
                lineHeight: 1.65,
                color: '#1F2D26',
                backgroundImage:
                  'repeating-linear-gradient(transparent, transparent 26px, rgba(31, 45, 38, 0.06) 27px)',
              }}
            >
              “{complaint.raw_text}”
            </div>
          </div>

          {/* Deterministic Barcode + Ledger Sign-off */}
          <div
            style={{
              marginTop: 20,
              paddingTop: 16,
              borderTop: '1.5px dashed rgba(31, 45, 38, 0.22)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 28 }} aria-hidden="true">
                {bars.map((w, i) => (
                  <span
                    key={i}
                    style={{
                      width: w,
                      height: i % 5 === 0 ? 28 : 22,
                      background: '#1F2D26',
                      display: 'inline-block',
                    }}
                  />
                ))}
              </div>
              <span className="aura-mono" style={{ fontSize: '0.72rem', color: '#586056' }}>
                DIGITAL PUBLIC INFRASTRUCTURE
              </span>
            </div>

            <div className="aura-hand" style={{ fontSize: '1.3rem', color: '#C9482C' }}>
              Stitched &amp; Verified by JanSetu AI
            </div>
          </div>
        </div>

        {/* Action Toolbar (hidden when printing) */}
        <div
          className="no-print"
          style={{
            background: '#EFE7DB',
            borderTop: '1px solid rgba(31, 45, 38, 0.14)',
            padding: '14px 22px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              onClick={handlePrint}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '9px 18px',
                borderRadius: 999,
                background: '#1F2D26',
                color: '#FDFBF6',
                border: 'none',
                fontWeight: 500,
                fontSize: '0.86rem',
                cursor: 'pointer',
              }}
            >
              <Printer size={15} /> Print / Save PDF
            </button>

            <button
              type="button"
              onClick={handleWhatsAppShare}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '9px 16px',
                borderRadius: 999,
                background: '#FFFFFF',
                color: '#1F2D26',
                border: '1px solid rgba(31, 45, 38, 0.18)',
                fontWeight: 500,
                fontSize: '0.86rem',
                cursor: 'pointer',
              }}
            >
              <Share2 size={15} color="#C9482C" /> Share WhatsApp
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '8px 14px',
              borderRadius: 999,
              background: 'transparent',
              color: '#586056',
              border: '1px solid rgba(31, 45, 38, 0.18)',
              fontSize: '0.84rem',
              cursor: 'pointer',
            }}
          >
            <X size={14} /> Close
          </button>
        </div>
      </motion.div>

      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #jansetu-printable-receipt, #jansetu-printable-receipt * {
            visibility: visible !important;
          }
          #jansetu-printable-receipt {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            padding: 24px !important;
            background: #FFFFFF !important;
          }
          .no-print { display: none !important; }
        }
      `}</style>
    </div>
  );
}
