# ODD Feature Document: AI Engineer Laboratory MVP

- **Feature Identity:** `ai-engineer-lab-mvp`
- **Target URL:** `https://aienglab.vercel.app`
- **TDD Mode:** Off (no existing test framework; functional verification via `npx tsc --noEmit`, `npm run lint`, `npm run build`, and runtime UI/DOM inspection)
- **Engram Mirror:** `odd/ai-engineer-lab-mvp/tasks` (pending — Engram MCP tools unavailable in this session)
- **RDD Status:** `immutable_review_transport_unsupported` on runtime `antigravity` -> following RDD-off verification path (writer self-verification + parent spot check + independent verification pass)

## Objective & Scope
Build the complete 100% frontend-only MVP of **AI Engineer Laboratory / Laboratorio Ingeniero de IA** in Next.js App Router + TypeScript (`strict: true`) + Tailwind CSS + Framer Motion + Lucide React, adhering strictly to `AGENTS.md` layered architecture, Tactile Blueprint visual design system (`#ECECE7`, `#F6F6F2`, `#141413`, `#FF4D00`), zero Unicode emojis, instant ES/EN bilingual switching (`ES` default), production SEO, accessibility, and responsive layout.

## Constraints
- Pure TypeScript simulation layer in `src/core/` with zero React/DOM imports, zero `any`, explicit return types.
- Copy and scenarios separated cleanly in `src/content/` (`types.ts`, `i18n/es.ts`, `i18n/en.ts`, `scenarios.ts`).
- Reusable tactile UI primitives in `src/components/ui/`.
- Zero Unicode emojis across all code, UI, comments, and metadata.
- Production verification gates: `npm run lint`, `npx tsc --noEmit`, `npm run build`.

## Tasks

- [x] **T1 — Project Setup, Dependencies, Fonts, Tailwind Tokens & Base SEO**
  - **Route:** Delegated (`mvp-writer` — 2+ non-trivial files trigger)
  - **Scope:** `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `.gitignore`, `src/lib/cn.ts`, `src/app/globals.css`, `src/app/layout.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/opengraph-image.tsx`, `src/app/page.tsx` (placeholder shell).
  - **Checks:** `npm install`, `npx tsc --noEmit`, `npm run lint`, `npm run build`
  - **Evidence:** All checks exited 0 (Next.js 16.4.6 Turbopack built `/`, `/_not-found`, `/opengraph-image`, `/robots.txt`, `/sitemap.xml`; eslint and tsc clean).

- [x] **T2 — Pure Domain Simulation Layer, Content/i18n & LanguageContext**
  - **Route:** Delegated (`mvp-writer` — 2+ non-trivial files trigger)
  - **Scope:** `src/core/tokenizer.ts`, `src/core/probability.ts`, `src/core/rag-engine.ts`, `src/core/agent-machine.ts`, `src/core/guardrails.ts`, `src/content/types.ts`, `src/content/i18n/es.ts`, `src/content/i18n/en.ts`, `src/content/scenarios.ts`, `src/context/LanguageContext.tsx`, wire `LanguageProvider` in `src/app/layout.tsx`.
  - **Checks:** `npx tsc --noEmit`, zero React import grep in `src/core/`, `npm run lint`, `npm run build`, emoji audit
  - **Evidence:** All checks exited 0 (`tsc --noEmit`, `eslint .`, `next build` 6/6 static pages; zero React/DOM/any in `src/core/`; `ZERO_EMOJIS_OK`).

- [x] **T3 — Tactile Blueprint UI Primitives & Behavioral Hooks**
  - **Route:** Delegated (`mvp-writer` — 2+ non-trivial files trigger)
  - **Scope:** `src/hooks/useStationProgress.ts`, `src/hooks/useSimulatedStream.ts`, `src/components/ui/HardwareCard.tsx`, `src/components/ui/TactileButton.tsx`, `src/components/ui/ToggleSwitch.tsx`, `src/components/ui/TactileSlider.tsx`, `src/components/ui/StatusLed.tsx`, `src/components/ui/StationWrapper.tsx`.
  - **Checks:** `npx tsc --noEmit`, `npm run lint`, `npm run build`, emoji audit
  - **Evidence:** All checks exited 0 (`tsc --noEmit`, `eslint .`, `next build` 6/6 static pages; `ZERO_EMOJIS_FOUND`).

- [x] **T4 — Structural Chrome, Interactive Hero, 5 Laboratory Stations & Footer**
  - **Route:** Delegated (`mvp-writer` — 2+ non-trivial files trigger)
  - **Scope:** `src/components/layout/Header.tsx`, `src/components/layout/Hero.tsx`, `src/components/layout/Footer.tsx`, `src/components/stations/StationTokens.tsx`, `src/components/stations/StationTemperature.tsx`, `src/components/stations/StationRag.tsx`, `src/components/stations/StationAgent.tsx`, `src/components/stations/StationProduction.tsx`, `src/components/LaboratoryApp.tsx`, `src/app/page.tsx`.
  - **Checks:** `npx tsc --noEmit`, `npm run lint`, `npm run build`, emoji audit
  - **Evidence:** All checks exited 0 (`tsc --noEmit`, `eslint .`, `next build` statically prerendered `/`, `/_not-found`, `/opengraph-image`, `/robots.txt`, `/sitemap.xml`; `EMOJI_HITS: 0`).

- [x] **T5 — Responsive, Craft, Zero-Emoji, SEO & Final Production Verification**
  - **Route:** Delegated polish (`mvp-writer`) + parent static/HTTP verification (`browser` subagent blocked by missing Chrome `DevToolsActivePort`)
  - **Scope:** WCAG AA contrast hardening (`bg-teal text-ink`, `bg-red text-white`), CSS grid `min-w-0` mobile overflow hardening across `Hero` and all 5 stations, Impeccable detector, emoji scan, live HTTP route/SSR inspection, `npx tsc --noEmit`, `npm run lint`, `npm run build`.
  - **Checks:** `npm run lint`, `npx tsc --noEmit`, `npm run build`, emoji audit, Impeccable detector, HTTP SSR check (`localhost:3099`), live UI verification
  - **Evidence:** `tsc --noEmit`, `eslint .`, `next build` (6/6 static pages), `detect.mjs` (`[]`), emoji scan (`0` hits in `src/` and HTML), and `localhost:3099` HTTP checks (`/`, `/robots.txt`, `/sitemap.xml`, `/opengraph-image` -> HTTP 200; `lang="es"`, 1 `<h1>`, 6 `<h2>`, `<header>`/`<main>`/`<footer>`, JSON-LD, canonical, OG/Twitter meta) all passed. Live Chrome DevTools rendering inspection could not run because `DevToolsActivePort` was absent on host.
