import React, { useState } from 'react';
import {
  Search,
  ThumbsUp,
  CheckCircle,
  AlertCircle,
  Loader2,
  Copy,
  Check,
  FileText,
  ArrowRight,
} from 'lucide-react';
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

const STATUS_BADGE: Record<string, { label: string; bg: string; color: string }> = {
  submitted: { label: 'Submitted', bg: 'var(--pastel-sky)', color: 'var(--aura-ink)' },
  under_review: { label: 'Under Review', bg: 'var(--aura-tint-butter)', color: 'var(--aura-ink)' },
  approved: { label: 'Approved', bg: 'var(--pastel-mint)', color: 'var(--aura-ink)' },
  resolved: { label: 'Resolved', bg: 'var(--aura-sage)', color: 'var(--aura-ink)' },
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
  const [focused, setFocused] = useState(false);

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
  const statusInfo = complaint
    ? STATUS_BADGE[complaint.status] ?? { label: complaint.status, bg: 'var(--aura-oat)', color: 'var(--aura-ink)' }
    : null;

  return (
    <div
      style={{
        background: 'linear-gradient(180deg, var(--pastel-mint) 0%, var(--aura-paper) 42%)',
        border: '1px solid var(--aura-line)',
        borderRadius: 26,
        padding: '1.5rem',
        boxShadow: '0 16px 44px rgba(26, 24, 22, 0.06)',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
      }}
    >
      {/* Minimal Serif Header */}
      <div>
        <h3
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 400,
            fontSize: '1.55rem',
            letterSpacing: '-0.02em',
            color: 'var(--aura-ink)',
            margin: 0,
            lineHeight: 1.1,
          }}
        >
          Track Your Complaint
        </h3>
        <p style={{ fontSize: '0.86rem', color: 'var(--aura-muted)', margin: '5px 0 0' }}>
          Enter your Tracking ID (e.g. JS-12345) for live status.
        </p>
      </div>

      {/* Floating Spotlight Search Pill */}
      <form
        onSubmit={handleSearch}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '6px 6px 6px 14px',
          borderRadius: 999,
          background: 'var(--aura-paper)',
          border: `1.5px solid ${focused ? 'var(--aura-accent)' : 'var(--aura-line-strong)'}`,
          boxShadow: focused ? '0 10px 26px rgba(201, 72, 44, 0.08)' : '0 6px 20px rgba(26, 24, 22, 0.04)',
          transition: 'border-color 180ms ease, box-shadow 180ms ease',
        }}
      >
        <Search size={16} color="var(--aura-muted)" style={{ flexShrink: 0 }} />
        <input
          id="tracking-id-input"
          type="text"
          value={trackingId}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => setTrackingId(e.target.value)}
          placeholder="e.g. JS-12345"
          style={{
            flex: 1,
            minWidth: 0,
            border: 'none',
            background: 'transparent',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.9rem',
            color: 'var(--aura-ink)',
            outline: 'none',
          }}
        />
        <button
          type="submit"
          disabled={loading || !trackingId.trim()}
          aria-label="Search complaint"
          style={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            background: trackingId.trim() ? 'var(--aura-ink)' : 'var(--aura-oat)',
            color: trackingId.trim() ? 'var(--aura-paper)' : 'var(--aura-muted)',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: loading || !trackingId.trim() ? 'not-allowed' : 'pointer',
            flexShrink: 0,
            transition: 'background 160ms ease',
          }}
        >
          {loading ? (
            <Loader2 size={16} style={{ animation: 'spin 0.8s linear infinite' }} />
          ) : (
            <ArrowRight size={17} />
          )}
        </button>
      </form>

      {/* Error */}
      {error && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1rem',
            background: 'var(--aura-blush)',
            border: '1px solid var(--aura-accent)',
            borderRadius: 16,
            color: 'var(--aura-accent)',
            fontSize: '0.84rem',
          }}
        >
          <AlertCircle size={16} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {/* Found Complaint Card */}
      {complaint && !error && (
        <div
          style={{
            background: 'var(--aura-tile)',
            border: '1px solid var(--aura-line)',
            borderRadius: 20,
            padding: '1.15rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: '1.4rem' }}>{emoji}</span>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.96rem', color: 'var(--aura-ink)' }}>
                  {complaint.category}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--aura-muted)', display: 'flex', alignItems: 'center', gap: 5, marginTop: 2 }}>
                  <span className="aura-mono">{complaint.tracking_id}</span>
                  <button
                    type="button"
                    onClick={handleCopyId}
                    title="Copy tracking ID"
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 2,
                      cursor: 'pointer',
                      color: idCopied ? 'var(--aura-accent)' : 'var(--aura-muted)',
                      display: 'inline-flex',
                      alignItems: 'center',
                    }}
                  >
                    {idCopied ? <Check size={13} /> : <Copy size={13} />}
                  </button>
                </div>
              </div>
            </div>

            {statusInfo && (
              <span
                className="aura-mono"
                style={{
                  padding: '4px 10px',
                  borderRadius: 999,
                  fontSize: '0.72rem',
                  fontWeight: 500,
                  background: statusInfo.bg,
                  color: statusInfo.color,
                  border: '1px solid var(--aura-line)',
                }}
              >
                {statusInfo.label}
              </span>
            )}
          </div>

          <p
            style={{
              fontSize: '0.88rem',
              color: 'var(--aura-ink)',
              lineHeight: 1.55,
              padding: '0.75rem 0.9rem',
              background: 'var(--aura-paper)',
              borderRadius: 14,
              border: '1px solid var(--aura-line)',
              margin: 0,
            }}
          >
            {complaint.raw_text}
          </p>

          <div
            className="aura-mono"
            style={{
              display: 'flex',
              gap: '0.9rem',
              fontSize: '0.74rem',
              color: 'var(--aura-muted)',
              flexWrap: 'wrap',
            }}
          >
            <span>Urgency: <strong style={{ color: 'var(--aura-ink)' }}>{complaint.urgency}/100</strong></span>
            <span>· {complaint.language}</span>
            <span>· {new Date(complaint.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              id="upvote-btn"
              onClick={handleUpvote}
              disabled={upvoted || upvoting}
              style={{
                flex: 1,
                minWidth: 160,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                padding: '0.6rem 1rem',
                borderRadius: 999,
                border: '1px solid var(--aura-line)',
                background: upvoted ? 'var(--aura-sage)' : 'var(--aura-paper)',
                color: 'var(--aura-ink)',
                fontSize: '0.82rem',
                fontWeight: 500,
                cursor: upvoted ? 'default' : 'pointer',
              }}
            >
              {upvoting ? (
                <Loader2 size={14} style={{ animation: 'spin 0.8s linear infinite' }} />
              ) : upvoted ? (
                <CheckCircle size={14} color="var(--aura-accent)" />
              ) : (
                <ThumbsUp size={14} color="var(--aura-accent)" />
              )}
              <span>{upvoted ? `Supported (${upvoteCount})` : `Endorse (+1) · ${upvoteCount}`}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playClick();
                setShowReceipt(true);
              }}
              style={{
                flex: 1,
                minWidth: 150,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                padding: '0.6rem 1rem',
                borderRadius: 999,
                border: 'none',
                background: 'var(--aura-ink)',
                color: 'var(--aura-paper)',
                fontSize: '0.82rem',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              <FileText size={14} />
              <span>View Receipt</span>
            </button>
          </div>
        </div>
      )}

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
