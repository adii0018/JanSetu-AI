import React, { useEffect, useState, useMemo } from 'react';
import { Search, Info, ChevronDown, ChevronUp } from 'lucide-react';
import type { PriorityRow } from '../../services/types';
import { ErrorState } from '../ui/ErrorState';

interface PriorityListProps {
  rows: PriorityRow[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

const SEGMENT_COLORS = {
  demand: 'var(--moss)',
  infra: '#C0392B',
  budget: '#D97706',
};

function PriorityRowItem({ row, index }: { row: PriorityRow; index: number }) {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 60 * Math.min(index, 6) + 100);
    return () => clearTimeout(t);
  }, [index]);

  const wDemand = row.demand_score * 0.45;
  const wInfra  = row.infra_gap * 0.30;
  const wBudget = row.budget_gap * 0.25;
  const totalW = wDemand + wInfra + wBudget || 1;
  const demandW = (wDemand / totalW) * 100;
  const infraW  = (wInfra / totalW) * 100;
  const budgetW = (wBudget / totalW) * 100;

  // Rank Styling
  let rankBadgeStyle: React.CSSProperties = {
    width: 26,
    height: 26,
    borderRadius: '50%',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.75rem',
    fontWeight: 700,
    flexShrink: 0,
  };

  let rankContent = `${index + 1}`;

  if (index === 0) {
    rankBadgeStyle = { ...rankBadgeStyle, background: 'var(--aura-tint-butter)', color: 'var(--aura-ink)', border: '1px solid var(--aura-accent)' };
    rankContent = '🥇';
  } else if (index === 1) {
    rankBadgeStyle = { ...rankBadgeStyle, background: 'var(--pastel-sky)', color: 'var(--aura-ink)', border: '1px solid var(--aura-line)' };
    rankContent = '🥈';
  } else if (index === 2) {
    rankBadgeStyle = { ...rankBadgeStyle, background: 'var(--pastel-peach)', color: 'var(--aura-ink)', border: '1px solid var(--aura-line)' };
    rankContent = '🥉';
  } else {
    rankBadgeStyle = { ...rankBadgeStyle, background: 'var(--aura-cream)', color: 'var(--aura-ink)', border: '1px solid var(--aura-line)' };
  }

  return (
    <div
      style={{
        padding: '0.75rem 0.95rem',
        borderRadius: 16,
        background: index === 0 ? 'var(--aura-tint-butter)' : 'var(--aura-paper)',
        border: index === 0 ? '1px solid var(--aura-accent)' : '1px solid var(--aura-line)',
        transition: 'transform 160ms ease, border-color 160ms ease',
      }}
    >
      {/* Row header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0 }}>
          <span style={rankBadgeStyle}>{rankContent}</span>
          <span
            style={{
              fontFamily: 'var(--font-body)',
              fontWeight: 600,
              fontSize: '0.9rem',
              color: 'var(--aura-ink)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {row.ward_name}
          </span>
          {index === 0 && (
            <span className="aura-mono" style={{ fontSize: '0.64rem', fontWeight: 600, background: 'var(--aura-accent)', color: 'var(--aura-paper)', padding: '0.16rem 0.5rem', borderRadius: 999, letterSpacing: '0.04em' }}>
              TOP PRIORITY
            </span>
          )}
        </div>

        {/* Priority Score */}
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 400,
              fontSize: '1.25rem',
              color: index === 0 ? 'var(--aura-accent)' : 'var(--aura-ink)',
              letterSpacing: '-0.02em',
            }}
          >
            {Math.round(row.priority_score)}
          </span>
          <span className="aura-mono" style={{ fontSize: '0.68rem', color: 'var(--aura-muted)', marginLeft: 3 }}>pts</span>
        </div>
      </div>

      {/* Segmented bar */}
      <div
        style={{ display: 'flex', height: 6, borderRadius: 4, overflow: 'hidden', background: 'var(--aura-cream)', gap: 1 }}
        role="img"
        aria-label={`Priority breakdown: demand ${Math.round(row.demand_score)}, infra gap ${row.infra_gap}, budget gap ${row.budget_gap}`}
      >
        <div style={{ width: animated ? `${demandW}%` : '0%', background: SEGMENT_COLORS.demand, borderRadius: '3px 0 0 3px', transition: 'width 600ms ease' }} />
        <div style={{ width: animated ? `${infraW}%` : '0%', background: SEGMENT_COLORS.infra, transition: 'width 600ms ease 60ms' }} />
        <div style={{ width: animated ? `${budgetW}%` : '0%', background: SEGMENT_COLORS.budget, borderRadius: '0 3px 3px 0', transition: 'width 600ms ease 120ms' }} />
      </div>

      {/* Compact Caption Metrics */}
      <div className="aura-mono" style={{ marginTop: '0.35rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--aura-muted)', flexWrap: 'wrap', gap: 6 }}>
        <span><b>{row.complaint_count}</b> complaints</span>
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <span style={{ color: SEGMENT_COLORS.demand }}>Demand: <b>{Math.round(row.demand_score)}</b></span>
          <span style={{ color: SEGMENT_COLORS.infra }}>Infra Gap: <b>{row.infra_gap}</b></span>
          <span style={{ color: SEGMENT_COLORS.budget }}>Budget Gap: <b>{row.budget_gap}</b></span>
        </div>
      </div>
    </div>
  );
}

export function PriorityList({ rows, loading, error, onRetry }: PriorityListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [showFormulaInfo, setShowFormulaInfo] = useState(false);

  const filteredRows = useMemo(() => {
    if (!searchTerm.trim()) return rows;
    const term = searchTerm.toLowerCase().trim();
    return rows.filter((r) => r.ward_name.toLowerCase().includes(term));
  }, [rows, searchTerm]);

  const visibleRows = useMemo(() => {
    if (showAll || searchTerm.trim()) return filteredRows;
    return filteredRows.slice(0, 5);
  }, [filteredRows, showAll, searchTerm]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', background: 'var(--aura-tile)', borderRadius: 24, padding: '1.35rem', border: '1px solid var(--aura-line)', boxShadow: 'var(--shadow-aura)', color: 'var(--aura-ink)' }}>
      {/* Header */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <div className="aura-mono" style={{ marginBottom: 4, color: 'var(--aura-accent)', fontSize: '0.72rem' }}>PRIORITY RANKING BY AREA</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: '1.45rem', color: 'var(--aura-ink)', letterSpacing: '-0.02em', margin: 0 }}>
              Investment Priorities
            </h2>
          </div>

          {/* Formula Info Toggle Button */}
          <button
            type="button"
            onClick={() => setShowFormulaInfo(!showFormulaInfo)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.32rem 0.75rem',
              borderRadius: 999,
              background: showFormulaInfo ? 'var(--aura-sage)' : 'var(--aura-paper)',
              border: '1px solid var(--aura-line)',
              color: 'var(--aura-ink)',
              fontSize: '0.75rem',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            <Info size={13} />
            {showFormulaInfo ? 'Hide Formula' : 'Formula Info'}
          </button>
        </div>

        {/* Formula Explainer Banner */}
        {showFormulaInfo && (
          <div style={{ marginTop: '0.7rem', padding: '0.75rem 0.95rem', borderRadius: 14, background: 'var(--aura-cream)', border: '1px solid var(--aura-line)', fontSize: '0.78rem', color: 'var(--aura-ink)' }}>
            <div style={{ fontWeight: 600, marginBottom: '0.25rem', color: 'var(--aura-accent)' }}>
              Multi-Criteria Decision Analysis (MCDA) Scoring Model
            </div>
            <div className="aura-mono" style={{ fontSize: '0.75rem', background: 'var(--aura-paper)', padding: '0.4rem 0.65rem', borderRadius: 8, border: '1px solid var(--aura-line)', marginTop: 4 }}>
              Score = (Demand × 45%) + (Infra Gap × 30%) + (Budget Gap × 25%)
            </div>
          </div>
        )}
      </div>

      {/* Search Input Box */}
      {!loading && !error && rows.length > 0 && (
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--aura-muted)' }} />
          <input
            type="text"
            placeholder="Search area, city or ward…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '0.52rem 0.85rem 0.52rem 2.3rem',
              fontSize: '0.84rem',
              borderRadius: 999,
              border: '1px solid var(--aura-line)',
              background: 'var(--aura-paper)',
              color: 'var(--aura-ink)',
              outline: 'none',
              fontFamily: 'var(--font-body)',
            }}
          />
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 60, borderRadius: 12 }} />
          ))}
        </div>
      )}

      {error && <ErrorState message={error} onRetry={onRetry} />}

      {!loading && !error && rows.length === 0 && (
        <p style={{ color: 'var(--aura-muted)', textAlign: 'center', padding: '1.5rem 0', fontSize: '0.85rem' }}>No ward priority data available.</p>
      )}

      {/* List Container with Controlled Compact Scrollable Height */}
      {!loading && !error && filteredRows.length > 0 && (
        <>
          <div
            data-lenis-prevent="true"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.55rem',
              maxHeight: showAll ? '480px' : 'none',
              overflowY: showAll ? 'auto' : 'visible',
              overscrollBehavior: 'contain',
              paddingRight: showAll ? 4 : 0,
            }}
          >
            {visibleRows.map((row, i) => (
              <PriorityRowItem key={row.ward_name} row={row} index={i} />
            ))}
          </div>

          {/* Expand / Collapse Toggle Button */}
          {filteredRows.length > 5 && !searchTerm && (
            <button
              type="button"
              onClick={() => setShowAll(!showAll)}
              style={{
                width: '100%',
                padding: '0.55rem',
                borderRadius: 999,
                background: 'var(--aura-sage)',
                border: '1px solid var(--aura-line)',
                color: 'var(--aura-ink)',
                fontWeight: 500,
                fontSize: '0.8rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.35rem',
              }}
            >
              {showAll ? (
                <>Show Top 5 Only <ChevronUp size={14} /></>
              ) : (
                <>Show All {filteredRows.length} Areas <ChevronDown size={14} /></>
              )}
            </button>
          )}

          {/* Legend */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', paddingTop: '0.65rem', borderTop: '1px solid var(--aura-line)', marginTop: '0.2rem' }}>
            <span className="aura-mono" style={{ fontSize: '0.7rem', color: 'var(--aura-muted)' }}>BREAKDOWN LEGEND:</span>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              {[
                { label: 'Demand (45%)', color: SEGMENT_COLORS.demand },
                { label: 'Infra Gap (30%)', color: SEGMENT_COLORS.infra },
                { label: 'Budget Gap (25%)', color: SEGMENT_COLORS.budget },
              ].map(({ label, color }) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: color }} aria-hidden="true" />
                  <span style={{ fontSize: '0.72rem', color: 'var(--aura-muted)', fontFamily: 'var(--font-body)', fontWeight: 500 }}>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
