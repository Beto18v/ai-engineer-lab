# ODD Feature Document: UX Flow Reorganization & Tactile Dark Mode

- **Feature Identity:** `ux-flow-and-dark-mode`
- **Target URL:** `https://aienglab.vercel.app`
- **TDD Mode:** Off (functional verification via `npx tsc --noEmit`, `npm run lint`, `npm run build`, `detect.mjs`, emoji scan, and live SSR route check)
- **Engram Mirror:** `odd/ux-flow-and-dark-mode/tasks` (pending — Engram MCP tools unavailable in this session)
- **RDD Status:** `immutable_review_transport_unsupported` -> following RDD-off verification path

## Objective & Scope
Declutter the interface, clarify the progressive learning flow, remove confusing "EXPLORADO / PENDIENTE" status noise, reorganize Header utility controls, and introduce a full Tactile Blueprint Dark Mode (`Light / Dark`) accessible next to the `ES | EN` toggle in the header:
1. Introduce `ThemeContext.tsx` + CSS custom property palette for Light (`#ECECE7` / `#F6F6F2` / `#141413`) and Dark (`#121211` / `#1B1B19` / `#F2F2EC` / `#3D3D38` frame) with zero FOUC script in `layout.tsx`.
2. Replace hardcoded `#141413` shadows/borders and `text-surface` inside terminals with semantic theme-safe tokens (`border-frame`, `shadow-tactile*`, `bg-terminal text-terminal-ink`, `text-on-accent`).
3. Simplify `Header.tsx` to clean Brand + max 4 clear navigation anchors + Theme toggle + ES/EN toggle side-by-side at top-right (removing `EXPLORADO 0/6`, status subtitle clutter, and cramped 6-pill header row).
4. Reorganize `Hero.tsx` + `CurriculumHub.tsx` into an unmistakable 4-step progressive flow (`01 Anatomía del Transformer` -> `02 Búsqueda y Agentes` -> `03 Producción Pro` -> `04 Nube e Infraestructura`) with simplified, breathable cards (showing `"Visto"` check only when visited, zero `"PENDIENTE"` noise).
5. Eliminate duplicate headings inside `/labs/[slug]` by adding `embedded?: boolean` to `StationWrapper` and simplifying `LabWorkspace.tsx`.
6. Ensure all 6 stations (`StationTokens`, `StationAttention`, `StationTemperature`, `StationRag`, `StationAgent`, `StationProduction`) and UI primitives adapt cleanly in both Light and Dark mode with WCAG AA contrast.

## Tasks

- [x] **D1 — Semantic Theme Tokens, ThemeContext, FOUC-Free Layout & Clean Dictionary Updates**
  - **Route:** Delegated (`mvp-writer` — 2+ non-trivial files trigger)
  - **Scope:** `src/app/globals.css`, `src/context/ThemeContext.tsx`, `src/app/layout.tsx`, `src/content/types.ts`, `src/content/i18n/es.ts`, `src/content/i18n/en.ts`.
  - **Checks:** `npx tsc --noEmit`, `npm run lint`, emoji scan
  - **Evidence:** All checks exited 0 (`tsc --noEmit`, `eslint .`, `emojiFilesCount: 0`).

- [x] **D2 — UI Primitives Dark-Safe Tokens + Reorganized Header, Hero, CurriculumHub & Footer**
  - **Route:** Delegated (`mvp-writer` — 2+ non-trivial files trigger)
  - **Scope:** `src/components/ui/HardwareCard.tsx`, `src/components/ui/TactileButton.tsx`, `src/components/ui/TactileSlider.tsx`, `src/components/ui/ToggleSwitch.tsx`, `src/components/ui/StatusLed.tsx`, `src/components/ui/StationWrapper.tsx`, `src/components/layout/Header.tsx`, `src/components/layout/Hero.tsx`, `src/components/layout/Footer.tsx`, `src/components/home/CurriculumHub.tsx`.
  - **Checks:** `npx tsc --noEmit`, `npm run lint`, emoji scan
  - **Evidence:** All checks exited 0 (`tsc --noEmit`, `eslint .`, `EMOJI_MATCHES: 0`).

- [x] **D3 — LabWorkspace Embedded Flow & Dark-Mode Adaptation Across All 6 Interactive Stations**
  - **Route:** Delegated (`mvp-writer` — 2+ non-trivial files trigger)
  - **Scope:** `src/components/labs/LabWorkspace.tsx`, `src/components/stations/StationTokens.tsx`, `src/components/stations/StationAttention.tsx`, `src/components/stations/StationTemperature.tsx`, `src/components/stations/StationRag.tsx`, `src/components/stations/StationAgent.tsx`, `src/components/stations/StationProduction.tsx`.
  - **Checks:** `npx tsc --noEmit`, `npm run lint`, `npm run build`, `detect.mjs`, emoji & leftover token scan
  - **Evidence:** All checks exited 0 (`tsc --noEmit`, `eslint .`, `next build` 12/12 static pages, `detect.mjs` `[]`, `emojiHits: []`, `compHits: []`).

- [x] **D4 — Final Verification: Static Audit, Zero-Emoji, Theme/Shadow Token Check & Live Route Check**
  - **Route:** Parent verification
  - **Scope:** Live SSR HTTP verification across `/` and all 6 `/labs/[slug]` routes plus `/sitemap.xml`.
  - **Checks:** `next start` HTTP routes, theme init script, `dark:hidden`/`dark:block`, single `<h1>`, JSON-LD, zero emojis
  - **Evidence:** `/` and all 6 `/labs/[slug]` routes returned HTTP 200 with `1` `<h1>`, `LearningResource` JSON-LD, `0` HTML emojis, `aienglab-theme` init script, `dark:hidden`/`dark:block` switch classes, and zero explored/pending card noise (`/labs/agent-tool-loops` only contains FSM node status `PENDIENTE` for unexecuted agent steps). `/sitemap.xml` returned HTTP 200 with 7 URLs.
