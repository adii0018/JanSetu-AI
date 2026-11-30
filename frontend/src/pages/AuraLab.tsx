import React, { useState } from 'react';
import { Mic, Cpu, Send } from 'lucide-react';
import { AuraHero, type HeroVariant } from '../aura/components/hero/AuraHero';
import {
  CreamyClassCard,
  StickyNoteBoard,
  PolaroidFan,
  TicketStubCard,
  SwatchPaletteCard,
  StampCard,
  TornPaperRevealCard,
  LabelTagCard,
  ExpandableCraftCard,
} from '../aura/components/cards/AuraCards';
import {
  StitchJourney,
  BeforeAfterReveal,
  ZineHorizontal,
} from '../aura/components/storytelling/AuraStorytelling';
import {
  MagneticButton,
  MorphingButton,
  StampPress,
  CopyInteraction,
} from '../aura/components/interactions/Buttons';
import {
  InfiniteMarquee,
  CodeWindow,
  FAQAccordion,
} from '../aura/components/conversion/AuraConversion';
import { useAura } from '../aura/AuraContext';

export function AuraLab() {
  const { theme, toggleTheme, reducedMotion, toggleReducedMotion } = useAura();
  const [heroVariant, setHeroVariant] = useState<HeroVariant>('editorial');

  return (
    <div style={{ paddingBottom: 96 }}>
      {/* Lab Header */}
      <div className="aura-container" style={{ paddingTop: 36, paddingBottom: 24, borderBottom: '1px solid var(--aura-line)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <div>
            <span className="aura-mono" style={{ color: 'var(--aura-accent)' }}>/aura-lab · Component Specimen</span>
            <h1 className="aura-heading" style={{ marginTop: 8 }}>AURA 4.0 Craft &amp; Cream</h1>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={toggleTheme}
              className="aura-mono"
              style={{ padding: '8px 14px', borderRadius: 999, border: '1px solid var(--aura-line)', background: 'var(--aura-tile)', cursor: 'pointer' }}
            >
              Theme: {theme}
            </button>
            <button
              type="button"
              onClick={toggleReducedMotion}
              className="aura-mono"
              style={{ padding: '8px 14px', borderRadius: 999, border: '1px solid var(--aura-line)', background: 'var(--aura-tile)', cursor: 'pointer' }}
            >
              Reduced motion: {String(reducedMotion)}
            </button>
          </div>
        </div>
      </div>

      {/* 1. Hero Variants */}
      <section className="aura-container" style={{ marginTop: 48 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          {(['editorial', 'scrapbook', 'craft-table'] as HeroVariant[]).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setHeroVariant(v)}
              className="aura-mono"
              style={{
                padding: '7px 14px',
                borderRadius: 999,
                border: '1px solid var(--aura-line)',
                background: heroVariant === v ? 'var(--aura-ink)' : 'var(--aura-tile)',
                color: heroVariant === v ? 'var(--aura-paper)' : 'var(--aura-ink)',
                cursor: 'pointer',
              }}
            >
              Hero: {v}
            </button>
          ))}
        </div>
        <div style={{ border: '1px solid var(--aura-line)', borderRadius: 'var(--radius-card)', overflow: 'hidden' }}>
          <AuraHero variant={heroVariant} />
        </div>
      </section>

      {/* 2. Color Batch */}
      <section className="aura-container" style={{ marginTop: 72 }}>
        <h2 className="aura-heading" style={{ fontSize: '2rem', marginBottom: 24 }}>Paper batch tokens</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <SwatchPaletteCard name="Oat" hex="#EFE7DB" oklch="L 0.93 C 0.018" />
          <SwatchPaletteCard name="Mist" hex="#E7ECE7" oklch="L 0.93 C 0.012" />
          <SwatchPaletteCard name="Blush" hex="#F4E4DF" oklch="L 0.93 C 0.022" />
          <SwatchPaletteCard name="Sage" hex="#E7E9DF" oklch="L 0.93 C 0.015" />
          <SwatchPaletteCard name="Butter" hex="#F0E6CF" oklch="L 0.92 C 0.030" />
        </div>
      </section>

      {/* 3. Card Family (9 cards) */}
      <section className="aura-container" style={{ marginTop: 72 }}>
        <h2 className="aura-heading" style={{ fontSize: '2rem', marginBottom: 24 }}>Card family</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <CreamyClassCard
            tint="oat"
            icon={<Mic size={20} />}
            tag="01 · Intake"
            title="Voice in 22 dialects"
            description="Accepts regional voice notes without requiring app installation."
            statValue="22"
            statLabel="Indian languages"
          />
          <CreamyClassCard
            tint="mist"
            icon={<Cpu size={20} />}
            tag="02 · Parsing"
            title="Explainable NER"
            description="Extracts ward, infrastructure category, and urgency score."
            statValue="99.4%"
            statLabel="Parse precision"
            asymmetric
          />
          <TicketStubCard
            docketId="DOCKET #JS-409"
            ward="Jaipur Ward 14"
            summary="Water main leak near primary school"
            status="Dispatched"
          />
          <StickyNoteBoard
            note="Every line on the page divides, connects, or signals interaction."
            author="Civic Craft Studio"
          />
          <StampCard
            title="Ward Officer Sign-Off"
            subtitle="Press to apply the official municipal verification stamp."
          />
          <TornPaperRevealCard
            title="Priority Score Breakdown"
            formula="Demand (0.45) + Infra Gap (0.30) + Budget Gap (0.25)"
            score="88 / 100"
          />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <PolaroidFan
              items={[
                { src: '/images/pipeline/step1.jpg', caption: 'Step 01 · Voice' },
                { src: '/images/pipeline/step2.jpg', caption: 'Step 02 · AI NER' },
                { src: '/images/pipeline/step3.jpg', caption: 'Step 03 · Sync' },
              ]}
            />
          </div>
          <ExpandableCraftCard
            title="Expandable Craft Card"
            summary="Shared-layout motion with zero prop conflicts."
            detail="Uses Framer Motion layout transitions for smooth height and content disclosure."
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, justifyContent: 'center' }}>
            <LabelTagCard code="WARD-14" label="Water & Sanitation" />
            <LabelTagCard code="WARD-05" label="Streetlight Grid" />
          </div>
        </div>
      </section>

      {/* 4. Storytelling */}
      <StitchJourney
        chapters={[
          {
            step: '01',
            tag: 'Step 01',
            title: 'Voice or text intake',
            description: 'Dictate in Hindi, Marathi, Tamil, or 19 other languages.',
            statValue: '22',
            statLabel: 'Languages',
            tint: 'oat',
            icon: <Mic size={20} />,
          },
          {
            step: '02',
            tag: 'Step 02',
            title: 'AI entity parsing',
            description: 'Extracts ward, urgency, and infrastructure gap.',
            statValue: '450ms',
            statLabel: 'Parse time',
            tint: 'mist',
            icon: <Cpu size={20} />,
          },
          {
            step: '03',
            tag: 'Step 03',
            title: 'Municipal dispatch',
            description: 'Routes ranked dockets directly to ward officers.',
            statValue: '4.2 hrs',
            statLabel: 'Avg resolution',
            tint: 'blush',
            icon: <Send size={20} />,
          },
        ]}
      />

      <section className="aura-container" style={{ marginTop: 72 }}>
        <h2 className="aura-heading" style={{ fontSize: '2rem', marginBottom: 24 }}>Before &amp; After Reveal</h2>
        <BeforeAfterReveal />
      </section>

      <section className="aura-container" style={{ marginTop: 72 }}>
        <h2 className="aura-heading" style={{ fontSize: '2rem', marginBottom: 24 }}>Zine Horizontal Strip</h2>
        <ZineHorizontal
          panels={[
            { issue: '01 · Voice', title: 'No app barrier', copy: 'Works on basic phones via voice, SMS, or web.', tint: 'oat' },
            { issue: '02 · Cluster', title: 'DBSCAN hotspots', copy: 'Groups duplicate neighborhood complaints into one priority.', tint: 'mist' },
            { issue: '03 · Ledger', title: 'Open formula', copy: 'Demand, infrastructure gap, and budget gap are always visible.', tint: 'blush' },
            { issue: '04 · Loop', title: 'Citizen updates', copy: 'Closes the loop in the citizen’s own language.', tint: 'sage' },
          ]}
        />
      </section>

      {/* 5. Interactions & Conversion */}
      <section className="aura-container" style={{ marginTop: 72 }}>
        <h2 className="aura-heading" style={{ fontSize: '2rem', marginBottom: 24 }}>Buttons &amp; Utilities</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
          <MagneticButton variant="primary">Primary Magnetic</MagneticButton>
          <MagneticButton variant="clay">Clay Magnetic</MagneticButton>
          <MagneticButton variant="butter">Butter Magnetic</MagneticButton>
          <MorphingButton idleLabel="Sync Docket" onAction={() => new Promise((r) => setTimeout(r, 700))} />
          <StampPress />
          <CopyInteraction value="JS-2026-WARD14" label="Copy ID" />
        </div>
      </section>

      <section style={{ marginTop: 72 }}>
        <InfiniteMarquee
          items={[
            { tag: 'JAIPUR WARD 14', text: 'Water pipeline repaired in 3.8 hrs' },
            { tag: 'INDORE WARD 5', text: 'Sanitation cluster resolved' },
            { tag: 'KOCHI WARD 8', text: 'Road patch verified by citizens' },
          ]}
        />
      </section>

      <section className="aura-container" style={{ marginTop: 72 }}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <CodeWindow
            code={`priority_score = (\n  demand_score * 0.45 +\n  infra_gap    * 0.30 +\n  budget_gap   * 0.25\n)`}
          />
          <FAQAccordion
            items={[
              { q: 'Why a 3-factor priority formula?', a: 'So every rupee allocated can be audited by citizens and journalists alike.' },
              { q: 'Does it replace CPGRAMS?', a: 'No. JanSetu is an open intake and clustering layer that plugs into existing state portals.' },
            ]}
          />
        </div>
      </section>
    </div>
  );
}
