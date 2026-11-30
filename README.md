# AI Engineer Laboratory

**AI Engineer Laboratory** (*Laboratorio Ingeniero de IA*) is an interactive zero-to-production AI engineering platform built with a Light/Dark Tactile Blueprint design system. It delivers deterministic, 60fps client-side simulations across a bilingual (`ES` / `EN`) curriculum—taking learners from raw text tokenization and Transformer self-attention to hybrid RAG, tool-calling agent loops, and production guardrails without external API keys.

Live deployment: [https://aienglab.vercel.app](https://aienglab.vercel.app)

---

## Live Curriculum (`01`–`07`) & Roadmap (`08`–`12`)

| Index | Module / Lab | Route / ID | Track | Status |
| :--- | :--- | :--- | :--- | :--- |
| `01` | AI Fundamentals — What AI actually is and how it works | `/labs/what-is-ai` | Foundations | `LIVE // FREE` |
| `02` | Tokens & Embeddings — How AI turns words into numbers | `/labs/tokens-embeddings` | Foundations | `LIVE // FREE` |
| `03` | Prediction & Temperature — How AI picks the next word | `/labs/temperature-softmax` | Foundations | `LIVE // FREE` |
| `04` | Transformer Attention — How context weights focus | `/labs/transformer-attention` | Foundations | `LIVE // FREE` |
| `05` | Search & RAG — Giving AI verifiable memory | `/labs/search-and-rag` | Systems | `LIVE // FREE` |
| `06` | Agent Loop & Tools — From chatbot to bounded agent | `/labs/agent-tool-loops` | Systems | `LIVE // FREE` |
| `07` | Production & Guardrails — Protecting AI facing real users | `/labs/production-guardrails` | Systems | `LIVE // FREE` |
| `08` | Automated Evals & CI Benchmarks | `evals-and-benchmarks` | Production Pro | `COMING SOON // PRO` |
| `09` | Production WhatsApp Agents | `whatsapp-production-agents` | Production Pro | `COMING SOON // PRO` |
| `10` | GPU Serving with vLLM & KV-Cache | `cloud-gpu-inference` | Cloud & Infra | `ROADMAP // CLOUD` |
| `11` | Distributed Hybrid Vector Indexes | `cloud-vector-hybrid-scale` | Cloud & Infra | `ROADMAP // CLOUD` |
| `12` | OpenTelemetry Tracing & AI FinOps | `cloud-finops-observability` | Cloud & Infra | `ROADMAP // CLOUD` |

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | Next.js 16 (App Router) |
| UI Runtime | React 19 |
| Language | TypeScript (`strict: true`) |
| Styling | Tailwind CSS v4 + `clsx` + `tailwind-merge` |
| Motion | Framer Motion (`useReducedMotion` compliant) |
| Icons | Lucide React (`strokeWidth={1.75}`) |

---

## Layered Architecture

```text
src/
├── core/          # Pure TypeScript simulation engines (zero React/DOM imports)
├── content/       # Typed domain models, modular labs/ registry, scenarios & ES/EN dictionaries
├── context/       # Global client state (LanguageContext, ThemeContext)
├── hooks/         # Reusable behavioral hooks (useStationProgress, useSimulatedStream)
├── lib/           # Shared pure utilities (cn, site constants, typed GA4 analytics)
├── components/    # Tactile Blueprint UI primitives, layout chrome, home, labs & stations
└── app/           # Next.js App Router pages, /labs/[slug], OG images, /api/subscribe, robots & sitemap
```

| Directory | Responsibility |
| :--- | :--- |
| `src/core/` | Deterministic math and state machines: subword tokenizer, Softmax temperature scaling, Q/K/V attention, hybrid BM25 + vector RAG, bounded agent FSM, and guardrail evaluators. |
| `src/content/` | `types.ts`, `labs/` (`01-what-is-ai.ts`..`07-production-guardrails.ts`, `tracks-and-roadmap.ts`, `index.ts`), `scenarios.ts`, and `i18n/{es,en}.ts` dictionaries. |
| `src/context/` | Bilingual `ES \| EN` switcher (`document.documentElement.lang` + `document.title` sync) and Light/Dark Tactile Blueprint theme provider. |
| `src/hooks/` | `useStationProgress.ts` (progress tracking) and `useSimulatedStream.ts` (streaming output cadence). |
| `src/lib/` | `cn.ts`, `site.ts` (`SITE_URL`, `AUTHOR_NAME`, `AUTHOR_URL`, `OPERATIONS_URL`), and `analytics.ts` (`trackEvent` wrapper for `gtag`). |
| `src/components/` | `ui/` primitives (`HardwareCard`, `TactileButton`, `ToggleSwitch`, `TactileSlider`, `StatusLed`), `layout/` chrome, `home/` curriculum hub, `labs/` workspace shell, and `stations/` (`registry.ts` + simulators). |
| `src/app/` | Entry points (`/` and `/labs/[slug]`), metadata/JSON-LD, root and per-lab `opengraph-image.tsx`, `robots.ts`, `sitemap.ts`, and `/api/subscribe` route handler. |

---

## Getting Started

```bash
npm install
npm run dev
```

Verification commands:

```bash
npx tsc --noEmit
npm run lint
npm run build
```

---

## Newsletter, Analytics & Ecosystem Bridge

The footer dispatch form (`#newsletter` in `src/components/layout/Footer.tsx`) submits `POST /api/subscribe` (`src/app/api/subscribe/route.ts`) with `{ email, locale }`.

Copy `.env.example` to `.env.local` to configure optional integrations:

- **Resend Audiences:** set `RESEND_API_KEY` and `RESEND_AUDIENCE_ID`.
- **Buttondown:** set `BUTTONDOWN_API_KEY` (used when Resend is not configured; HTTP `409` duplicate subscribers are treated as success).
- **Local fallback:** if no provider keys are set, `/api/subscribe` validates the payload and returns `{ ok: true, provider: "local-pending" }` while `Footer.tsx` persists confirmation state in `localStorage`.
- **Google Analytics 4:** set `NEXT_PUBLIC_GA_ID` (e.g. `G-XXXXXXXXXX`) to load `@next/third-parties/google` in `src/app/layout.tsx` and dispatch typed events from `src/lib/analytics.ts`.
- **Companion Operations Bridge:** Labs `06` (`agent-tool-loops`) and `07` (`production-guardrails`), plus the footer quick-links column, link directly to the companion **Agent Chaos Lab** ([https://aiengoperations.vercel.app/](https://aiengoperations.vercel.app/)) for production agent chaos and resilience testing.

---

## Scaling Roadmap & Credits

- **Scaling Blueprint:** See [docs/SCALING_ARCHITECTURE.md](docs/SCALING_ARCHITECTURE.md) for the multi-course `Course -> Track -> Lab` expansion plan, component registry decoupling, and Pro gating design.
- **Author:** Engineered by **Nicolás Valenzuela** ([https://nival.is-a.dev](https://nival.is-a.dev)).
