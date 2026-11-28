# AGENTS.md — AI Engineer Laboratory / Laboratorio Ingeniero de IA

## 1. Project Identity, Mission & URL
- **Product Name:**
  - English (`EN`): **AI Engineer Laboratory**
  - Spanish (`ES`): **Laboratorio Ingeniero de IA**
- **Production URL:** `https://aienglab.vercel.app`
- **Scope:** 100% Frontend-only MVP (Next.js App Router on Vercel). Zero backend dependencies, zero external API keys required. All AI simulations run deterministically and instantaneously on the client at 60fps, architected cleanly to scale later into interactive courses and paid workshops.
- **Mission:** Demystify how modern AI works—from raw text tokenization to production-ready agents with guardrails—through a tactile, interactive engineering experience accessible to both curious learners and software engineers.
- **Brand Independence & Author Anchor:** Standalone educational product. Keep the main branding focused on *AI Engineer Laboratory*, with a refined, hardware-style author attribution in the footer linking to **Nicolás Valenzuela** (`https://nival.is-a.dev`) and a subtle CTA for custom AI agent implementations.

---

## 2. Tech Stack & Modern Libraries
- **Framework:** Next.js (App Router, React, TypeScript with `strict: true`)
- **Styling:** Tailwind CSS + `clsx` + `tailwind-merge` (`cn` utility)
- **Motion & Physics:** `framer-motion` (spring physics, `layoutId` shared element transitions, animated SVG paths, `useReducedMotion` support)
- **Icons:** `lucide-react` (or `@phosphor-icons/react`) — sharp, technical, consistent stroke width (`1.75px`).
- **Typography (`next/font/google`):**
  - UI & Display: `Space Grotesk`
  - Technical Labels, Metrics & Code: `JetBrains Mono`

---

## 3. Layered Frontend Architecture (Strict Separation of Concerns)
Follow a modular, layered frontend architecture. **Never mix business/simulation logic, copy/translations, and UI rendering in the same file.**

```text
src/
├── app/                      # Presentation Entry, Routing & SEO Layer
│   ├── layout.tsx            # Fonts, Metadata API, JSON-LD, Providers
│   ├── page.tsx              # Main interactive laboratory composition
│   ├── globals.css           # Tailwind base, tactile tokens & blueprint grid
│   ├── robots.ts             # Dynamic robots.txt for SEO
│   └── sitemap.ts            # Dynamic sitemap.xml pointing to https://aienglab.vercel.app
├── core/                     # Domain & Simulation Engine Layer (Pure TypeScript, zero React imports)
│   ├── tokenizer.ts          # Deterministic subword tokenizer & semantic coordinate mapper
│   ├── probability.ts        # Real softmax + temperature scaling math for next-token bars
│   ├── rag-engine.ts         # Mock vector similarity scoring & chunk retrieval logic
│   ├── agent-machine.ts      # Step-by-step finite state machine for tool-calling loops
│   └── guardrails.ts         # Deterministic prompt-injection & policy validation evaluator
├── content/                  # Data & Localization Layer (Strongly typed)
│   ├── types.ts              # Shared domain & dictionary TypeScript interfaces
│   ├── i18n/
│   │   ├── es.ts             # Spanish copy ("Laboratorio Ingeniero de IA")
│   │   └── en.ts             # English copy ("AI Engineer Laboratory")
│   └── scenarios.ts          # Presets, mock KB documents, agent tasks & stress tests
├── context/                  # Global Client State Layer
│   └── LanguageContext.tsx   # Instant ES/EN switcher (default ES, persisted in localStorage, updates document.documentElement.lang & document.title)
├── hooks/                    # Reusable Behavioral Hooks
│   ├── useStationProgress.ts # Tracks explored stations via IntersectionObserver & localStorage
│   └── useSimulatedStream.ts # Smooth character/step streaming effect for AI outputs
├── lib/                      # Shared Pure Utilities
│   └── cn.ts                 # clsx + tailwind-merge helper
└── components/               # UI & Feature Presentation Layer
    ├── ui/                   # Reusable Tactile Primitives (atoms/molecules)
    │   ├── HardwareCard.tsx
    │   ├── TactileButton.tsx
    │   ├── ToggleSwitch.tsx
    │   ├── TactileSlider.tsx
    │   ├── StatusLed.tsx
    │   └── StationWrapper.tsx
    ├── layout/               # Structural Chrome
    │   ├── Header.tsx        # Sticky hardware control bar (Title, 01–05 nav, ES|EN switch)
    │   ├── Hero.tsx          # Interactive schematic hero + primary CTA
    │   └── Footer.tsx        # Upcoming tracks waitlist + Nicolás Valenzuela author bridge
    └── stations/             # Self-contained Feature Modules (1 per station)
        ├── StationTokens.tsx
        ├── StationTemperature.tsx
        ├── StationRag.tsx
        ├── StationAgent.tsx
        └── StationProduction.tsx
```

---

## 4. Visual Design System: "Tactile Blueprint"
Inspired by **Teenage Engineering**, **Dieter Rams**, and Swiss industrial manuals. **STRICTLY FORBIDDEN:** dark-mode purple/cyan neon AI clichés, generic stock gradients, or cluttered UI.

### Color Palette
- **Canvas Background:** `#ECECE7` (Warm technical stone with subtle `1px` blueprint dot grid)
- **Module Surface:** `#F6F6F2` (Matte archival paper)
- **Elevated / Code Inset:** `#E3E3DC` or `#181816` (High-contrast technical terminal block for JSON/code inspection only)
- **Primary Ink & Borders:** `#141413` (Deep carbon black)
- **Muted Metadata Ink:** `#5C5C57`
- **Primary Signal Accent:** `#FF4D00` (Industrial signal orange — active controls, highlights, primary CTAs)
- **Semantic Accents:** `#0D9488` (Technical teal — valid/pass/online), `#D97706` (Amber — warning/hallucination), `#DC2626` (Signal red — guardrail block)

### Tactile Hardware Rules
- **Borders:** Crisp `1.5px solid #141413` on all modules, buttons, inputs, and badges.
- **Shadows:** Hard architectural offset shadows (`shadow-[3px_3px_0px_#141413]` / `4px_4px_0px_#141413`).
- **Physical Press Feedback:** Buttons and switches physically depress (`hover:-translate-y-0.5`, `active:translate-x-[2px] active:translate-y-[2px] active:shadow-none`).
- **Indexing:** Every section uses monospace hardware indexing (`01 // TOKENIZATION`, `SYS.STATUS: ONLINE`).
- **ZERO EMOJIS RULE:** Never use Unicode emojis anywhere in the UI, text, code comments, or metadata. Use crisp vector icons (`lucide-react`), geometric LED indicators, and strong typography.

---

## 5. Interactive Laboratory Flow (5 Stations)

1. **`01 // TOKENS & EMBEDDINGS` (Text to Numbers):**
   - Live text input + preset chips.
   - Real-time color-coded token pills with numeric token IDs (`src/core/tokenizer.ts`).
   - Interactive 2D SVG semantic map showing how related concepts cluster spatially as vectors.
2. **`02 // PREDICTION & TEMPERATURE` (How Models Think):**
   - Physical horizontal slider for Temperature (`0.0` Deterministic → `1.5` Creative/Chaotic) + "Sample Next Token" button.
   - Real softmax probability recalculation (`src/core/probability.ts`) animating horizontal probability bars in real time.
3. **`03 // CONTEXT & RAG` (Giving AI Real Memory):**
   - Tactile toggle switch: `KNOWLEDGE BASE: OFF / ON`.
   - **OFF:** Model hallucinates/guesses a business policy (amber warning badge).
   - **ON:** Animated retrieval pipeline highlights the top-matching document chunk with cosine similarity score (`src/core/rag-engine.ts`) and injects it into the prompt for a grounded, cited answer.
4. **`04 // AGENT LOOP & TOOLS` (From Chatbot to Agent):**
   - Selectable real-world task triggers (e.g., *"Check calendar & book meeting"*, *"Verify order status"*).
   - Animated step-by-step node pipeline (`GOAL` → `REASON` → `CALL TOOL` → `OBSERVE JSON` → `FINAL RESPONSE`) powered by `src/core/agent-machine.ts`, with a live structured JSON payload inspector.
5. **`05 // PRODUCTION & GUARDRAILS` (Facing Real Users):**
   - Stress-test selector (*"Standard User"*, *"Prompt Injection"*, *"Out-of-Scope Query"*).
   - Split-view telemetry: Left = clean end-user chat; Right = live engineering panel (latency `ms`, guardrail policy check, schema validation, pass/block status via `src/core/guardrails.ts`).
6. **Footer — Future Tracks & Author Bridge:**
   - 3 clean cards for upcoming hands-on tracks (*Production WhatsApp Agents*, *Zero-Hallucination RAG*, *Agentic Systems Architecture*) with client-side waitlist feedback.
   - Refined hardware badge: *"Engineered by Nicolás Valenzuela"* linking to `https://nival.is-a.dev` + subtle CTA to explore custom AI agent development.

---

## 6. SEO, Accessibility (a11y) & Performance Standards
- **Metadata API (`src/app/layout.tsx`):**
  - `metadataBase: new URL("https://aienglab.vercel.app")`
  - Rich title template: `AI Engineer Laboratory | Laboratorio Ingeniero de IA`
  - Compelling bilingual-aware description, keywords (`AI Engineer`, `LLM`, `RAG`, `AI Agents`, `Interactive AI Guide`, `Laboratorio Ingeniero de IA`), canonical URL, Open Graph (`og:title`, `og:description`, `og:url`, `og:type: "website"`), and Twitter Card (`summary_large_image`).
- **Structured Data (JSON-LD):** Inject clean `WebApplication` / `EducationalOccupationalProgram` JSON-LD script in `layout.tsx` referencing `https://aienglab.vercel.app` and author `Nicolás Valenzuela` (`https://nival.is-a.dev`).
- **Crawlability:** Implement `src/app/robots.ts` and `src/app/sitemap.ts`.
- **Semantic HTML & a11y:** Strict heading hierarchy (single `<h1>`, sequential `<h2>`/`<h3>`), `<main>`, `<header>`, `<section aria-labelledby>`, `<footer>`, full keyboard navigation (`focus-visible` outlines in `#FF4D00`), proper `aria-label` on sliders/switches, and `useReducedMotion` fallback.
- **Dynamic Client Sync:** Toggling `ES | EN` updates `document.documentElement.lang` (`es` / `en`) and `document.title` seamlessly.

---

## 7. Code Quality & Verification Standards
- Strict TypeScript: **zero `any` types**, explicit return types on all `src/core/` functions.
- Small, focused, single-responsibility components.
- Mobile-first responsiveness: touch-friendly sliders, collapsible or cleanly stacked split views on viewports `< 768px`.
- Before finishing, run `npm run lint` and `npm run build` and fix every warning or TypeScript error until the production build passes cleanly.