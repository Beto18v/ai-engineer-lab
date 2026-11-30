# ODD Feature Document: Phase 1 Modular Architecture, Operations Bridge, OG & GA4

- **Feature Identity:** `phase1-modular-architecture`
- **Target URL:** `https://aienglab.vercel.app`
- **TDD Mode:** Off (`npx tsc --noEmit`, `npm run lint`, `npm run build`, `detect.mjs`, emoji scan, live SSR & OG check)
- **Engram Mirror:** Pending (Engram MCP tools unavailable in this session)

## Scope
1. **Repo Cleanup:** Remove 8 stale historical `odd/tasks/*.md` docs, remove dead i18n keys (`subscriberCountLabel`, `backendHint`, unused `waitlist*`), centralize `SITE_URL` & external URLs in `src/lib/site.ts`.
2. **Modular Weekly-Scalable Labs (`src/content/labs/` + `src/components/stations/registry.ts`):**
   - Split `labs-registry.ts` into per-lab files (`01-what-is-ai.ts` .. `07-production-guardrails.ts`), `tracks-and-roadmap.ts` (fixing `MOD 08..12`), and `index.ts`.
   - Open closed `StationId`/`StationIndex`/`LabSlug` unions in `types.ts`, derive `useStationProgress` IDs dynamically from `LIVE_LABS`, replace `switch` in `LabWorkspace` with `next/dynamic` registry, and make `CurriculumHub` iterate `CURRICULUM_TRACKS`.
3. **Strategic Bridge to `https://aiengoperations.vercel.app/`:**
   - Contextual `externalBridge` card in Labs `06` & `07` (`LabWorkspace.tsx`) + discreet link in `Footer.tsx`.
4. **Newsletter Hardening (`Footer.tsx` + `/api/subscribe`):**
   - Separate client validation vs server/network error, loading text, email-change reset, honest `local-pending` vs provider confirmation.
5. **LinkedIn-Ready OG (`1200x630`) & GA4 (`@next/third-parties`):**
   - Update root `opengraph-image.tsx` (`01-07`), add `src/app/labs/[slug]/opengraph-image.tsx`, explicit absolute `images` in `layout.tsx` and `labs/[slug]/page.tsx`, and `src/lib/analytics.ts` tracking `lab_completed`, `newsletter_subscribe`, `click_operations_bridge`, `click_portfolio`.

## Tasks
- [x] **P1-A** — `src/lib/site.ts`, `types.ts`, `src/content/labs/*`, `es.ts`/`en.ts` cleanup, dynamic `useStationProgress.ts` (verified `tsc --noEmit`, `eslint .`, zero emojis)
- [x] **P1-B** — `src/lib/analytics.ts`, `src/components/stations/registry.ts`, `LabWorkspace.tsx` (`externalBridge` + dynamic stations), `CurriculumHub.tsx` (track loop) (verified `tsc --noEmit`, `eslint .`, `ZERO_EMOJI_OK`)
- [x] **P1-C** — `analytics.ts`, `Footer.tsx`, `.env.example`, `layout.tsx` (GA4 + OG), `opengraph-image.tsx` (root + per-lab), `robots.ts`, `sitemap.ts`, `README.md` (verified `tsc --noEmit`, `eslint .`, `next build` 14/14, `detect.mjs` `[]`, `Emoji hits: 0`)
- [x] **P1-D** — Full verification (`tsc`, `lint`, `build`, `detect.mjs`, emoji scan, live SSR & OG image HTTP checks) — All passed on `localhost:3106` (`/` 200 with absolute `og:image` & Operations footer link, `/opengraph-image` 200 `image/png`, `/labs/agent-tool-loops` 200 with per-lab `og:image` & Operations bridge, `/labs/agent-tool-loops/opengraph-image` & `/labs/production-guardrails/opengraph-image` 200 `image/png`, `/api/subscribe` 200 `{ ok: true, provider: 'local-pending' }`).
