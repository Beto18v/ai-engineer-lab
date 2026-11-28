# ODD Feature Document: Beginner-Friendly Pedagogy, Lab Reorder & Glossary

- **Feature Identity:** `beginner-friendly-pedagogy`
- **Target URL:** `https://aienglab.vercel.app`
- **TDD Mode:** Off (functional verification via `npx tsc --noEmit`, `npm run lint`, `npm run build`, `detect.mjs`, emoji scan, and live SSR route check)
- **Engram Mirror:** `odd/beginner-friendly-pedagogy/tasks` (pending — Engram MCP tools unavailable in this session)
- **RDD Status:** `immutable_review_transport_unsupported` -> following RDD-off verification path

## Objective & Scope
Make the entire curriculum genuinely approachable from zero without losing real technical depth:
1. **Intuitive Learning Progression:** Reorder Track 01 to `01 Tokens & Embeddings` -> `02 Prediction & Temperature` -> `03 Context & Self-Attention`, followed by Track 02 `04 Search & RAG` -> `05 Agents & Tools` -> `06 Production Guardrails`.
2. **Glossary & Term Explanations:** Add structured `glossary` (`term`, `simpleMeaning`, `example`) + `simpleIntro` ("In simple words") to every lab in `labs-registry.ts`, rendered in `LabWorkspace.tsx` alongside an accessible `TermTooltip` component.
3. **Guided Friendly Framing:** Replace abrupt/cold labels across all 6 simulators with inviting framing ("Analicemos esta frase", "Probemos esta pregunta", etc.) so beginners always know what they are looking at and what to try next.

## Tasks

- [x] **P1 — Reorder Labs (`01 Tokens -> 02 Temp -> 03 Attention`), Add Glossary & Friendly Bilingual Copy**
  - **Route:** Delegated (`mvp-writer` — 2+ non-trivial files trigger)
  - **Scope:** `src/content/types.ts`, `src/content/labs-registry.ts`, `src/content/i18n/es.ts`, `src/content/i18n/en.ts`.
  - **Checks:** `npx tsc --noEmit`, `npm run lint`, emoji scan
  - **Evidence:** All checks exited 0 (`tsc --noEmit`, `eslint .`, `emoji hits: []`).

- [x] **P2 — `TermTooltip` Primitive, `LabWorkspace` Glossary/Simple-Words Layout & Guided Station Prompts**
  - **Route:** Delegated (`mvp-writer` — 2+ non-trivial files trigger)
  - **Scope:** `src/components/ui/TermTooltip.tsx`, `src/components/labs/LabWorkspace.tsx`, `src/components/ui/StationWrapper.tsx`.
  - **Checks:** `npx tsc --noEmit`, `npm run lint`, `npm run build`, `detect.mjs`, emoji scan
  - **Evidence:** All checks exited 0 (`tsc --noEmit`, `eslint .`, `next build` 12/12 static pages, `detect.mjs` `[]`, emoji scan `[]`).

- [x] **P3 — Live SSR Route Verification & Final Check**
  - **Route:** Parent verification
  - **Scope:** Live `next start` HTTP verification across `/`, all 6 `/labs/*`, and `/sitemap.xml`.
  - **Checks:** HTTP 200, ordered steps (`01 Tokens -> 02 Temperature -> 03 Attention`), simple-words panel, glossary rendered, guided labels, zero emojis
  - **Evidence:** All checks passed on `localhost:3103` (`/` 200 with `ORDER_OK: true`, all 6 `/labs/*` 200 with `SIMPLE:true`, `GLOSSARY:true`, `GUIDED:true`, `EMOJI:0`; `/sitemap.xml` 200 with 7 URLs).
