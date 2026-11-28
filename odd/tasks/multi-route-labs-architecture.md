# ODD Feature Document: Multi-Route Labs, Transformer Internals & Cloud Roadmap

- **Feature Identity:** `multi-route-labs-architecture`
- **Target URL:** `https://aienglab.vercel.app`
- **TDD Mode:** Off (functional verification via `npx tsc --noEmit`, `npm run lint`, `npm run build`, `detect.mjs`, and live HTTP/SSR route verification)
- **Engram Mirror:** `odd/multi-route-labs-architecture/tasks` (pending — Engram MCP tools unavailable in this session)
- **RDD Status:** `immutable_review_transport_unsupported` -> following RDD-off verification path

## Objective & Scope
Evolve AI Engineer Laboratory from a single-page showcase into a scalable, multi-route educational engineering platform (`/labs/[slug]`) anchored by the thesis that AI is pure linear algebra, search, and systems engineering:
1. Add interactive Transformer Self-Attention engine (`src/core/attention.ts` + `StationAttention.tsx`).
2. Upgrade RAG engine (`src/core/rag-engine.ts` + `StationRag.tsx`) to compare Lexical BM25 vs Dense Vector Cosine vs Hybrid RRF search modes.
3. Introduce typed Lab & Track Registry (`src/content/labs-registry.ts`) supporting Track 01 (Transformer Anatomy), Track 02 (Search & Agentic Systems), Track 03 (Production Pro Roadmap), and Track 04 (Cloud & Inference Infrastructure Roadmap).
4. Refactor `/` into a modular Curriculum Hub with track-grouped cards linking to dedicated `/labs/[slug]` routes featuring a 3-block technical manual layout (Mechanism -> Interactive Workbench -> Production Bridge).
5. Replace repeated footer waitlists with a single high-signal editorial Newsletter ("AI Engineering Dispatch") while keeping Nicolás Valenzuela's consulting/author attribution (`https://nival.is-a.dev`).
6. Extend `src/app/sitemap.ts` and `generateMetadata()` / JSON-LD for all `/labs/[slug]` routes.

## Tasks

- [x] **U1 — Core Attention Engine, Hybrid RAG Search, Lab Registry & Bilingual Copy**
  - **Route:** Delegated (`mvp-writer` — 2+ non-trivial files trigger)
  - **Scope:** `src/core/attention.ts`, `src/core/rag-engine.ts`, `src/content/types.ts`, `src/content/labs-registry.ts`, `src/content/scenarios.ts`, `src/content/i18n/es.ts`, `src/content/i18n/en.ts`, `src/hooks/useStationProgress.ts`.
  - **Checks:** `npx tsc --noEmit`, `npm run lint`, zero React/DOM/`any` in `src/core/`, emoji scan
  - **Evidence:** All checks exited 0 (`tsc --noEmit`, `eslint .`, `EMOJI_HITS=[]`, zero React/DOM/`any` in `src/core/`).

- [x] **U2 — Interactive Self-Attention Lab, Hybrid Search RAG UI & LabWorkspace**
  - **Route:** Delegated (`mvp-writer` — 2+ non-trivial files trigger)
  - **Scope:** `src/components/stations/StationAttention.tsx`, `src/components/stations/StationRag.tsx`, `src/components/labs/LabWorkspace.tsx`.
  - **Checks:** `npx tsc --noEmit`, `npm run lint`, emoji scan
  - **Evidence:** All checks exited 0 (`tsc --noEmit`, `eslint .`, `Emoji hits: 0`).

- [x] **U3 — Curriculum Hub (`/`), Header, Hero, Unified Newsletter Footer & Dynamic `/labs/[slug]` Routes**
  - **Route:** Delegated (`mvp-writer` — 2+ non-trivial files trigger)
  - **Scope:** `src/components/layout/Header.tsx`, `src/components/layout/Hero.tsx`, `src/components/layout/Footer.tsx`, `src/components/home/CurriculumHub.tsx`, `src/app/page.tsx`, `src/app/labs/[slug]/page.tsx`, `src/app/sitemap.ts` (deleted superseded `src/components/LaboratoryApp.tsx`).
  - **Checks:** `npx tsc --noEmit`, `npm run lint`, `npm run build`, `detect.mjs`, emoji scan
  - **Evidence:** All checks exited 0 (`tsc --noEmit`, `eslint .`, `next build` SSG for `/` + all 6 `/labs/[slug]` routes + `/sitemap.xml` + `/robots.txt` + `/opengraph-image`, `detect.mjs` `[]`, `matches: 0` emojis).

- [x] **U4 — Full Verification: Static Audit, SEO/Sitemap Routes, Contrast & Zero-Emoji Check**
  - **Route:** Parent verification
  - **Scope:** `detect.mjs`, Unicode emoji scan, `npx tsc --noEmit`, `npm run lint`, `npm run build`, live HTTP SSR check across `/`, all 6 `/labs/[slug]` routes, `/labs/nonexistent-lab`, `/sitemap.xml`, `/robots.txt`, `/opengraph-image`.
  - **Checks:** All checks passing cleanly after final edit
  - **Evidence:** Live `next start` HTTP verification passed cleanly (`/` 200 with `id="cloud"` & `id="newsletter"`, all 6 `/labs/[slug]` 200 with 1 `<h1>`, `LearningResource` JSON-LD, canonical link, and 0 HTML emojis; `/labs/nonexistent-lab` 404; `/sitemap.xml` 200 with 7 URLs; `/robots.txt` 200; `/opengraph-image` 200 `image/png`).
