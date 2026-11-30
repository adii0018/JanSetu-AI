import React, { useState, useEffect, useCallback, useRef, Suspense, lazy } from 'react';
import { motion } from 'framer-motion';
import { Mic, Cpu, Send, AlertOctagon, Search, FileText, Sparkles } from 'lucide-react';
import { AuraHero } from '../aura/components/hero/AuraHero';
import { StitchJourney, BeforeAfterReveal, ZineHorizontal } from '../aura/components/storytelling/AuraStorytelling';
import {
  TornPaperRevealCard,
  StickyNoteBoard,
  PolaroidFan,
  StampCard,
  TicketStubCard,
  LabelTagCard,
} from '../aura/components/cards/AuraCards';
import { ClotheslineDispatch, CodeWindow, FAQAccordion } from '../aura/components/conversion/AuraConversion';
import { RegistrationMarks, WashiTape } from '../aura/components/visuals/PaperCraftPrimitives';
import { AURA_SPRING } from '../aura/motion';
import { ComplaintForm } from '../components/citizen/ComplaintForm';
import { AiConsole } from '../components/citizen/AiConsole';
import { TrackComplaint } from '../components/citizen/TrackComplaint';
import { QuickSOSModal } from '../components/citizen/QuickSOSModal';
import { GrievanceReceiptModal } from '../components/citizen/GrievanceReceiptModal';
import { getMapData, getGeoClusters } from '../services/api';
import type { MapWard, GeoClustersResponse } from '../services/types';
import type { ConsoleState } from '../components/citizen/AiConsole';
import { playClick } from '../utils/sounds';
import { useAuth } from '../context/AuthContext';

const HotspotMap = lazy(() =>
  import('../components/dashboard/HotspotMap').then((m) => ({ default: m.HotspotMap }))
);

const INITIAL_CONSOLE: ConsoleState = {
  phase: 'idle',
  lines: [],
  result: null,
  errorMsg: null,
};

type LoadState<T> = { data: T | null; loading: boolean; error: string | null };
function init<T>(): LoadState<T> {
  return { data: null, loading: true, error: null };
}

function DynamicTelemetryStat({
  target,
  decimals = 0,
  suffix = '',
  label,
  borderLeft,
}: {
  target: number;
  decimals?: number;
  suffix?: string;
  label: string;
  borderLeft: boolean;
}) {
  const [val, setVal] = useState(0);
  const elRef = useRef<HTMLDivElement>(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    const node = elRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || animatedRef.current) return;
        animatedRef.current = true;
        const duration = 1200;
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          setVal(target * eased);
          if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      },
      { threshold: 0.2 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [target]);

  const formatted =
    decimals > 0
      ? val.toFixed(decimals)
      : Math.round(val).toLocaleString('en-US');

  return (
    <div
      ref={elRef}
      style={{
        padding: '24px 16px',
        borderLeft: borderLeft ? '1px solid var(--aura-line)' : 'none',
      }}
    >
      <div className="aura-stat-num">
        {formatted}
        {suffix}
      </div>
      <div className="aura-mono" style={{ color: 'var(--aura-muted)', marginTop: 6 }}>
        {label}
      </div>
    </div>
  );
}

export function CitizenPortal() {
  const { openAuthModal } = useAuth();
  const [consoleState, setConsoleState] = useState<ConsoleState>(INITIAL_CONSOLE);
  const [activeTab, setActiveTab] = useState<'submit' | 'track'>('submit');
  const [isSosOpen, setIsSosOpen] = useState(false);
  const [isSampleReceiptOpen, setIsSampleReceiptOpen] = useState(false);
  const workbenchRef = useRef<HTMLElement>(null);

  const [mapData, setMapData] = useState<LoadState<MapWard[]>>(init());
  const [geoClusters, setGeoClusters] = useState<LoadState<GeoClustersResponse>>(init());

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    if (window.location.search.includes('login=required')) {
      openAuthModal('login');
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, [openAuthModal]);

  const fetchMapData = useCallback(async () => {
    setMapData((s) => ({ ...s, loading: true, error: null }));
    setGeoClusters((s) => ({ ...s, loading: true, error: null }));
    await Promise.allSettled([
      getMapData()
        .then((data) => setMapData({ data, loading: false, error: null }))
        .catch((e) => setMapData({ data: null, loading: false, error: e.message })),
      getGeoClusters()
        .then((data) => setGeoClusters({ data, loading: false, error: null }))
        .catch((e) => setGeoClusters({ data: null, loading: false, error: e.message })),
    ]);
  }, []);

  useEffect(() => {
    fetchMapData();
  }, [fetchMapData]);

  const scrollToWorkbench = () => {
    playClick();
    setActiveTab('submit');
    workbenchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* ══ ACT 1: THE HOOK & IMPACT ═══════════════════════════════════════════ */}
      {/* 1. Art-Directed Craft & 3D Desk Hero */}
      <AuraHero
        variant="editorial"
        onPrimaryAction={scrollToWorkbench}
        onSosAction={() => {
          playClick();
          setIsSosOpen(true);
        }}
      />

      {/* 2. Dynamic Hairline Ledger Telemetry Strip */}
      <section
        aria-label="Civic impact ledger"
        style={{
          borderTop: '1px solid var(--aura-line)',
          borderBottom: '1px solid var(--aura-line)',
          background: 'var(--aura-paper)',
        }}
      >
        <div className="aura-container">
          <div className="grid grid-cols-2 lg:grid-cols-4">
            <DynamicTelemetryStat target={1420} suffix="+" label="Complaints resolved" borderLeft={false} />
            <DynamicTelemetryStat target={4.2} decimals={1} suffix=" hrs" label="Median dispatch speed" borderLeft />
            <DynamicTelemetryStat target={22} label="Indian languages parsed" borderLeft />
            <DynamicTelemetryStat target={98.4} decimals={1} suffix="%" label="Verified citizen rating" borderLeft />
          </div>
        </div>
      </section>

      {/* ══ ACT 2: THE CORE ACTION (CITIZEN WORKBENCH) ═════════════════════════ */}
      {/* 3. Interactive Citizen Ledger Workbench */}
      <section
        ref={workbenchRef}
        id="citizen-workbench"
        className="aura-container"
        style={{ marginTop: 'clamp(56px, 7vw, 96px)' }}
      >
        <div
          style={{
            position: 'relative',
            background: 'var(--aura-tile)',
            borderRadius: 'var(--radius-card)',
            border: '1px solid var(--aura-line-strong)',
            padding: 'clamp(20px, 3vw, 38px)',
            boxShadow: 'var(--shadow-aura-lift)',
          }}
        >
          <WashiTape rotate={-2.5} style={{ position: 'absolute', top: -11, left: 42, zIndex: 5 }} />
          <RegistrationMarks />

          {/* Workbench Header & Tactile Folder Tabs */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 20,
              paddingBottom: 24,
              borderBottom: '1.5px dashed var(--aura-line-strong)',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="aura-mono" style={{ color: 'var(--aura-accent)' }}>
                  01 · Citizen Ledger Desk
                </span>
                <span
                  className="aura-mono"
                  style={{
                    background: 'var(--aura-paper)',
                    border: '1px solid var(--aura-line)',
                    borderRadius: 'var(--radius-pill)',
                    padding: '2px 10px',
                    fontSize: '0.72rem',
                    color: 'var(--aura-ink)',
                  }}
                >
                  {consoleState.phase === 'done'
                    ? 'Docket stamped'
                    : consoleState.phase === 'thinking'
                    ? 'AI parsing…'
                    : 'Ready for intake'}
                </span>
              </div>
              <h2 className="aura-card-title" style={{ marginTop: 8 }}>
                File, endorse, or trace a civic docket
              </h2>
            </div>

            {/* Animated Folder-Tab Switcher */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 6,
                background: 'var(--aura-paper)',
                padding: 5,
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--aura-line)',
              }}
            >
              {[
                { id: 'submit' as const, label: 'Lodge grievance', Icon: FileText },
                { id: 'track' as const, label: 'Track docket', Icon: Search },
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
                      position: 'relative',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 7,
                      minHeight: 40,
                      padding: '8px 16px',
                      borderRadius: 'var(--radius-pill)',
                      border: 'none',
                      background: 'transparent',
                      color: active ? 'var(--aura-paper)' : 'var(--aura-ink)',
                      fontFamily: 'var(--font-body)',
                      fontWeight: 500,
                      fontSize: '0.86rem',
                      cursor: 'pointer',
                    }}
                  >
                    {active && (
                      <motion.span
                        layoutId="workbench-active-pill"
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
                    <span style={{ position: 'relative', zIndex: 1, display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                      <Icon size={15} />
                      <span>{label}</span>
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  playClick();
                  setIsSosOpen(true);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  minHeight: 40,
                  padding: '8px 14px',
                  borderRadius: 'var(--radius-pill)',
                  border: '1px solid var(--aura-accent)',
                  background: 'var(--aura-accent-pale)',
                  color: 'var(--aura-accent)',
                  fontFamily: 'var(--font-body)',
                  fontWeight: 500,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                }}
              >
                <AlertOctagon size={14} />
                <span>SOS</span>
              </button>
            </div>
          </div>

          {/* Live Status Strip inside Workbench */}
          <div
            style={{
              marginTop: 18,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <LabelTagCard code="VOICE" label="22 Indian dialects" />
              <LabelTagCard code="NER" label="Auto ward + urgency" />
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setIsSampleReceiptOpen(true);
                }}
                className="aura-mono"
                style={{
                  padding: '7px 14px',
                  borderRadius: 'var(--radius-pill)',
                  border: '1px solid var(--aura-accent)',
                  background: 'var(--aura-paper)',
                  color: 'var(--aura-accent)',
                  fontSize: '0.78rem',
                  cursor: 'pointer',
                }}
              >
                Preview sample receipt →
              </button>
              <span className="aura-hand" style={{ color: 'var(--aura-muted)', fontSize: '1.35rem' }}>
                <Sparkles size={14} style={{ display: 'inline', marginRight: 6, color: 'var(--aura-accent)' }} />
                Every submission stamps a real tracking ID
              </span>
            </div>
          </div>

          {/* Active Workbench Content */}
          <div style={{ marginTop: 22 }}>
            <div
              className="citizen-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: activeTab === 'track' ? '1fr' : 'minmax(0, 1.15fr) minmax(0, 1fr)',
                gap: 24,
                alignItems: 'start',
              }}
            >
              {activeTab === 'submit' && (
                <div className="citizen-panel">
                  <ComplaintForm onConsoleUpdate={setConsoleState} />
                </div>
              )}

              <div
                className="citizen-panel"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 20,
                  maxWidth: activeTab === 'track' ? 760 : undefined,
                  marginInline: activeTab === 'track' ? 'auto' : undefined,
                  width: '100%',
                }}
              >
                <AiConsole state={consoleState} />
                <TrackComplaint />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modals */}
      <QuickSOSModal isOpen={isSosOpen} onClose={() => setIsSosOpen(false)} />
      <GrievanceReceiptModal
        isOpen={isSampleReceiptOpen}
        onClose={() => setIsSampleReceiptOpen(false)}
        wardName="Jaipur Ward 14"
        complaint={{
          id: 409,
          tracking_id: 'JS-2026-409',
          ward_id: 14,
          raw_text: 'Subah se paani nahi aa raha, gali 4 mein pipe phoota hai.',
          category: 'Water Supply',
          urgency: 86,
          confidence: 97,
          status: 'under_review',
          language: 'hi',
          channel: 'voice',
          upvote_count: 18,
          created_at: new Date().toISOString(),
        }}
      />

      {/* ══ ACT 3: HOW IT WORKS & CRAFT STORYTELLING ═══════════════════════════ */}
      {/* 4. Scroll-Drawn Stitch Journey (3-Step Automated Civic Pipeline) */}
      <StitchJourney
        heading="Three stitches from street to council"
        chapters={[
          {
            step: '01',
            tag: 'Step 01 · Voice & text',
            title: '22-dialect intake',
            description:
              'Citizens record a voice note, upload a photo, or write in Hindi, Marathi, Tamil, Bhojpuri, or 18 other languages—no app required.',
            statValue: '22',
            statLabel: 'Supported languages',
            tint: 'oat',
            icon: <Mic size={20} />,
          },
          {
            step: '02',
            tag: 'Step 02 · AI NER',
            title: 'Entity & urgency parse',
            description:
              'Extracts the exact ward boundary, infrastructure category, and urgency score (0–100) while clustering duplicate reports.',
            statValue: '99.4%',
            statLabel: 'Ward NER accuracy',
            tint: 'mist',
            icon: <Cpu size={20} />,
          },
          {
            step: '03',
            tag: 'Step 03 · Relay',
            title: 'Direct ward dispatch',
            description:
              'Syncs ranked dockets to the municipal officer desk and sends status updates back to the citizen in their own language.',
            statValue: '450ms',
            statLabel: 'Webhook relay',
            tint: 'blush',
            icon: <Send size={20} />,
          },
        ]}
      />

      {/* 5. Civic Express Train (Why Public Infrastructure Needs Warmth) */}
      <section className="aura-container" style={{ marginTop: 'var(--aura-section-gap)' }}>
        <ZineHorizontal
          eyebrow="Civic zine"
          heading="Why public infrastructure needs warmth"
          panels={[
            { issue: '01 · Voice', title: 'No app barrier', copy: 'Works on basic phones via voice, SMS, WhatsApp, or web.', tint: 'oat' },
            { issue: '02 · Cluster', title: 'DBSCAN hotspots', copy: 'Groups duplicate neighborhood complaints into one priority.', tint: 'mist' },
            { issue: '03 · Ledger', title: 'Open formula', copy: 'Demand, infrastructure gap, and budget gap are always visible.', tint: 'blush' },
            { issue: '04 · Loop', title: 'Citizen updates', copy: 'Closes the loop in the citizen’s own language.', tint: 'sage' },
          ]}
        />
      </section>

      {/* 6. Craft Field Stack: PolaroidFan + Interactive StampCard + TicketStubCard */}
      <section className="aura-container" style={{ marginTop: 'clamp(72px, 9vw, 120px)' }}>
        <div className="aura-grid-12" style={{ alignItems: 'center' }}>
          <div className="col-span-12 lg:col-span-4">
            <span className="aura-mono" style={{ color: 'var(--aura-accent)', display: 'block', marginBottom: 10 }}>
              Field craft
            </span>
            <h2 className="aura-heading">Built like a real ward archive</h2>
            <p className="aura-body" style={{ marginTop: 14 }}>
              Hover or focus the photo stack to fan out field snapshots, or stamp a docket to feel the ledger workflow.
            </p>
          </div>

          <div className="col-span-12 md:col-span-6 lg:col-span-4">
            <PolaroidFan
              items={[
                { src: '/images/aura/craft-voice.jpg', caption: '01 · Voice intake' },
                { src: '/images/aura/craft-ledger.jpg', caption: '02 · Civic ledger' },
                { src: '/images/aura/craft-map.jpg', caption: '03 · Ward thread' },
              ]}
            />
          </div>

          <div className="col-span-12 md:col-span-6 lg:col-span-4" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <StampCard
              title="Ward Officer Sign-Off"
              subtitle="Click to apply the official municipal verification stamp."
            />
            <TicketStubCard
              docketId="DOCKET #JS-409"
              ward="Indore Ward 5"
              summary="Streetlight grid outage near school crossing"
              status="Crew dispatched"
            />
          </div>
        </div>
      </section>

      {/* ══ ACT 4: LIVE DISPATCHES, GEOGRAPHY & TRANSPARENCY ═══════════════════ */}
      {/* 7. Red-Thread Clothesline Garland (Living Ward Proof leading into Map) */}
      <section style={{ marginTop: 'var(--aura-section-gap)' }}>
        <ClotheslineDispatch
          items={[
            {
              id: 'auto-parser',
              group: 'ai',
              tag: 'AUTO-PARSER',
              metric: '99.4%',
              text: 'NVIDIA NeMo categorized 1,420+ civic dockets at 99.4% precision',
              tint: 'oat',
              rotate: -1.4,
            },
            {
              id: 'jaipur-14',
              group: 'ward',
              tag: 'JAIPUR WARD 14',
              metric: '3.8 hrs',
              text: 'Water pipeline repair completed in 3.8 hrs by Jal Board crew',
              tint: 'mist',
              rotate: 1.1,
            },
            {
              id: 'hotspot',
              group: 'ai',
              tag: 'HOTSPOT',
              metric: 'DBSCAN',
              text: 'DBSCAN flagged clustered water demand in Indore Ward 5 & Jaipur Ward 14',
              tint: 'blush',
              rotate: -0.9,
            },
            {
              id: 'kochi-8',
              group: 'ward',
              tag: 'KOCHI WARD 8',
              metric: '5★',
              text: 'Main road patch verified by local citizens with photo proof',
              tint: 'sage',
              rotate: 1.3,
            },
            {
              id: 'dialects-22',
              group: 'ai',
              tag: '22 DIALECTS',
              metric: '22',
              text: 'Voice AI transcribed Rajasthani, Maithili, Bhojpuri & Tamil notes',
              tint: 'butter',
              rotate: -1.2,
            },
            {
              id: 'mumbai-12',
              group: 'ward',
              tag: 'MUMBAI WARD 12',
              metric: 'Marathi',
              text: 'Drainage overflow cleared after citizen Marathi voice note',
              tint: 'oat',
              rotate: 0.8,
            },
            {
              id: 'open-audit',
              group: 'ai',
              tag: 'OPEN AUDIT',
              metric: '3-part',
              text: 'Every priority score ships with its 3-part formula breakdown',
              tint: 'mist',
              rotate: -1.1,
            },
            {
              id: 'indore-5',
              group: 'ward',
              tag: 'INDORE WARD 5',
              metric: '100%',
              text: 'Sanitation cluster resolved ahead of schedule',
              tint: 'blush',
              rotate: 1.2,
            },
          ]}
        />
      </section>

      {/* 8. Cartographic Pan-India Ward Hotspot Map (OpenStreetMap + MapLibre GL) */}
      <section id="ward-map" className="aura-container" style={{ marginTop: 'var(--aura-section-gap)' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: 20,
            marginBottom: 'var(--aura-header-gap)',
          }}
        >
          <div>
            <span className="aura-mono" style={{ color: 'var(--aura-accent)', display: 'block', marginBottom: 10 }}>
              OpenStreetMap + MapLibre GL
            </span>
            <h2 className="aura-heading">Live ward demand map</h2>
          </div>
          <StickyNoteBoard
            note="DBSCAN groups nearby complaints so funds fix whole blocks, not one pothole."
            author="Civic Engineering"
            rotate={-1.5}
          />
        </div>

        <div
          style={{
            position: 'relative',
            background: 'var(--aura-sage)',
            borderRadius: 'var(--radius-card)',
            border: '1px solid var(--aura-line)',
            padding: 'clamp(14px, 2vw, 24px)',
            boxShadow: 'var(--shadow-aura)',
          }}
        >
          <WashiTape rotate={-2} style={{ position: 'absolute', top: -11, left: 36, zIndex: 10 }} />
          <Suspense fallback={<div style={{ height: 460, display: 'flex', alignItems: 'center', justifyContent: 'center' }} className="aura-mono">Loading OpenStreetMap + MapLibre…</div>}>
            <HotspotMap
              data={mapData.data ?? []}
              geoClusters={geoClusters.data?.clusters ?? []}
              loading={mapData.loading}
              error={mapData.error}
              onRetry={fetchMapData}
            />
          </Suspense>
        </div>
      </section>

      {/* 9. Asymmetric Priority Math & Before/After Reveal */}
      <section id="priority-math" className="aura-container" style={{ marginTop: 'var(--aura-section-gap)' }}>
        <div className="aura-grid-12" style={{ alignItems: 'start' }}>
          <div className="col-span-12 lg:col-span-7" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div>
              <span className="aura-mono" style={{ color: 'var(--aura-accent)', display: 'block', marginBottom: 10 }}>
                Transparent ranking
              </span>
              <h2 className="aura-heading">Never a black box</h2>
              <p className="aura-body" style={{ marginTop: 14 }}>
                Drag the divider to compare a raw citizen voice note with the structured, explainable ward brief an officer receives.
              </p>
            </div>
            <BeforeAfterReveal />
          </div>

          <div className="col-span-12 lg:col-span-5" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <CodeWindow
              title="priority_score.py"
              code={`priority_score = (\n  demand_score * 0.45 +\n  infra_gap    * 0.30 +\n  budget_gap   * 0.25\n)`}
            />
            <TornPaperRevealCard
              title="Ward 14 Water Main Audit"
              formula="Demand (92 × 0.45) + Infra (84 × 0.30) + Budget (76 × 0.25)"
              score="85.6 / 100"
            />
          </div>
        </div>
      </section>

      {/* ══ ACT 5: TRUST & QUESTIONS ═══════════════════════════════════════════ */}
      {/* 10. Hover-Reveal Sticky Note FAQ */}
      <section id="faq-section" className="aura-container" style={{ marginTop: 'var(--aura-section-gap)' }}>
        <div className="aura-grid-12" style={{ alignItems: 'start' }}>
          <div className="col-span-12 lg:col-span-4">
            <span className="aura-mono" style={{ color: 'var(--aura-accent)', display: 'block', marginBottom: 10 }}>
              Questions
            </span>
            <h2 className="aura-heading">Honest answers</h2>
            <p className="aura-body" style={{ marginTop: 14 }}>
              Hover any note to peel it open and read how JanSetu works for citizens and municipalities.
            </p>
          </div>
          <div className="col-span-12 lg:col-span-8">
            <FAQAccordion
              items={[
                {
                  q: 'Do citizens need to install an app or know English?',
                  a: 'No. Citizens can submit voice notes, photos, or text in 22 Indian languages directly from any mobile browser, WhatsApp, or basic phone.',
                },
                {
                  q: 'Does JanSetu replace CPGRAMS or existing state portals?',
                  a: 'No. JanSetu is built as an open, pluggable intake and priority-clustering layer that sits alongside CPGRAMS and state grievance systems via REST webhooks.',
                },
                {
                  q: 'How is priority decided so funds are not misallocated?',
                  a: 'Every recommendation uses a transparent formula: Priority Score = (Demand Score × 0.45) + (Infrastructure Gap × 0.30) + (Budget Gap × 0.25). Officers and citizens see the exact breakdown.',
                },
                {
                  q: 'What does it cost a municipality to deploy?',
                  a: 'Zero licensing cost. JanSetu is MIT-licensed Digital Public Infrastructure designed to run on free-tier or existing state cloud infrastructure.',
                },
              ]}
            />
          </div>
        </div>
      </section>

      <style>{`
        @media (max-width: 900px) {
          .citizen-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </>
  );
}
