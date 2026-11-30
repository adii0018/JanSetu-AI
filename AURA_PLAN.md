# AURA 4.0 Implementation Plan — JanSetu AI

## Phase 1: Audit & Foundation
- Audited `frontend/` (React 19, Vite 8, Tailwind CSS v4, Framer Motion 13, React Router 7, Recharts 3, Leaflet 1.9).
- Defined Big Idea ("The Civic Ledger & Red Thread") in `AURA_CONCEPT.md`.
- Install `gsap` and `lenis` for scroll-scrubbed thread drawing, hero mask choreography, and smooth scroll (with `prefers-reduced-motion` and manual toggle support).
- Configure Google Fonts (`Instrument Serif`, `Geist`, `Geist Mono`, `Caveat`) with `font-display: swap` and preconnects in `index.html`.

## Phase 2: Design Tokens & AuraProvider (`src/aura/`)
- `src/aura/tokens.css`: Full CSS custom properties for Paper (`#FDFBF6`), Ink (`#1F2D26`), Muted (`#586056`), Line (`rgba(31,45,38,.13)`), Clay (`#C9482C`), Butter (`#F0C766`), 5 Card Tints (`Oat`, `Mist`, `Blush`, `Sage`, `Butter`), Dark Mode (`data-theme="dark"` & `prefers-color-scheme`), Spacing ladder (`4..160px`), Radius ladder, Warm shadows, and SVG `feTurbulence` grain overlay.
- `src/aura/AuraContext.tsx`: `AuraConfig` provider supporting theme override (`light` | `dark` | `system`), `reducedMotion` manual toggle + system detection, and accent override.
- `src/aura/motion.ts`: Shared easings (`expoOut`, `inOutQuart`), springs (`snappy`, `soft`, `magnetic`), and GSAP ScrollTrigger + Lenis setup hook with full cleanup.

## Phase 3: Navigation, Buttons & Typography
- `BrandMark`: Animated running-stitch bridge SVG.
- `MagneticNavLink`: Clay underline drawing from entry side.
- `AuraNavbar`: Translucent cream pill, hide on scroll down / show on scroll up, mobile full-screen serif menu, theme & motion toggles, preserved Auth + LanguageSelector.
- `MagneticButton`, `MorphingButton`, `StampPress`, `CopyInteraction`, `BackToTop` (progress ring).

## Phase 4: Hero Variants (`src/aura/components/hero/`)
1. `EditorialTypeHero`: Oversized `Instrument Serif` headline with line-mask reveal, hand-drawn clay underline, inline image pill, 1 Caveat margin note, generous whitespace.
2. `ScrapbookHero`: Big serif headline + collage of polaroids, sticky note, and `DraggableSticker`s (pointer + arrow-key accessible).
3. `CraftTableProductHero`: Paper-cut UI panels with washi tape and pointer parallax.

## Phase 5: Card Family (`src/aura/components/cards/`)
- `CreamyClassCard` (reference anatomy: tinted paper, white icon tile, mono tag, title, body, hairline, bottom-aligned stat row, hover stitch border).
- `StickyNoteBoard`, `PolaroidFan`, `TicketStubCard`, `SwatchPaletteCard`, `StampCard` (click/Enter to stamp), `TornPaperRevealCard`, `LabelTagCard`, `ExpandableCraftCard`.

## Phase 6: Storytelling & Visuals (`src/aura/components/storytelling/`, `visuals/`)
- `StitchJourney`: Scroll-drawn 3px dashed clay thread with needle & chapter lighting.
- `ZineHorizontal`: Desktop-only single pinned horizontal story (vertical on mobile).
- `BeforeAfterReveal`: Draggable & keyboard-accessible comparison slider.
- `PaperGrainOverlay`, `HandDrawnUnderline`, `WashiTape`, `RegistrationMarks`, `ScallopedDivider`, `CustomCursor` (fine pointer only, non-blocking).

## Phase 7: Showcase, Conversion & Landing Integration
- `InfiniteMarquee` (tilted `-1deg` washi-tape ribbon), `FAQAccordion`, `CreativeCTA` (dark `#1F2D26` inverted section), `AuraFooter` (outlined giant wordmark + stamp delight).
- Integrate into `CitizenPortal.tsx` while preserving 100% of existing API calls, `ComplaintForm`, `AiConsole`, `TrackComplaint`, `CommunityVoice`, `QuickSOSModal`, `HotspotMap`, `AuthModal`, `JanSetuSahayak`, `/admin`, `/dashboard`, and `/profile`.
- Create `/aura-lab` route rendering every component and variant in isolation.

## Phase 8: Self-Critique, Verification & Build
- Run `tsc -b && vite build`, `oxlint`, verify all routes, check responsive widths, contrast, reduced motion, and document findings in `AURA_REVIEW.md`.
