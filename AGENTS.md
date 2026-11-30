# AGENTS.md — AI Engineer Laboratory / Laboratorio Ingeniero de IA

## 1. Project Identity, Mission & Ecosystem
- **Product Name:**
  - English (`EN`): **AI Engineer Laboratory**
  - Spanish (`ES`): **Laboratorio Ingeniero de IA**
- **Production URL:** `https://aienglab.vercel.app`
- **Mission:** Zero-to-production interactive AI engineering curriculum teaching how LLMs, search, agents, and guardrails actually work through deterministic 60fps browser simulations, built to scale into weekly labs and future PRO / Cloud tracks.
- **Ecosystem Bridges:**
  - **Author & Portfolio:** **Nicolás Valenzuela** (`https://nival.is-a.dev`) — discreet attribution in Footer and structured metadata.
  - **Companion 3D Suite:** **Agent Chaos Lab** (`https://aiengoperations.vercel.app/`) — contextual bridges from Agent & Guardrails labs (`06`, `07`) and Footer quick links.

---

## 2. Git & Release Policy (MANDATORY)
- **NEVER run `git commit` or `git push` automatically.** Only commit or push when the user explicitly confirms it in the active turn.
- Never add `Co-Authored-By` or AI attribution trailers to commit messages. Use Conventional Commits.
- Never commit `.env`, `.env.local`, or real API keys (`.env.example` is the only tracked env template).

---

## 3. Tech Stack
- **Framework:** Next.js 16 (App Router, React 19, TypeScript with `strict: true`)
- **Styling:** Tailwind CSS v4 + `clsx` + `tailwind-merge` (`src/lib/cn.ts`)
- **Motion:** `framer-motion` (spring physics, `layoutId`, mandatory `useReducedMotion()` support)
- **Icons:** `lucide-react` (`strokeWidth={1.75}`) and inline geometric SVG flags/indicators
- **Analytics:** `@next/third-parties/google` (`GoogleAnalytics` gated by `NEXT_PUBLIC_GA_ID`) + `src/lib/analytics.ts`
- **Typography (`next/font/google`):** `Space Grotesk` (UI/Display) & `JetBrains Mono` (Labels, Metrics, Code)

---

## 4. Layered Architecture (Strict Separation of Concerns)

```text
src/
├── app/                      # Presentation Entry, Dynamic Routes, API & SEO
│   ├── layout.tsx            # Fonts, Metadata API, OG, JSON-LD, GA4, Providers
│   ├── page.tsx              # Home Curriculum Hub
│   ├── globals.css           # Light/Dark Tactile Blueprint CSS tokens & dot grid
│   ├── icon.svg              # Vector Tactile Blueprint browser favicon
│   ├── opengraph-image.tsx   # Root 1200x630 OG card
│   ├── robots.ts / sitemap.ts
│   ├── api/subscribe/route.ts # Newsletter capture (Resend / local fallback)
│   └── labs/[slug]/
│       ├── page.tsx          # SSG per-lab page + LearningResource JSON-LD
│       └── opengraph-image.tsx # Per-lab 1200x630 OG card
├── core/                     # Pure TypeScript Simulation Engines (ZERO React/DOM imports)
│   ├── tokenizer.ts          # Subword tokenizer & 2D semantic projection
│   ├── probability.ts        # Softmax + temperature scaling & sampling
│   ├── attention.ts          # Scaled dot-product Q/K/V self-attention + causal mask
│   ├── rag-engine.ts         # Lexical BM25 + Vector Cosine + Hybrid RRF retrieval
│   ├── agent-machine.ts      # Bounded finite-state machine for tool-calling loops
│   └── guardrails.ts         # Deterministic prompt-injection, PII & schema evaluator
├── content/                  # Typed Models, Modular Labs & ES/EN Dictionaries
│   ├── types.ts              # Shared domain & dictionary interfaces
│   ├── labs/                 # 1 file per lab + tracks-and-roadmap.ts + index.ts barrel
│   ├── scenarios.ts          # Interactive simulator datasets
│   └── i18n/{es,en}.ts       # Bilingual UI dictionaries
├── context/                  # Global Client State (LanguageContext, ThemeContext)
├── hooks/                    # Reusable Hooks (useStationProgress, useSimulatedStream)
├── lib/                      # Shared Pure Helpers (cn.ts, site.ts, analytics.ts)
└── components/
    ├── ui/                   # Tactile Blueprint Primitives (HardwareCard, TactileButton, TermTooltip, etc.)
    ├── layout/               # Header (3 links + Theme icon + SVG flag selector), Hero, Footer
    ├── home/                 # CurriculumHub (track-driven vertical timeline + manual completion)
    ├── labs/                 # LabWorkspace (3-block manual: Mechanism -> Workbench -> Code Bridge)
    └── stations/             # Self-contained simulators + registry.ts (next/dynamic map)
```

---

## 5. Visual Design System: "Tactile Blueprint" (Light & Dark)
Inspired by **Teenage Engineering** and **Dieter Rams**. **STRICTLY FORBIDDEN:** dark-mode purple/cyan neon AI clichés, generic stock gradients, or cluttered UI.

- **Semantic CSS Tokens (`src/app/globals.css`):**
  - Light: `--canvas: #ECECE7`, `--surface: #F6F6F2`, `--inset: #E3E3DC`, `--terminal: #181816`, `--ink: #141413`, `--frame: #141413`.
  - Dark (`html.dark`): `--canvas: #121211`, `--surface: #1B1B19`, `--inset: #252522`, `--terminal: #0B0B0A`, `--ink: #F2F2EC`, `--frame: #3E3E39`.
  - Accents: `--signal: #FF4D00`, `--teal: #0D9488` / `#14B8A6`, `--amber: #D97706` / `#F59E0B`, `--red: #DC2626`, `--on-accent: #141413`.
- **Tactile Rules:** `1.5px` `border-frame`, hard architectural offset shadows (`shadow-tactile*`), physical press feedback, `tabular-nums` for numbers/metrics.
- **ZERO EMOJIS RULE:** Never use Unicode emojis anywhere in UI, text, code comments, docs, or metadata. Use `lucide-react` icons, geometric LEDs, and inline vector SVGs.

---

## 6. How to Add a New Weekly Lab
1. Add the pure engine (if needed) in `src/core/`.
2. Create the simulator component in `src/components/stations/` and register it in `src/components/stations/registry.ts` using `next/dynamic`.
3. Create `src/content/labs/XX-lab-slug.ts` (`LabMetadata` with `status: "live"` or `"soon"`, `mechanism`, `glossary`, `productionBridge`, optional `externalBridge`) and export it from `src/content/labs/index.ts`.

---

## 7. Code Quality, SEO & Verification Standards
- Strict TypeScript: **zero `any` types**, explicit return types on `src/core/` and API functions.
- Bilingual instant switching (`ES` default / `EN`) syncing `document.documentElement.lang` and `document.title`; Light/Dark theme syncing without FOUC.
- Mobile-first responsiveness (`390px` safe with `min-w-0` on grid containers).
- Before finishing any implementation, run `npx tsc --noEmit`, `npm run lint`, and `npm run build` and verify zero errors/warnings and zero Unicode emojis.
