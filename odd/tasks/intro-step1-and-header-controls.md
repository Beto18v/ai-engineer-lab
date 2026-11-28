# ODD Feature Document: Step 01 Introduction, Shifted Labs (01-07) & Header Controls

- **Feature Identity:** `intro-step1-and-header-controls`
- **Target URL:** `https://aienglab.vercel.app`
- **TDD Mode:** Off (functional verification via `npx tsc --noEmit`, `npm run lint`, `npm run build`, `detect.mjs`, emoji scan, and live SSR route check)
- **Engram Mirror:** `odd/intro-step1-and-header-controls/tasks` (pending — Engram MCP tools unavailable in this session)
- **RDD Status:** `immutable_review_transport_unsupported` -> following RDD-off verification path

## Objective & Scope
1. **Header Utility Controls (`Header.tsx`)**:
   - Language selector: single tactile dropdown button displaying crisp vector SVG flag + code (`ES` / `EN`), opening a popover menu with SVG flags (`Español (ES)`, `English (EN)`). Zero Unicode emoji flags.
   - Theme toggle: single square icon-only button (`Sun` / `Moon`) right beside the language button.
2. **Add "Step 01: What AI Actually Is" (`what-is-ai`) & Shift Existing Labs to `02..07`**:
   - Add `"intro"` to `StationId` and `useStationProgress.ts` (`totalStations: 7`).
   - Add `StationIntro.tsx`: an interactive, beginner-friendly 3-step visual walkthrough ("Myth vs Reality" -> "Word-by-word prediction" -> "Full production stack") that lets newcomers test a real prompt in 30 seconds before diving into Tokens.
   - Shift `LIVE_LABS` indices to `01..07` and `ROADMAP_MODULES` indices in `CurriculumHub.tsx` to `08..12`.
   - Update `LabWorkspace.tsx` counter dynamically (`LIVE_LABS.length`) and `Footer.tsx` subtle author positioning line.

## Tasks

- [x] **H1 — `StationId` `"intro"`, `labs-registry` 01–07, Dictionary & `StationIntro.tsx`**
  - **Route:** Delegated (`mvp-writer` — 2+ non-trivial files trigger)
  - **Scope:** `src/content/types.ts`, `src/hooks/useStationProgress.ts`, `src/content/labs-registry.ts`, `src/content/i18n/es.ts`, `src/content/i18n/en.ts`, `src/components/stations/StationIntro.tsx`.
  - **Checks:** `npx tsc --noEmit` (only H2 `LabWorkspace` switch case pending), `npm run lint`, emoji scan
  - **Evidence:** `eslint .` exited 0, zero Unicode emojis in `src/`.

- [x] **H2 — Header Flag Dropdown + Icon-Only Theme Button, `CurriculumHub` `08-12`, `LabWorkspace` Wiring**
  - **Route:** Delegated (`mvp-writer` — 2+ non-trivial files trigger)
  - **Scope:** `src/components/layout/Header.tsx`, `src/components/home/CurriculumHub.tsx`, `src/components/labs/LabWorkspace.tsx`.
  - **Checks:** `npx tsc --noEmit`, `npm run lint`, `npm run build`, `detect.mjs`, emoji scan
  - **Evidence:** All checks exited 0 (`tsc --noEmit`, `eslint .`, `next build` 13 static pages, `detect.mjs` `[]`, `[]` emojis).

- [x] **H3 — Live SSR Route Verification & Commit Readiness**
  - **Route:** Parent verification
  - **Scope:** Live `next start` HTTP check across `/`, `/labs/what-is-ai` + all 6 shifted `/labs/*`, and `/sitemap.xml`.
  - **Checks:** HTTP 200, `01 what-is-ai` -> `07 production-guardrails`, SVG flag rendered, 8 sitemap URLs, zero Unicode emojis
  - **Evidence:** All checks passed on `localhost:3104` (`/` 200 with `INTRO_FIRST: true` and `HAS_SVG_FLAG: true`, all 7 `/labs/*` 200 with `H1: 1` and `EMOJI: 0`, `/sitemap.xml` 200 with `URL_COUNT: 8`).
