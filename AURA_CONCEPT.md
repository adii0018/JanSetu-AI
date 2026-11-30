# AURA 4.0 Concept — JanSetu AI (Craft & Cream Edition)

## Section 0: Project Brief (Inferred from Codebase)
JanSetu AI is an open Digital Public Infrastructure (DPI) and AI civic-governance platform built with React 19, Vite, Tailwind CSS v4, Framer Motion, Recharts, and Leaflet, backed by FastAPI. It accepts citizen grievances via voice, text, or photo in 22 Indian languages, parses urgency and ward location with AI/NER, clusters hotspots on a pan-India map, and routes prioritized tickets to municipal officers while closing the loop with citizens. Our brand personality is **warm, tactile, and calm**, pairing terracotta clay (`#C9482C`) with creamy archival paper (`#FDFBF6`) and deep forest ink (`#1F2D26`) to replace generic SaaS gradients with the honesty of a civic craft studio.

- **Product name**: JanSetu AI
- **One-line promise**: Citizen voices in 22 Indian languages, stitched into ranked, explainable public investment decisions.
- **Audience**: Indian citizens reporting local infrastructure issues (water, roads, power, sanitation) in any dialect, and municipal/state policymakers allocating public funds.
- **Industry**: Civic Tech / Digital Public Infrastructure (GovTech + AI)
- **Brand personality**: Warm, Tactile, Calm
- **Accent color**: `#C9482C` (Terracotta Clay)
- **Real assets**: Existing `ComplaintForm`, `AiConsole`, `TrackComplaint`, `CommunityVoice`, `HotspotMap`, `QuickSOSModal`, `JanSetuSahayak`, `/images/pipeline/step1..4.jpg`, and `/admin` + `/profile` routes.

---

## One Big Idea: "The Civic Ledger & Red Thread"
**"Setu"** means bridge. In Indian civic life, public accountability has always lived in hand-bound ward ledgers, rubber-stamped dockets, and pinned dispatch slips. JanSetu stitches that tactile trust into modern AI:

- **The Running Clay Thread**: A `3px` dashed `#C9482C` thread that draws as you scroll, physically bridging a citizen's voice note on the street to the municipal officer's desk.
- **Tinted Paper Batch**: Five low-chroma archival card tints (`Oat #EFE7DB`, `Mist #E7ECE7`, `Blush #F4E4DF`, `Sage #E7E9DF`, `Butter #F0E6CF`) — never adjacent duplicates, never pure white cards (white is reserved for icon tiles, pills, polaroids, and form inputs).
- **Rubber Stamps & Dispatch Tickets**: Interactive stamp buttons, perforated ticket stubs for grievance tracking, and kraft-paper telemetry strips.
- **Restraint & Rhythm**: Generous cream negative space (30%+ per viewport), `Instrument Serif` reserved strictly for the hero display and closing dark statement, `Geist` for clarity, `Geist Mono` for ward/metric data, and `Caveat` for at most two marginalia notes per viewport.

---

## Palette & Typography Tokens
- **Paper**: `#FDFBF6` | **Dark Mode Paper**: `#151C18`
- **Ink**: `#1F2D26` | **Muted Ink**: `#586056` (4.5:1+ on all 5 card tints)
- **Line**: `rgba(31, 45, 38, 0.13)`
- **Accent (Clay)**: `#C9482C` (≤5% of viewport) | **Dark Mode Accent**: `#F08A6C`
- **Highlight (Butter)**: `#F0C766`
- **Inverted Closing Moment**: `#1F2D26` background with `#F7F2E7` cream text and `#F0C766` butter CTA.
- **Fonts**: `Instrument Serif` (400 + italic), `Geist` (400, 500, 600), `Geist Mono` (400, 500), `Caveat` (500).

---

## Landing Page Section Architecture
1. **AuraNavbar**: Floating cream pill (`rgba(253,251,246,0.88)` + hairline border) that hides on scroll down and returns on scroll up, with `BrandMark` (animated running-stitch bridge SVG), `MagneticNavLink` clay underlines, Language selector, Dark Mode & Motion toggles, and mobile full-screen serif menu.
2. **Hero (`EditorialTypeHero` + `CraftTable` collage)**: Oversized `Instrument Serif` headline (*"Every civic voice, stitched into action"*) with line-by-line mask reveal, a single hand-drawn clay underline, an inline paper-pill visual, one Caveat margin note, and floating interactive civic dispatch tickets / 1-Tap Civic SOS trigger.
3. **Live Ledger Strip**: Clean 4-column telemetry row separated by `1px` hairlines (`Geist` 500 tabular numerals, `Geist Mono` sentence-case labels).
4. **Interactive Citizen Workbench (Preserved Core)**: Mode switcher (`Lodge Grievance`, `Jan Awaz`, `Track Status`, `1-Tap Civic SOS`) housing the live `ComplaintForm`, `AiConsole`, `TrackComplaint`, and `CommunityVoice` inside a warm paper-cut frame.
5. **StitchJourney (3-Step Automated Civic Pipeline)**: Scroll-drawn dashed clay thread + needle connecting Step 01 (22 Dialects Voice AI), Step 02 (NVIDIA NeMo NER Parsing), and Step 03 (ViaSocket & Municipal Dispatch) in `CreamyClassCard`s (Oat, Mist, Blush).
6. **Ward Hotspot Map & Priority Formula**: Live `HotspotMap` framed as a cartographic paper sheet with registration corner marks, paired with an interactive `BeforeAfterReveal` / Priority Score breakdown (`Demand × 0.45 + Infra × 0.30 + Budget × 0.25`).
7. **Washi-Tape Live Dispatch Marquee**: Dual tilted (`-1deg`) washi-tape ribbons with scroll-velocity-reactive speed, paused on hover and reduced motion.
8. **FAQ & Civic Craft Cards**: `FAQAccordion` with hairline rows + `AuraFooter` (the single inverted `#1F2D26` section with `#F0C766` butter CTA, outlined giant `JanSetu` wordmark, and a final small stamp delight).
9. **Hidden `/aura-lab` Route**: Complete component showcase rendering all 3 Hero variants, 8+ Card types, 3 Storytelling modules, Interactive toys, and Token inspector.
