# Architecture & Infinite Scaling Plan — AI Engineer Laboratory

This document defines the target architecture to scale **AI Engineer Laboratory** from a single flagship track (`7 live labs + 5 roadmap modules`) into a multi-course educational platform and SaaS business without rewriting `src/core/` or UI primitives.

---

## 1. Current Layered Architecture (v1 Foundation)

```text
src/
├── core/         # Pure TypeScript simulation engines (0 React/DOM dependencies)
│                 # tokenizer.ts, probability.ts, attention.ts, rag-engine.ts, agent-machine.ts, guardrails.ts
├── content/      # Typed domain models, lab registry, scenarios & ES/EN dictionaries
│                 # types.ts, labs-registry.ts, scenarios.ts, i18n/{es,en}.ts
├── context/      # Global client state (LanguageContext.tsx, ThemeContext.tsx)
├── hooks/        # Reusable state/behavior (useStationProgress.ts, useSimulatedStream.ts)
├── components/
│   ├── ui/       # Tactile Blueprint + Dark Mode design system primitives
│   ├── layout/   # Global chrome (Header, Hero, Footer)
│   ├── home/     # Curriculum Timeline & Progress Hub (CurriculumHub.tsx)
│   ├── labs/     # 3-block pedagogical shell (LabWorkspace.tsx)
│   └── stations/ # Interactive testbenches (StationIntro .. StationProduction)
└── app/          # Next.js App Router SSG/SSR entry points & SEO (/, /labs/[slug], sitemap.ts, robots.ts)
```

---

## 2. Target Multi-Course Architecture (Scale to N Courses & N Labs)

### Step A — Elevate Registry Hierarchy: `Course -> Track -> Lab`
1. Create `src/content/courses-registry.ts` defining `CourseDefinition`:
   - `slug` (e.g., `ai-engineer-foundations`, `production-rag-systems`, `whatsapp-agent-engineering`, `cloud-gpu-serving`)
   - `tier`: `"free" | "pro" | "bundle"`
   - `trackIds`: ordered array of `TrackId`
   - `outcomes`: concrete engineering skills gained
   - `priceTag` / `checkoutUrl` (when monetizing)
2. Split `src/content/labs-registry.ts` into modular per-lab files under `src/content/labs/` (e.g., `01-what-is-ai.ts`, `02-tokens-embeddings.ts`, ...) re-exported by an index barrel once the catalog exceeds ~10 labs.

### Step B — Multi-Course Routing (`src/app/`)
- `/` — Platform Landing & Course Catalog (positioning: *"From Zero to Production AI Engineer"* + featured flagship interactive path + Course cards + Newsletter).
- `/courses/[courseSlug]` (or `/cursos/[courseSlug]`) — Dedicated interactive Timeline for that specific course (`generateStaticParams` + `generateMetadata` + `Course` JSON-LD).
- `/labs/[slug]` (or `/courses/[courseSlug]/[labSlug]`) — Individual 3-block lab workspace (`01 Mechanism` -> `02 Interactive Workbench` -> `03 Production Bridge`).
- Update `src/app/sitemap.ts` automatically from `COURSES` + `LIVE_LABS` so every new course and lab indexes immediately for SEO.

### Step C — Decouple Station Rendering via Component Registry
Replace the `switch (stationId)` in `src/components/labs/LabWorkspace.tsx` with a lazy/dynamic registry map (`src/components/stations/registry.ts`) using `next/dynamic`:
- Keeps bundle size flat even with 30+ interactive simulators.
- Adding a new lab requires only: (1) pure engine in `src/core/`, (2) station component in `src/components/stations/`, and (3) one entry in `labs-registry` + `registry.ts`.

### Step D — Monetization, Newsletter & Auth Integration
1. **Newsletter Capture (`src/app/api/subscribe/route.ts`):**
   - Connect `Footer.tsx` (`#newsletter`) from `localStorage` fallback to a Next.js Route Handler backed by Resend, Loops, or Buttondown using environment variables (`RESEND_API_KEY`, `AUDIENCE_ID`).
2. **Pro Course Gating (`tier === "pro" | "cloud"`):**
   - Use signed session cookies / Auth (e.g., Clerk, Supabase Auth, or Auth.js) + Stripe / Polar.sh / LemonSqueezy webhook updating user entitlements in a lightweight Postgres/Supabase table.
   - Server-render gate check in `/labs/[slug]/page.tsx` so free labs stay 100% static/open while `pro` labs show a preview of Block 01 + unlock flow when unauthenticated.
3. **Progress Sync:**
   - Keep `useStationProgress.ts` working offline/anonymously via `localStorage`, and optionally hydrate/sync to user DB when signed in.

---

## 3. Non-Negotiable Quality Guardrails During Scaling
- Keep `src/core/` 100% pure TypeScript with zero React/DOM imports so engines can also run in Node/Edge tests or CLI evals.
- Keep Light & Dark Tactile Blueprint semantic tokens (`border-frame`, `shadow-tactile*`, `bg-signal text-on-accent`, `bg-teal text-on-accent`) consistent across all new courses.
- Maintain bilingual `es` / `en` parity and zero Unicode emojis across all content, SEO metadata, and UI components.
