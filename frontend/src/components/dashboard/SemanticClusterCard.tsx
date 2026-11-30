import React, { useState, useMemo } from 'react';
import { Layers, ChevronDown, ChevronUp, Cpu, Users, Sparkles, Search, Filter, AlertTriangle, Zap, CheckCircle2 } from 'lucide-react';
import type { SemanticCluster } from '../../services/types';

interface SemanticClusterCardProps {
  clusters: SemanticCluster[];
  loading?: boolean;
}

export function SemanticClusterCard({ clusters, loading = false }: SemanticClusterCardProps) {
  const [expandedCluster, setExpandedCluster] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'merged' | 'urgent'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const toggleExpand = (id: string) => {
    setExpandedCluster((prev) => (prev === id ? null : id));
  };

  // Filter clusters based on active tab & search query
  const filteredClusters = useMemo(() => {
    let result = clusters;
    if (activeTab === 'merged') {
      result = result.filter((c) => c.count > 1);
    } else if (activeTab === 'urgent') {
      result = result.filter((c) => c.avg_urgency >= 50);
    }

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      result = result.filter(
        (c) =>
          c.cluster_name.toLowerCase().includes(term) ||
          c.category.toLowerCase().includes(term) ||
          c.location.toLowerCase().includes(term) ||
          c.sample_texts.some((t) => t.toLowerCase().includes(term))
      );
    }
    return result;
  }, [clusters, activeTab, searchTerm]);

  // Aggregate stats
  const totalMergedCount = useMemo(
    () => clusters.filter((c) => c.count > 1).reduce((acc, c) => acc + c.count, 0),
    [clusters]
  );

  if (loading) {
    return (
      <div style={{ padding: '1.5rem', background: 'var(--aura-tile)', borderRadius: 24, border: '1px solid var(--aura-line)', boxShadow: 'var(--shadow-aura)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div className="skeleton" style={{ width: 40, height: 40, borderRadius: 10 }} />
          <div>
            <div className="skeleton" style={{ width: 240, height: 20, borderRadius: 6, marginBottom: 6 }} />
            <div className="skeleton" style={{ width: 340, height: 14, borderRadius: 4 }} />
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div className="skeleton" style={{ width: '100%', height: 72, borderRadius: 14 }} />
          <div className="skeleton" style={{ width: '100%', height: 72, borderRadius: 14 }} />
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '1.5rem', background: 'var(--aura-tile)', borderRadius: 24, border: '1px solid var(--aura-line)', boxShadow: 'var(--shadow-aura)', color: 'var(--aura-ink)' }}>
      {/* ── Header Bar ─────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--aura-line)', paddingBottom: '1.25rem', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              background: 'var(--aura-ink)',
              color: 'var(--aura-paper)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Cpu size={20} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 400, color: 'var(--aura-ink)', margin: 0, fontFamily: 'var(--font-display)' }}>
                AI Auto-Grouped Problem Clusters
              </h3>
              <span
                className="aura-mono"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: '0.68rem',
                  fontWeight: 500,
                  background: 'var(--aura-sage)',
                  color: 'var(--aura-ink)',
                  border: '1px solid var(--aura-line)',
                  padding: '0.2rem 0.6rem',
                  borderRadius: 999,
                }}
              >
                <Sparkles size={11} color="var(--aura-accent)" /> TF-IDF VECTOR MATCHING
              </span>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--aura-muted)', margin: '0.25rem 0 0 0' }}>
              Cosine similarity groups duplicate citizen complaints in real-time across 10+ Indian languages.
            </p>
          </div>
        </div>

        {/* Realtime Stats Pills */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <div style={{ background: 'var(--aura-paper)', border: '1px solid var(--aura-line)', padding: '0.45rem 0.85rem', borderRadius: 14, textAlign: 'center' }}>
            <div className="aura-mono" style={{ fontSize: '0.66rem', color: 'var(--aura-muted)' }}>TOTAL CLUSTERS</div>
            <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--aura-ink)' }}>{clusters.length}</div>
          </div>
          <div style={{ background: 'var(--aura-sage)', border: '1px solid var(--aura-line)', padding: '0.45rem 0.85rem', borderRadius: 14, textAlign: 'center' }}>
            <div className="aura-mono" style={{ fontSize: '0.66rem', color: 'var(--aura-muted)' }}>MERGED DUPES</div>
            <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--aura-ink)' }}>{totalMergedCount} reports</div>
          </div>
        </div>
      </div>

      {/* ── Filter Tabs & Search Bar ──────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.35rem', background: 'var(--aura-cream)', border: '1px solid var(--aura-line)', padding: '0.25rem', borderRadius: 999, flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: `All Clusters (${clusters.length})` },
            { id: 'merged', label: `Merged Dupes (${clusters.filter((c) => c.count > 1).length})` },
            { id: 'urgent', label: `High Urgency` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                padding: '0.38rem 0.85rem',
                borderRadius: 999,
                fontSize: '0.78rem',
                fontWeight: activeTab === tab.id ? 600 : 500,
                background: activeTab === tab.id ? 'var(--aura-ink)' : 'transparent',
                color: activeTab === tab.id ? 'var(--aura-paper)' : 'var(--aura-muted)',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 160ms ease',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div style={{ position: 'relative', width: 260 }}>
          <Search size={14} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--aura-muted)' }} />
          <input
            type="text"
            placeholder="Search problem clusters…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '0.45rem 0.85rem 0.45rem 2.3rem',
              fontSize: '0.82rem',
              borderRadius: 999,
              border: '1px solid var(--aura-line)',
              background: 'var(--aura-paper)',
              color: 'var(--aura-ink)',
              outline: 'none',
              fontFamily: 'var(--font-body)',
            }}
          />
        </div>
      </div>

      {/* ── Cluster List ─────────────────────────────────────── */}
      {filteredClusters.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2.5rem 1rem', background: 'var(--aura-paper)', borderRadius: 16, border: '1px dashed var(--aura-line)', color: 'var(--aura-muted)', fontSize: '0.875rem' }}>
          No problem clusters found matching current filter/search.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {filteredClusters.map((c) => {
            const isExpanded = expandedCluster === c.cluster_id;
            const isMulti = c.count > 1;

            let urgencyColor = 'var(--aura-ink)';
            let urgencyBg = 'var(--aura-sage)';
            if (c.avg_urgency >= 70) {
              urgencyColor = 'var(--aura-accent)';
              urgencyBg = 'var(--aura-blush)';
            } else if (c.avg_urgency >= 45) {
              urgencyColor = 'var(--aura-ink)';
              urgencyBg = 'var(--aura-tint-butter)';
            }

            return (
              <div
                key={c.cluster_id}
                style={{
                  border: isMulti ? '1.5px solid var(--aura-accent)' : '1px solid var(--aura-line)',
                  borderRadius: 18,
                  background: isMulti ? 'var(--aura-cream)' : 'var(--aura-paper)',
                  transition: 'all 200ms ease',
                  overflow: 'hidden',
                }}
              >
                {/* Cluster Header Row */}
                <div
                  onClick={() => toggleExpand(c.cluster_id)}
                  style={{
                    padding: '0.95rem 1.25rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    gap: '1rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flex: 1, minWidth: 0 }}>
                    <div
                      className="aura-mono"
                      style={{
                        padding: '0.32rem 0.7rem',
                        borderRadius: 999,
                        background: isMulti ? 'var(--aura-accent)' : 'var(--aura-ink)',
                        color: 'var(--aura-paper)',
                        fontWeight: 600,
                        fontSize: '0.72rem',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {c.category}
                    </div>

                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 600, color: 'var(--aura-ink)', fontSize: '0.95rem' }}>
                          {c.cluster_name}
                        </span>

                        {isMulti && (
                          <span
                            className="aura-mono"
                            style={{
                              fontSize: '0.68rem',
                              fontWeight: 600,
                              background: 'var(--aura-sage)',
                              color: 'var(--aura-ink)',
                              border: '1px solid var(--aura-line)',
                              padding: '0.15rem 0.55rem',
                              borderRadius: 999,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                          >
                            <Layers size={10} /> {c.count} DUPES MERGED
                          </span>
                        )}
                      </div>

                      <div className="aura-mono" style={{ fontSize: '0.74rem', color: 'var(--aura-muted)', marginTop: 5, display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                        <span>Location: <b style={{ color: 'var(--aura-ink)' }}>{c.location || 'Pan-India'}</b></span>
                        <span>Multiplier: <b style={{ color: 'var(--aura-ink)' }}>x{c.demand_multiplier}</b></span>
                        <span style={{ color: urgencyColor, background: urgencyBg, padding: '0.12rem 0.5rem', borderRadius: 999, border: '1px solid var(--aura-line)', fontWeight: 600, fontSize: '0.7rem' }}>
                          Urgency {c.avg_urgency}/100
                        </span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span
                      className="aura-mono"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        fontSize: '0.76rem',
                        fontWeight: 500,
                        color: 'var(--aura-ink)',
                        background: 'var(--aura-paper)',
                        padding: '0.35rem 0.8rem',
                        borderRadius: 999,
                        border: '1px solid var(--aura-line)',
                      }}
                    >
                      <Users size={13} /> {c.count} {c.count === 1 ? 'Report' : 'Reports'}
                    </span>

                    {isExpanded ? <ChevronUp size={18} color="var(--aura-muted)" /> : <ChevronDown size={18} color="var(--aura-muted)" />}
                  </div>
                </div>

                {/* Expanded Original Complaint Texts */}
                {isExpanded && (
                  <div
                    style={{
                      padding: '1rem 1.25rem',
                      borderTop: '1px solid var(--aura-line)',
                      background: 'var(--aura-paper)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.75rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                      <div className="aura-mono" style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--aura-accent)', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: 5 }}>
                        <CheckCircle2 size={14} /> Auto-Merged Citizen Reports
                      </div>
                      <span className="aura-mono" style={{ fontSize: '0.7rem', color: 'var(--aura-muted)' }}>
                        Vector Match &gt;0.25 Cosine
                      </span>
                    </div>

                    {c.sample_texts.map((text, idx) => (
                      <div
                        key={idx}
                        style={{
                          padding: '0.75rem 1rem',
                          borderRadius: 12,
                          background: 'var(--aura-tile)',
                          border: '1px solid var(--aura-line)',
                          borderLeft: '3px solid var(--aura-accent)',
                          fontSize: '0.84rem',
                          color: 'var(--aura-ink)',
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                          gap: '0.75rem',
                        }}
                      >
                        <div style={{ flex: 1 }}>
                          <span style={{ fontWeight: 600, color: 'var(--aura-accent)', marginRight: 6 }}>
                            Citizen #{idx + 1}:
                          </span>
                          &ldquo;{text}&rdquo;
                        </div>
                        {c.complaint_ids[idx] && (
                          <span
                            className="aura-mono"
                            style={{
                              fontSize: '0.72rem',
                              background: 'var(--aura-paper)',
                              padding: '0.2rem 0.55rem',
                              borderRadius: 999,
                              border: '1px solid var(--aura-line)',
                              color: 'var(--aura-muted)',
                            }}
                          >
                            {c.complaint_ids[idx]}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

