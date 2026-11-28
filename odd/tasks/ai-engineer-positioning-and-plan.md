# ODD Feature Document: AI Engineer Positioning, Flag-Only Locale & Scaling Plan

- **Feature Identity:** `ai-engineer-positioning-and-plan`
- **Target URL:** `https://aienglab.vercel.app`
- **TDD Mode:** Off (`npx tsc --noEmit`, `npm run lint`, `npm run build`, `detect.mjs`, emoji scan)
- **RDD Status:** `immutable_review_transport_unsupported` -> RDD-off path

## Objective & Scope
1. Flag-only language dropdown button in `Header.tsx` (vector SVG flags only, accessible `aria-label`s, zero Unicode emojis) + remove redundant `Fundamentos` link from `Header.navItems` (`3` clean links: `Ruta`, `Nube y Pro`, `Newsletter`).
2. Clean `Hero.tsx`: remove competing heavy secondary button (keep 1 primary CTA + lightweight inline anchor link), replace `LAB.SPEC // v2.0 — 100% EN NAVEGADOR` badge with SEO-friendly AI Engineer career/business positioning, and align `<h1>`, `subtitle`, `curriculum` heading/subtitle, and SEO metadata (`layout.tsx`, `es.ts`, `en.ts`) to the main mission: becoming an AI Engineer from zero to production.
3. Add `docs/SCALING_ARCHITECTURE.md` documenting the layered multi-course scaling blueprint.
4. Commit all work cleanly on `main`.

## Tasks
- [x] **S1 — Positioning Copy, Flag-Only Header, Decluttered Hero & SEO Alignment** (`Header.tsx`, `Hero.tsx`, `es.ts`, `en.ts`, `layout.tsx`) — Verified via `tsc --noEmit`, `eslint .`, `next build` (13 pages), `detect.mjs` (`[]`), `ZERO_EMOJIS_OK`.
- [x] **S2 — Final Verification & Git Commit on `main`** — Scaling architecture documented in `docs/SCALING_ARCHITECTURE.md` and committed cleanly on `main`.
