import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  Users,
  FileText,
  AlertTriangle,
  RefreshCw,
  LogOut,
  Search,
  BarChart3,
  MapPin,
  TrendingUp,
  RotateCcw,
  FileSpreadsheet,
  Sun,
  Moon,
  ArrowUpRight,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { PageContainer } from '../components/layout/PageContainer';
import { PriorityList } from '../components/dashboard/PriorityList';
import { CategoryChart } from '../components/dashboard/CategoryChart';
import { LiveFeed } from '../components/dashboard/LiveFeed';
import { HotspotMap } from '../components/dashboard/HotspotMap';
import { SemanticClusterCard } from '../components/dashboard/SemanticClusterCard';
import { BrandMark } from '../aura/components/nav/AuraNavbar';
import { PaperClip } from '../aura/components/visuals/PaperCraftPrimitives';
import { useAura } from '../aura/AuraContext';
import { useToast } from '../components/ui/Toast';
import { playClick } from '../utils/sounds';
import { useAuth } from '../context/AuthContext';
import {
  getDashboardSummary,
  getDashboardPriorities,
  getDashboardCategories,
  getComplaints,
  getWards,
  resetDemo,
  getMapData,
  getSemanticClusters,
  getGeoClusters,
} from '../services/api';
import type {
  DashboardSummary,
  PriorityRow,
  CategoryCount,
  Complaint,
  Ward,
  MapWard,
  SemanticClustersResponse,
  GeoClustersResponse,
} from '../services/types';

const ADMIN_KEY = 'jansetu-admin-2026';
const BASE_URL = (import.meta.env.VITE_API_BASE_URL as string) || 'http://localhost:8000';

interface AdminComplaint {
  id: number;
  tracking_id: string;
  user_email: string;
  raw_text: string;
  category: string;
  urgency: number;
  confidence: number;
  status: string;
  channel: string;
  language: string;
  upvote_count: number;
  ward_name: string;
  created_at: string;
}

interface AdminUser {
  id: number;
  full_name: string;
  email: string;
  city_ward: string;
  is_verified: boolean;
  created_at: string;
}

type LoadState<T> = { data: T | null; loading: boolean; error: string | null };
function init<T>(): LoadState<T> {
  return { data: null, loading: true, error: null };
}

const STATUS_BADGE: Record<string, { label: string; bg: string; color: string }> = {
  submitted: { label: 'Submitted', bg: 'var(--aura-tint-butter)', color: 'var(--aura-ink)' },
  under_review: { label: 'Under Review', bg: 'var(--pastel-sky)', color: 'var(--aura-ink)' },
  approved: { label: 'Approved', bg: 'var(--pastel-mint)', color: 'var(--aura-ink)' },
  resolved: { label: 'Resolved', bg: 'var(--aura-sage)', color: 'var(--aura-ink)' },
};

function urgencyBadgeStyle(u: number): React.CSSProperties {
  if (u >= 75) return { background: '#DC2626', color: '#FFFFFF' };
  if (u >= 50) return { background: '#D97706', color: '#FFFFFF' };
  return { background: 'var(--aura-sage)', color: 'var(--aura-ink)' };
}

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_BADGE[status] || {
    label: status,
    bg: 'var(--aura-oat)',
    color: 'var(--aura-ink)',
  };
  return (
    <span
      className="aura-mono"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '0.24rem 0.7rem',
        borderRadius: 999,
        fontSize: '0.72rem',
        fontWeight: 500,
        color: cfg.color,
        background: cfg.bg,
        border: '1px solid var(--aura-line)',
        whiteSpace: 'nowrap',
      }}
    >
      {cfg.label}
    </span>
  );
}

export function AdminPanel() {
  const { showToast } = useToast();
  const { openAuthModal } = useAuth();
  const { theme, toggleTheme } = useAura();
  const [activeTab, setActiveTab] = useState<'analytics' | 'complaints' | 'users'>('analytics');

  const [isAuthenticated] = useState<boolean>(
    () => localStorage.getItem('jansetu_admin_auth') === 'true'
  );

  useEffect(() => {
    if (!isAuthenticated) {
      openAuthModal('login');
      window.location.replace('/?login=required');
    }
  }, [isAuthenticated, openAuthModal]);

  const [refreshing, setRefreshing] = useState(false);
  const [resetting, setResetting] = useState(false);

  const [summary, setSummary] = useState<LoadState<DashboardSummary>>(init());
  const [priorities, setPriorities] = useState<LoadState<PriorityRow[]>>(init());
  const [categories, setCategories] = useState<LoadState<CategoryCount[]>>(init());
  const [complaintsData, setComplaintsData] = useState<LoadState<Complaint[]>>(init());
  const [wards, setWards] = useState<LoadState<Ward[]>>(init());
  const [mapData, setMapData] = useState<LoadState<MapWard[]>>(init());
  const [semanticClusters, setSemanticClusters] = useState<LoadState<SemanticClustersResponse>>(init());
  const [geoClusters, setGeoClusters] = useState<LoadState<GeoClustersResponse>>(init());

  const [adminComplaints, setAdminComplaints] = useState<AdminComplaint[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const headers = { 'Content-Type': 'application/json', 'x-admin-key': ADMIN_KEY };

  const fetchAnalytics = useCallback(async () => {
    setSummary((s) => ({ ...s, loading: true, error: null }));
    setPriorities((s) => ({ ...s, loading: true, error: null }));
    setCategories((s) => ({ ...s, loading: true, error: null }));
    setComplaintsData((s) => ({ ...s, loading: true, error: null }));
    setWards((s) => ({ ...s, loading: true, error: null }));
    setMapData((s) => ({ ...s, loading: true, error: null }));
    setSemanticClusters((s) => ({ ...s, loading: true, error: null }));
    setGeoClusters((s) => ({ ...s, loading: true, error: null }));

    await Promise.allSettled([
      getDashboardSummary()
        .then((data) => setSummary({ data, loading: false, error: null }))
        .catch((e) => setSummary({ data: null, loading: false, error: e.message })),
      getDashboardPriorities()
        .then((data) => setPriorities({ data, loading: false, error: null }))
        .catch((e) => setPriorities({ data: null, loading: false, error: e.message })),
      getDashboardCategories()
        .then((data) => setCategories({ data, loading: false, error: null }))
        .catch((e) => setCategories({ data: null, loading: false, error: e.message })),
      getComplaints(25)
        .then((data) => setComplaintsData({ data, loading: false, error: null }))
        .catch((e) => setComplaintsData({ data: null, loading: false, error: e.message })),
      getWards()
        .then((data) => setWards({ data, loading: false, error: null }))
        .catch((e) => setWards({ data: null, loading: false, error: e.message })),
      getMapData()
        .then((data) => setMapData({ data, loading: false, error: null }))
        .catch((e) => setMapData({ data: null, loading: false, error: e.message })),
      getSemanticClusters()
        .then((data) => setSemanticClusters({ data, loading: false, error: null }))
        .catch((e) => setSemanticClusters({ data: null, loading: false, error: e.message })),
      getGeoClusters()
        .then((data) => setGeoClusters({ data, loading: false, error: null }))
        .catch((e) => setGeoClusters({ data: null, loading: false, error: e.message })),
    ]);
  }, []);

  const fetchAdminComplaints = useCallback(async () => {
    let url = `${BASE_URL}/api/admin/complaints?limit=100`;
    if (statusFilter) url += `&status_filter=${statusFilter}`;
    try {
      const r = await fetch(url, { headers });
      if (r.ok) {
        const d = await r.json();
        setAdminComplaints(d.complaints);
      }
    } catch (e) {
      console.error('Failed to fetch admin complaints:', e);
    }
  }, [statusFilter]);

  const fetchAdminUsers = useCallback(async () => {
    try {
      const r = await fetch(`${BASE_URL}/api/admin/users?limit=200`, { headers });
      if (r.ok) {
        const d = await r.json();
        setAdminUsers(d.users);
      }
    } catch (e) {
      console.error('Failed to fetch admin users:', e);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchAnalytics();
      fetchAdminComplaints();
      fetchAdminUsers();
    }
  }, [isAuthenticated, fetchAnalytics, fetchAdminComplaints, fetchAdminUsers]);

  const handleAdminLogout = () => {
    playClick();
    localStorage.removeItem('jansetu_admin_auth');
    showToast('Logged out of JanSetu Admin Portal', 'info');
    window.location.href = '/';
  };

  const handleRefresh = async () => {
    playClick();
    setRefreshing(true);
    await Promise.all([fetchAnalytics(), fetchAdminComplaints(), fetchAdminUsers()]);
    setRefreshing(false);
    showToast('Admin Dashboard refreshed.', 'success');
  };

  const handleReset = async () => {
    playClick();
    setResetting(true);
    try {
      await resetDemo();
      showToast('Demo data reset.', 'success');
      await handleRefresh();
    } catch {
      showToast('Reset failed. Try again.', 'error');
    } finally {
      setResetting(false);
    }
  };

  const handleStatusUpdate = async (trackingId: string, newStatus: string) => {
    setUpdatingId(trackingId);
    try {
      const r = await fetch(`${BASE_URL}/api/admin/complaints/${trackingId}/status`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ status: newStatus }),
      });
      if (r.ok) {
        setAdminComplaints((prev) =>
          prev.map((c) => (c.tracking_id === trackingId ? { ...c, status: newStatus } : c))
        );
        showToast(`Updated ${trackingId} status to ${newStatus}`, 'success');
        await fetchAnalytics();
      }
    } catch {
      showToast('Failed to update status', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredAdminComplaints = adminComplaints.filter(
    (c) =>
      c.tracking_id.toLowerCase().includes(search.toLowerCase()) ||
      c.category.toLowerCase().includes(search.toLowerCase()) ||
      c.ward_name.toLowerCase().includes(search.toLowerCase()) ||
      c.user_email.toLowerCase().includes(search.toLowerCase())
  );

  const filteredAdminUsers = adminUsers.filter(
    (u) =>
      u.full_name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.city_ward.toLowerCase().includes(search.toLowerCase())
  );

  if (!isAuthenticated) return null;

  const s = summary.data;

  const kpiCards = [
    {
      label: 'Total Requests',
      value: summary.loading ? '—' : s?.total_requests ?? 0,
      Icon: FileText,
      bg: 'var(--pastel-sky)',
    },
    {
      label: 'Areas Covered',
      value: summary.loading ? '—' : s?.wards_covered ?? 0,
      Icon: MapPin,
      bg: 'var(--pastel-mint)',
    },
    {
      label: 'High Urgency',
      value: summary.loading ? '—' : s?.high_urgency_count ?? 0,
      Icon: AlertTriangle,
      bg: 'var(--pastel-peach)',
    },
    {
      label: 'Top Category',
      value: summary.loading ? '—' : s?.top_category ?? '—',
      Icon: TrendingUp,
      bg: 'var(--pastel-lavender)',
    },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--aura-paper)', color: 'var(--aura-ink)', paddingBottom: '4rem' }}>
      {/* ── Floating Craft & Cream Officer Navbar ────────────────────────── */}
      <header
        style={{
          position: 'sticky',
          top: 14,
          zIndex: 100,
          maxWidth: 'var(--aura-container, 1240px)',
          margin: '0 auto',
          padding: '0 var(--aura-side-pad, 1rem)',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            pointerEvents: 'auto',
            background: 'var(--aura-paper)',
            backdropFilter: 'blur(18px)',
            borderRadius: 999,
            border: '1px solid var(--aura-line-strong)',
            boxShadow: 'var(--shadow-aura)',
            padding: '0.45rem 0.9rem',
            minHeight: 58,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          {/* Brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <BrandMark />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.3rem',
                  letterSpacing: '-0.02em',
                  color: 'var(--aura-ink)',
                }}
              >
                JanSetu AI
              </span>
              <span
                className="aura-mono"
                style={{
                  fontSize: '0.66rem',
                  padding: '2px 9px',
                  borderRadius: 999,
                  background: 'var(--aura-cream)',
                  border: '1px solid var(--aura-line)',
                  color: 'var(--aura-accent)',
                  fontWeight: 600,
                }}
              >
                ADMIN DESK
              </span>
            </div>
          </div>

          {/* Pill Tab Switcher */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              background: 'var(--aura-cream)',
              padding: 4,
              borderRadius: 999,
              border: '1px solid var(--aura-line)',
              flexWrap: 'wrap',
            }}
          >
            {[
              { id: 'analytics' as const, label: 'Open Analytics', Icon: BarChart3 },
              { id: 'complaints' as const, label: `Complaints (${adminComplaints.length})`, Icon: FileText },
              { id: 'users' as const, label: `Citizens (${adminUsers.length})`, Icon: Users },
            ].map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    playClick();
                    setActiveTab(id);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 14px',
                    borderRadius: 999,
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    fontWeight: 500,
                    fontFamily: 'var(--font-body)',
                    background: active ? 'var(--aura-ink)' : 'transparent',
                    color: active ? 'var(--aura-paper)' : 'var(--aura-muted)',
                    transition: 'all 180ms ease',
                  }}
                >
                  <Icon size={14} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle dark or light theme"
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                border: '1px solid var(--aura-line)',
                background: 'var(--aura-cream)',
                color: 'var(--aura-ink)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 12px',
                borderRadius: 999,
                border: '1px solid var(--aura-line)',
                background: 'var(--aura-cream)',
                color: 'var(--aura-ink)',
                fontSize: '0.78rem',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              <RefreshCw
                size={13}
                color="var(--aura-accent)"
                style={refreshing ? { animation: 'spin 0.8s linear infinite' } : undefined}
              />
              <span>{refreshing ? 'Refreshing…' : 'Refresh'}</span>
            </button>

            <button
              type="button"
              onClick={handleAdminLogout}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 12px',
                borderRadius: 999,
                border: '1px solid var(--aura-accent)',
                background: 'var(--aura-blush)',
                color: 'var(--aura-accent)',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <LogOut size={13} />
              <span>Exit</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── TAB 1: CRAFT & CREAM ANALYTICS DESK ──────────────────────────── */}
      {activeTab === 'analytics' && (
        <PageContainer>
          {/* Editorial Pastel Executive Hero Card */}
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'relative',
              marginTop: '2.25rem',
              background: 'linear-gradient(135deg, var(--pastel-sky) 0%, var(--aura-paper) 54%, var(--pastel-peach) 100%)',
              borderRadius: 28,
              border: '1px solid var(--aura-line-strong)',
              padding: 'clamp(1.5rem, 3.5vw, 2.5rem)',
              boxShadow: 'var(--shadow-aura)',
            }}
          >
            <PaperClip rotate={-6} style={{ position: 'absolute', top: -18, left: 42, zIndex: 5 }} />

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                gap: 20,
              }}
            >
              <div style={{ maxWidth: 660 }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      background: '#22C55E',
                      boxShadow: '0 0 8px rgba(34, 197, 94, 0.6)',
                    }}
                  />
                  <span className="aura-mono" style={{ fontSize: '0.74rem', color: 'var(--aura-accent)', letterSpacing: '0.08em' }}>
                    POLICY INTELLIGENCE · LIVE WARD AGGREGATOR
                  </span>
                </div>
                <h1
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 400,
                    fontSize: 'clamp(2.1rem, 4.2vw, 3.3rem)',
                    lineHeight: 0.98,
                    letterSpacing: '-0.03em',
                    color: 'var(--aura-ink)',
                    margin: 0,
                  }}
                >
                  Civic Investment{' '}
                  <span style={{ fontStyle: 'italic', color: 'var(--aura-accent)' }}>Priorities</span>
                </h1>
                <p style={{ marginTop: 12, marginBottom: 0, fontSize: '0.96rem', color: 'var(--aura-muted)', lineHeight: 1.55, maxWidth: '54ch' }}>
                  Real-time citizen voices clustered by geography and weighted by urgency and infrastructure gaps.
                </p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <a
                  href="https://docs.google.com/spreadsheets/d/1cC8YMVKnjgc5Gq9h4T_dvx4u1PFgfqXvUTMi_gc9Rn0/edit?usp=sharing"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                    padding: '9px 16px',
                    borderRadius: 999,
                    background: 'var(--aura-ink)',
                    color: 'var(--aura-paper)',
                    fontSize: '0.82rem',
                    fontWeight: 500,
                    textDecoration: 'none',
                  }}
                >
                  <FileSpreadsheet size={15} />
                  <span>Live Govt Sheet</span>
                  <ArrowUpRight size={14} />
                </a>

                <button
                  type="button"
                  onClick={handleReset}
                  disabled={resetting}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                    padding: '9px 16px',
                    borderRadius: 999,
                    background: 'var(--aura-paper)',
                    color: 'var(--aura-ink)',
                    border: '1px solid var(--aura-line-strong)',
                    fontSize: '0.82rem',
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  <RotateCcw size={14} style={resetting ? { animation: 'spin 0.8s linear infinite' } : undefined} />
                  <span>{resetting ? 'Resetting…' : 'Reset Demo Data'}</span>
                </button>
              </div>
            </div>

            {/* 4 Pastel Studio KPI Cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))',
                gap: 14,
                marginTop: 26,
              }}
            >
              {kpiCards.map(({ label, value, Icon, bg }) => (
                <div
                  key={label}
                  style={{
                    background: bg,
                    border: '1px solid var(--aura-line)',
                    borderRadius: 20,
                    padding: '1.05rem 1.2rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div>
                    <div className="aura-mono" style={{ fontSize: '0.72rem', color: 'var(--aura-muted)' }}>
                      {label}
                    </div>
                    <div
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 'clamp(1.6rem, 2.5vw, 2.05rem)',
                        lineHeight: 1.08,
                        color: 'var(--aura-ink)',
                        marginTop: 4,
                      }}
                    >
                      {value}
                    </div>
                  </div>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 12,
                      background: 'var(--aura-paper)',
                      border: '1px solid var(--aura-line)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={17} color="var(--aura-accent)" />
                  </div>
                </div>
              ))}
            </div>
          </motion.section>

          {/* Hotspot Map Framed in Craft Card */}
          <div
            style={{
              marginTop: '2rem',
              background: 'var(--aura-sage)',
              borderRadius: 26,
              border: '1px solid var(--aura-line)',
              padding: 'clamp(12px, 2vw, 20px)',
              boxShadow: 'var(--shadow-aura)',
            }}
          >
            <HotspotMap
              data={mapData.data ?? []}
              geoClusters={geoClusters.data?.clusters ?? []}
              loading={mapData.loading}
              error={mapData.error}
              onRetry={fetchAnalytics}
            />
          </div>

          {/* Two-column grid: Priority List & Charts */}
          <div
            className="dash-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: '1.45fr 1fr',
              gap: '1.5rem',
              alignItems: 'start',
              marginTop: '1.75rem',
            }}
          >
            <PriorityList
              rows={priorities.data ?? []}
              loading={priorities.loading}
              error={priorities.error}
              onRetry={fetchAnalytics}
            />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <CategoryChart
                data={categories.data ?? []}
                loading={categories.loading}
                error={categories.error}
                onRetry={fetchAnalytics}
              />
              <LiveFeed
                complaints={complaintsData.data ?? []}
                wards={wards.data ?? []}
                loading={complaintsData.loading}
                error={complaintsData.error}
                onRetry={fetchAnalytics}
              />
            </div>
          </div>

          {/* Semantic AI Auto-Grouped Clusters */}
          <div style={{ marginTop: '1.75rem' }}>
            <SemanticClusterCard
              clusters={semanticClusters.data?.clusters ?? []}
              loading={semanticClusters.loading}
            />
          </div>

          <style>{`
            @media (max-width: 900px) {
              .dash-grid { grid-template-columns: 1fr !important; }
            }
          `}</style>
        </PageContainer>
      )}

      {/* ── TAB 2: COMPLAINTS LEDGER ────────────────────────────────────── */}
      {activeTab === 'complaints' && (
        <PageContainer>
          <div
            style={{
              marginTop: '2.25rem',
              background: 'var(--aura-paper)',
              borderRadius: 26,
              border: '1px solid var(--aura-line-strong)',
              boxShadow: 'var(--shadow-aura)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '1.35rem 1.5rem',
                background: 'var(--aura-cream)',
                borderBottom: '1px solid var(--aura-line)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '1rem',
              }}
            >
              <div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: '1.6rem', color: 'var(--aura-ink)', margin: 0 }}>
                  Citizen Complaints Ledger
                </h2>
                <p style={{ fontSize: '0.84rem', color: 'var(--aura-muted)', margin: '4px 0 0' }}>
                  Click any row to inspect details and update status.
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '7px 14px',
                    borderRadius: 999,
                    border: '1px solid var(--aura-line-strong)',
                    background: 'var(--aura-paper)',
                  }}
                >
                  <Search size={14} color="var(--aura-muted)" />
                  <input
                    type="text"
                    placeholder="Search ID, ward, category…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      outline: 'none',
                      fontSize: '0.84rem',
                      color: 'var(--aura-ink)',
                      width: 210,
                      fontFamily: 'var(--font-body)',
                    }}
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  style={{
                    padding: '7px 14px',
                    borderRadius: 999,
                    border: '1px solid var(--aura-line-strong)',
                    background: 'var(--aura-paper)',
                    fontSize: '0.82rem',
                    fontFamily: 'var(--font-body)',
                    color: 'var(--aura-ink)',
                    cursor: 'pointer',
                  }}
                >
                  <option value="">All Statuses</option>
                  <option value="submitted">Submitted</option>
                  <option value="under_review">Under Review</option>
                  <option value="approved">Approved</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'var(--aura-tile)' }}>
                    {['Tracking ID', 'Ward', 'Category', 'Urgency', 'Status', 'Date', 'Action'].map((h) => (
                      <th
                        key={h}
                        className="aura-mono"
                        style={{
                          padding: '0.85rem 1.1rem',
                          textAlign: 'left',
                          fontSize: '0.7rem',
                          color: 'var(--aura-muted)',
                          textTransform: 'uppercase',
                          letterSpacing: '0.06em',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredAdminComplaints.map((c, i) => (
                    <React.Fragment key={c.tracking_id}>
                      <tr
                        style={{
                          borderTop: '1px solid var(--aura-line)',
                          cursor: 'pointer',
                          background:
                            expandedId === c.tracking_id
                              ? 'var(--aura-cream)'
                              : i % 2 === 0
                                ? 'var(--aura-paper)'
                                : 'var(--aura-tile)',
                        }}
                        onClick={() => setExpandedId(expandedId === c.tracking_id ? null : c.tracking_id)}
                      >
                        <td className="aura-mono" style={{ padding: '0.85rem 1.1rem', fontSize: '0.82rem', fontWeight: 600, color: 'var(--aura-accent)', whiteSpace: 'nowrap' }}>
                          {c.tracking_id}
                        </td>
                        <td style={{ padding: '0.85rem 1.1rem', fontSize: '0.84rem', color: 'var(--aura-ink)', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {c.ward_name}
                        </td>
                        <td style={{ padding: '0.85rem 1.1rem', fontSize: '0.84rem', color: 'var(--aura-ink)', whiteSpace: 'nowrap' }}>
                          {c.category}
                        </td>
                        <td style={{ padding: '0.85rem 1.1rem' }}>
                          <span
                            className="aura-mono"
                            style={{
                              ...urgencyBadgeStyle(c.urgency),
                              display: 'inline-block',
                              padding: '0.2rem 0.6rem',
                              borderRadius: 999,
                              fontSize: '0.74rem',
                              fontWeight: 600,
                            }}
                          >
                            {c.urgency}
                          </span>
                        </td>
                        <td style={{ padding: '0.85rem 1.1rem' }}>
                          <StatusBadge status={c.status} />
                        </td>
                        <td className="aura-mono" style={{ padding: '0.85rem 1.1rem', fontSize: '0.74rem', color: 'var(--aura-muted)', whiteSpace: 'nowrap' }}>
                          {c.created_at}
                        </td>
                        <td style={{ padding: '0.85rem 1.1rem' }}>
                          <select
                            value={c.status}
                            onChange={(e) => {
                              e.stopPropagation();
                              handleStatusUpdate(c.tracking_id, e.target.value);
                            }}
                            onClick={(e) => e.stopPropagation()}
                            disabled={updatingId === c.tracking_id}
                            style={{
                              padding: '0.36rem 0.75rem',
                              borderRadius: 999,
                              fontSize: '0.78rem',
                              border: '1px solid var(--aura-line-strong)',
                              background: 'var(--aura-paper)',
                              cursor: 'pointer',
                              fontWeight: 500,
                              fontFamily: 'var(--font-body)',
                              color: 'var(--aura-ink)',
                              opacity: updatingId === c.tracking_id ? 0.5 : 1,
                            }}
                          >
                            <option value="submitted">Submitted</option>
                            <option value="under_review">Under Review</option>
                            <option value="approved">Approved</option>
                            <option value="resolved">Resolved</option>
                          </select>
                        </td>
                      </tr>

                      {expandedId === c.tracking_id && (
                        <tr style={{ background: 'var(--aura-cream)' }}>
                          <td colSpan={7} style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--aura-line)' }}>
                            <div className="aura-mono" style={{ fontSize: '0.74rem', color: 'var(--aura-muted)', marginBottom: 8 }}>
                              Citizen: {c.user_email} · Channel: {c.channel} · Language: {c.language} · Upvotes: {c.upvote_count}
                            </div>
                            <div
                              style={{
                                fontSize: '0.88rem',
                                color: 'var(--aura-ink)',
                                background: 'var(--aura-paper)',
                                borderRadius: 14,
                                padding: '0.85rem 1rem',
                                border: '1px solid var(--aura-line)',
                                lineHeight: 1.55,
                              }}
                            >
                              {c.raw_text}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}

                  {filteredAdminComplaints.length === 0 && (
                    <tr>
                      <td colSpan={7} style={{ padding: '3rem', textAlign: 'center', color: 'var(--aura-muted)', fontSize: '0.9rem' }}>
                        No complaints match your criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </PageContainer>
      )}

      {/* ── TAB 3: REGISTERED CITIZENS ──────────────────────────────────── */}
      {activeTab === 'users' && (
        <PageContainer>
          <div
            style={{
              marginTop: '2.25rem',
              background: 'var(--aura-paper)',
              borderRadius: 26,
              border: '1px solid var(--aura-line-strong)',
              boxShadow: 'var(--shadow-aura)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '1.35rem 1.5rem',
                background: 'var(--aura-cream)',
                borderBottom: '1px solid var(--aura-line)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '1rem',
              }}
            >
              <div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSize: '1.6rem', color: 'var(--aura-ink)', margin: 0 }}>
                  Registered Citizens Directory
                </h2>
                <p style={{ fontSize: '0.84rem', color: 'var(--aura-muted)', margin: '4px 0 0' }}>
                  Citizens registered on JanSetu AI with verification status.
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '7px 14px',
                  borderRadius: 999,
                  border: '1px solid var(--aura-line-strong)',
                  background: 'var(--aura-paper)',
                }}
              >
                <Search size={14} color="var(--aura-muted)" />
                <input
                  type="text"
                  placeholder="Search citizens…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    outline: 'none',
                    fontSize: '0.84rem',
                    color: 'var(--aura-ink)',
                    width: 220,
                    fontFamily: 'var(--font-body)',
                  }}
                />
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'var(--aura-tile)' }}>
                    {['# ID', 'Citizen Name', 'Email Address', 'City / Ward', 'Verification', 'Joined Date'].map((h) => (
                      <th
                        key={h}
                        className="aura-mono"
                        style={{
                          padding: '0.85rem 1.1rem',
                          textAlign: 'left',
                          fontSize: '0.7rem',
                          color: 'var(--aura-muted)',
                          textTransform: 'uppercase',
                          letterSpacing: '0.06em',
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredAdminUsers.map((u, i) => (
                    <tr
                      key={u.id}
                      style={{
                        borderTop: '1px solid var(--aura-line)',
                        background: i % 2 === 0 ? 'var(--aura-paper)' : 'var(--aura-tile)',
                      }}
                    >
                      <td className="aura-mono" style={{ padding: '0.85rem 1.1rem', fontSize: '0.75rem', color: 'var(--aura-muted)' }}>
                        #{u.id}
                      </td>
                      <td style={{ padding: '0.85rem 1.1rem', fontSize: '0.86rem', fontWeight: 600, color: 'var(--aura-ink)' }}>
                        {u.full_name}
                      </td>
                      <td style={{ padding: '0.85rem 1.1rem', fontSize: '0.84rem', color: 'var(--aura-muted)' }}>
                        {u.email}
                      </td>
                      <td style={{ padding: '0.85rem 1.1rem', fontSize: '0.84rem', color: 'var(--aura-ink)' }}>
                        {u.city_ward}
                      </td>
                      <td style={{ padding: '0.85rem 1.1rem' }}>
                        {u.is_verified ? (
                          <span
                            className="aura-mono"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              fontSize: '0.72rem',
                              fontWeight: 500,
                              color: 'var(--aura-ink)',
                              background: 'var(--aura-sage)',
                              border: '1px solid var(--aura-line)',
                              borderRadius: 999,
                              padding: '0.22rem 0.7rem',
                            }}
                          >
                            <ShieldCheck size={12} color="var(--aura-accent)" /> Verified
                          </span>
                        ) : (
                          <span
                            className="aura-mono"
                            style={{
                              fontSize: '0.72rem',
                              color: 'var(--aura-muted)',
                              background: 'var(--aura-oat)',
                              border: '1px solid var(--aura-line)',
                              borderRadius: 999,
                              padding: '0.22rem 0.7rem',
                            }}
                          >
                            Unverified
                          </span>
                        )}
                      </td>
                      <td className="aura-mono" style={{ padding: '0.85rem 1.1rem', fontSize: '0.74rem', color: 'var(--aura-muted)' }}>
                        {u.created_at}
                      </td>
                    </tr>
                  ))}
                  {filteredAdminUsers.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: 'var(--aura-muted)' }}>
                        No registered citizens found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </PageContainer>
      )}
    </div>
  );
}
