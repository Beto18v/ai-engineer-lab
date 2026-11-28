# ODD Feature Document: Interactive Timeline, Clean Hero & 2-Block Footer

- **Feature Identity:** `timeline-hero-footer-redesign`
- **Target URL:** `https://aienglab.vercel.app`
- **TDD Mode:** Off (functional verification via `npx tsc --noEmit`, `npm run lint`, `npm run build`, `detect.mjs`, emoji scan, and live SSR route check)
- **Engram Mirror:** `odd/timeline-hero-footer-redesign/tasks` (pending — Engram MCP tools unavailable in this session)
- **RDD Status:** `immutable_review_transport_unsupported` -> following RDD-off verification path

## Objective & Scope
1. **Clean Single-Column Hero (`Hero.tsx`)**: Remove the redundant right-side 4-step box; center/focus on the core thesis, smart dynamic CTA ("Start Step 01" or "Continue at Step 0X" computed from `localStorage` completion cache), and a lightweight inline conceptual sequence strip bridging straight into the Timeline.
2. **Interactive Vertical Learning Timeline (`CurriculumHub.tsx` + `useStationProgress.ts`)**:
   - Replace card grids with a continuous vertical timeline spine connecting all stages sequentially (`01..06` live free labs + `07..08` Production Pro + `09..11` Cloud & Infra).
   - Manual explicit completion toggle (`toggleCompleted` persisted in `localStorage` under `"aienglab-station-progress"`), removing silent auto-completion on scroll/input so learners consciously mark steps done.
   - Live progress bar (`X / 6 completed · Y%`) and dynamic **"YOU ARE HERE / ESTÁS AQUÍ"** signal marker automatically highlighting the first incomplete live lab (or celebratory all-complete indicator when 6/6 done).
   - Clear stage headers separating Etapa 1 (Cómo piensa un LLM), Etapa 2 (Búsqueda y Sistemas), Etapa 3 (Producción Pro) and Etapa 4 (Nube e Infraestructura).
3. **2-Block Structured Footer (`Footer.tsx`)**:
   - **Block 1 (Top — Newsletter / Receive New Labs):** Clean 2-column value pitch (3 crisp bullets, zero developer jargon or fake subscriber numbers) + email input + confirmation persisted in `localStorage`.
   - **Block 2 (Bottom — Minimalist Author Signature & Quick Links):** Refined 2-column layout with Nicolás Valenzuela attribution (`https://nival.is-a.dev`) + discreet portfolio link (no aggressive B2B sales pitch) paired with clean quick navigation links to the timeline, key labs, and Cloud roadmap.
4. **Lab Completion Control Inside `/labs/[slug]` (`LabWorkspace.tsx`)**:
   - Add an explicit **"Marcar como completado / Completado ✓"** tactile toggle inside `LabWorkspace.tsx` (alongside Previous/Next navigation) that syncs with the Timeline cache.

## Tasks

- [x] **R1 — Update `useStationProgress` (`toggleExplored`/`setExplored`), Dictionary & Types**
  - **Route:** Delegated (`mvp-writer` — 2+ non-trivial files trigger)
  - **Scope:** `src/hooks/useStationProgress.ts`, `src/content/types.ts`, `src/content/i18n/es.ts`, `src/content/i18n/en.ts`.
  - **Checks:** `npx tsc --noEmit`, `npm run lint`, emoji scan
  - **Evidence:** All checks exited 0 (`tsc --noEmit`, `eslint .`, `Emoji hits: 0`).

- [x] **R2 — Clean Hero (No Side Box), Interactive Timeline (`CurriculumHub`) & 2-Block Footer**
  - **Route:** Delegated (`mvp-writer` — 2+ non-trivial files trigger)
  - **Scope:** `src/components/layout/Hero.tsx`, `src/components/home/CurriculumHub.tsx`, `src/components/layout/Footer.tsx`.
  - **Checks:** `npx tsc --noEmit`, `npm run lint`, emoji scan
  - **Evidence:** All checks exited 0 (`tsc --noEmit`, `eslint .`, `EMOJI_HITS=0`).

- [x] **R3 — Explicit Completion Toggle in `LabWorkspace` & Disable Silent Auto-Mark in Stations**
  - **Route:** Delegated (`mvp-writer` — 2+ non-trivial files trigger)
  - **Scope:** `src/components/labs/LabWorkspace.tsx` + anchor/ID audit across `Header.tsx`, `Hero.tsx`, `CurriculumHub.tsx`, `Footer.tsx`.
  - **Checks:** `npx tsc --noEmit`, `npm run lint`, `npm run build`, `detect.mjs`, emoji scan
  - **Evidence:** All checks exited 0 (`tsc --noEmit`, `eslint .`, `next build` 12/12 static/SSG pages, `detect.mjs` `[]`, `count: 0` emojis).

- [x] **R4 — Live SSR Route Verification & Final Check**
  - **Route:** Parent verification
  - **Scope:** Live `next start` HTTP check across `/`, all 6 `/labs/*`, and `/sitemap.xml`.
  - **Checks:** HTTP 200, single `<h1>`, zero emojis, Timeline labels (`Estás aquí`, `Marcar completado`, `Entrar al Lab`), Stage IDs (`#stage-1`, `#stage-2`, `#stage-3`, `#cloud`), `lab-completion-checkpoint`, and Footer portfolio link
  - **Evidence:** All checks passed on `localhost:3102` (`/` 200 with 1 `<h1>`, all 6 `/labs/*` 200 with 1 `<h1>` + `lab-completion-checkpoint` + 0 HTML emojis, `/sitemap.xml` 200 with 7 URLs).
