import React, { useState } from 'react';
import { Search, ThumbsUp, CheckCircle, AlertCircle, Loader2, Copy, Check, FileText } from 'lucide-react';
import { getComplaintByTrackingId, upvoteComplaint } from '../../services/api';
import type { Complaint } from '../../services/types';
import { playClick, playTick } from '../../utils/sounds';
import { GrievanceReceiptModal } from './GrievanceReceiptModal';

const CATEGORY_EMOJI: Record<string, string> = {
  'Water Supply': '💧',
  'Road': '🛣️',
  'Electricity': '⚡',
  'Sanitation': '🧹',
  'Health': '🏥',
  'Education': '📚',
  'Other': '📌',
};

const STATUS_COLORS: Record<string, string> = {
  submitted: 'var(--moss)',
  under_review: '#D97706',
  approved: 'var(--deep-moss)',
  resolved: 'var(--deep-moss)',
};

const STATUS_LABELS: Record<string, string> = {
  submitted: 'Submitted ✅',
  under_review: 'Under Review 🔍',
  approved: 'Approved 🎉',
  resolved: 'Resolved 🏆',
};

export function TrackComplaint() {
  const [trackingId, setTrackingId] = useState('');
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(false);
  const [upvoting, setUpvoting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [upvoted, setUpvoted] = useState(false);
  const [upvoteCount, setUpvoteCount] = useState(0);
  const [idCopied, setIdCopied] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);

  const handleCopyId = () => {
    if (!complaint?.tracking_id) return;
    playClick();
    navigator.clipboard.writeText(complaint.tracking_id);
    setIdCopied(true);
    setTimeout(() => setIdCopied(false), 2000);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = trackingId.trim().toUpperCase();
    if (!id) return;
    playClick();

    setLoading(true);
    setError(null);
    setComplaint(null);
    setUpvoted(false);

    try {
      const data = await getComplaintByTrackingId(id);
      setComplaint(data);
      setUpvoteCount(data.upvote_count ?? 0);
    } catch {
      setError(`No complaint found with ID "${id}". Please check and try again.`);
    } finally {
      setLoading(false);
    }
  };

  const handleUpvote = async () => {
    if (!complaint || upvoted) return;
    playTick();
    setUpvoting(true);
    try {
      const updated = await upvoteComplaint(complaint.tracking_id);
      setUpvoteCount(updated.upvote_count ?? upvoteCount + 1);
      setUpvoted(true);
    } catch {
      // silently fail
    } finally {
      setUpvoting(false);
    }
  };

  const emoji = complaint ? (CATEGORY_EMOJI[complaint.category] ?? '📌') : '';

  return (
    <div
      style={{
        background: 'var(--pastel-mint)',
        border: '1px solid var(--aura-line)',
        borderRadius: 24,
        padding: '1.35rem',
        boxShadow: 'var(--shadow-aura)',
        position: 'relative',
      }}
    >
      {/* Vending / Ticket Dispenser Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: '1rem' }}>
        <div>
          <span className="aura-mono" style={{ color: 'var(--aura-accent)', fontSize: '0.74rem' }}>
            Ticket dispenser · Docket tracker
          </span>
          <h2
            style={{
              fontFamily: 'var(--font-body)',
              fontWeight: 500,
              fontSize: '1.25rem',
              color: 'var(--aura-ink)',
              marginTop: 4,
            }}
          >
            Dispense &amp; track a complaint
          </h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--aura-muted)', margin: 0, marginTop: '0.25rem' }}>
            Insert your tracking ID (e.g. JS-12345) into the slot to dispense your live ward ticket.
          </p>
        </div>
        <span
          className="aura-mono"
          style={{
            background: 'var(--pastel-mint-pill)',
            border: '1px solid var(--aura-line)',
            padding: '4px 10px',
            borderRadius: 999,
            fontSize: '0.7rem',
            color: 'var(--aura-ink)',
            flexShrink: 0,
          }}
        >
          SLOT READY
        </span>
      </div>

      {/* Tactile Vending Slot Form */}
      <form
        onSubmit={handleSearch}
        style={{
          display: 'flex',
          gap: '0.5rem',
          marginBottom: '0.85rem',
          padding: 6,
          borderRadius: 'var(--radius-pill)',
          background: 'var(--aura-tile)',
          border: '1.5px solid var(--aura-line-strong)',
        }}
      >
        <div style={{ position: 'relative', flex: 1 }}>
          <input
            id="tracking-id-input"
            type="text"
            value={trackingId}
            onChange={(e) => setTrackingId(e.target.value)}
            placeholder="Insert ID e.g. JS-12345"
            style={{
              width: '100%',
              padding: '0.6rem 0.875rem 0.6rem 2.4rem',
              border: 'none',
              borderRadius: 'var(--radius-pill)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.9rem',
              color: 'var(--aura-ink)',
              background: 'var(--aura-tile)',
              outline: 'none',
            }}
          />
          <Search
            size={15}
            style={{
              position: 'absolute',
              left: '0.875rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--aura-accent)',
              pointerEvents: 'none',
            }}
          />
        </div>
        <button
          type="submit"
          disabled={loading || !trackingId.trim()}
          style={{
            flexShrink: 0,
            padding: '0.6rem 1.25rem',
            borderRadius: 'var(--radius-pill)',
            background: 'var(--aura-accent)',
            color: '#FFFFFF',
            border: 'none',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.82rem',
            fontWeight: 500,
            cursor: loading || !trackingId.trim() ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? <Loader2 size={15} style={{ animation: 'spin 0.8s linear infinite' }} /> : 'Dispense →'}
        </button>
      </form>

      {/* Mechanical Ticket Dispenser Chute Slot */}
      <div
        aria-hidden="true"
        style={{
          height: 10,
          borderRadius: 999,
          background: 'var(--aura-ink)',
          opacity: 0.85,
          marginBottom: complaint ? 0 : 4,
          boxShadow: 'inset 0 3px 6px rgba(0,0,0,0.45)',
        }}
      />

      {/* Error */}
      {error && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1rem',
            background: '#FDF2F2',
            border: '1px solid #F87171',
            borderRadius: 14,
            color: '#B91C1C',
            fontSize: '0.85rem',
            fontFamily: 'var(--font-body)',
            animation: 'fade-slide-up 200ms ease',
          }}
        >
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {/* Complaint card */}
      {complaint && !error && (
        <div
          style={{
            background: 'var(--leaf-pale)',
            border: '1.5px solid var(--leaf-light)',
            borderRadius: 16,
            padding: '1.125rem',
            animation: 'fade-slide-up 250ms ease',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.35rem' }}>{emoji}</span>
              <div>
                <div
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontWeight: 600,
                    fontSize: '0.9375rem',
                    color: 'var(--ink)',
                  }}
                >
                  {complaint.category}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--ink-soft)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: 2 }}>
                  ID: <strong style={{ color: 'var(--moss)' }}>{complaint.tracking_id}</strong>
                  <button
                    type="button"
                    onClick={handleCopyId}
                    title="Copy tracking ID"
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 2,
                      cursor: 'pointer',
                      color: idCopied ? 'var(--moss)' : 'var(--ink-soft)',
                      display: 'inline-flex',
                      alignItems: 'center',
                    }}
                  >
                    {idCopied ? <Check size={13} /> : <Copy size={13} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Status badge */}
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '0.25rem 0.65rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.72rem',
                fontWeight: 600,
                fontFamily: 'var(--font-body)',
                color: '#fff',
                background: STATUS_COLORS[complaint.status] ?? 'var(--moss)',
                whiteSpace: 'nowrap',
              }}
            >
              {STATUS_LABELS[complaint.status] ?? complaint.status}
            </span>
          </div>

          {/* Complaint text */}
          <p
            style={{
              fontSize: '0.875rem',
              color: 'var(--ink)',
              lineHeight: 1.55,
              padding: '0.75rem 0.875rem',
              background: '#fff',
              borderRadius: 10,
              borderLeft: '4px solid var(--moss)',
              margin: 0,
            }}
          >
            {complaint.raw_text}
          </p>

          {/* Urgency + meta */}
          <div
            style={{
              display: 'flex',
              gap: '1rem',
              fontSize: '0.78rem',
              color: 'var(--ink-soft)',
              flexWrap: 'wrap',
            }}
          >
            <span>⚡ Urgency: <strong style={{ color: complaint.urgency >= 75 ? '#C0392B' : 'var(--ink)' }}>{complaint.urgency}/100</strong></span>
            <span>🗣️ {complaint.language}</span>
            <span>📅 {new Date(complaint.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
          </div>

          {/* Upvote button */}
          <button
            id="upvote-btn"
            onClick={handleUpvote}
            disabled={upvoted || upvoting}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.6rem 1.125rem',
              borderRadius: 'var(--radius-pill)',
              border: `1.5px solid ${upvoted ? 'var(--deep-moss)' : 'var(--moss)'}`,
              background: upvoted ? 'var(--deep-moss)' : '#fff',
              color: upvoted ? '#fff' : 'var(--moss)',
              fontFamily: 'var(--font-body)',
              fontWeight: 600,
              fontSize: '0.875rem',
              cursor: upvoted ? 'default' : 'pointer',
              transition: 'all 200ms ease',
              width: '100%',
              justifyContent: 'center',
            }}
          >
            {upvoting ? (
              <Loader2 size={15} style={{ animation: 'spin 0.8s linear infinite' }} />
            ) : upvoted ? (
              <CheckCircle size={15} />
            ) : (
              <ThumbsUp size={15} />
            )}
            {upvoted
              ? `Supported! ${upvoteCount} people have this problem`
              : upvoting
              ? 'Saving…'
              : `👍 I have this problem too (${upvoteCount} already)`}
          </button>

          {/* Official Printable Slip Button */}
          <button
            type="button"
            onClick={() => {
              playClick();
              setShowReceipt(true);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.6rem 1.125rem',
              borderRadius: 'var(--radius-pill)',
              border: '1.5px solid rgba(18, 53, 36, 0.15)',
              background: '#FFFFFF',
              color: 'var(--ink)',
              fontFamily: 'var(--font-body)',
              fontWeight: 700,
              fontSize: '0.85rem',
              cursor: 'pointer',
              width: '100%',
              justifyContent: 'center',
              transition: 'all 160ms ease',
            }}
          >
            <FileText size={15} color="var(--moss)" />
            <span>View / Print Official Acknowledgment Slip</span>
          </button>
        </div>
      )}

      {/* Official Grievance Receipt Modal */}
      {complaint && (
        <GrievanceReceiptModal
          complaint={complaint}
          isOpen={showReceipt}
          onClose={() => setShowReceipt(false)}
        />
      )}
    </div>
  );
}
