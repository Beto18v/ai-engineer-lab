import type { RoadmapModuleItem, TrackDefinition } from "@/content/types";

export const CURRICULUM_TRACKS: readonly TrackDefinition[] = [
  {
    id: "transformer",
    code: "TRACK 01 // FOUNDATIONS",
    order: 1,
    tier: "free",
    status: "live",
    title: {
      es: "Anatomía Interna del Transformer",
      en: "Inside the Transformer",
    },
    subtitle: {
      es: "De texto crudo a matrices Q/K/V y distribución de probabilidad",
      en: "From raw bytes to Q/K/V attention matrices and probability sampling",
    },
    description: {
      es: "Comprende las primitivas matemáticas que gobiernan cada llamada a un modelo de lenguaje: segmentación BPE, autoatención escalada y muestreo estocástico con Softmax.",
      en: "Master the mathematical primitives behind every LLM inference step: BPE subword tokenization, scaled dot-product self-attention, and Softmax temperature decoding.",
    },
    targetRelease: {
      es: "DISPONIBLE // GRATIS",
      en: "LIVE // FREE",
    },
  },
  {
    id: "search-agents",
    code: "TRACK 02 // SYSTEMS",
    order: 2,
    tier: "free",
    status: "live",
    title: {
      es: "Búsqueda, Memoria y Sistemas Agénticos",
      en: "Search, Memory & Agentic Systems",
    },
    subtitle: {
      es: "Recuperación híbrida, máquinas de estado y guardrails en producción",
      en: "Hybrid retrieval, finite-state tool loops, and production safety gates",
    },
    description: {
      es: "Conecta modelos estocásticos con datos verificables mediante BM25 + embeddings + RRF, loops acotados de herramientas y capas determinísticas de validación.",
      en: "Ground stochastic models with verifiable knowledge via BM25 + embeddings + RRF, bounded tool-calling state machines, and deterministic policy guardrails.",
    },
    targetRelease: {
      es: "DISPONIBLE // GRATIS",
      en: "LIVE // FREE",
    },
  },
  {
    id: "production-pro",
    code: "TRACK 03 // PRODUCTION PRO",
    order: 3,
    tier: "pro",
    status: "roadmap",
    title: {
      es: "Evaluación y Sistemas en Producción",
      en: "Evaluation & Production Systems",
    },
    subtitle: {
      es: "Benchmarks automatizados, regresión de prompts y canales reales",
      en: "Automated eval harnesses, prompt regression gates, and live channels",
    },
    description: {
      es: "Módulos avanzados para pasar de prototipos en notebook a servicios auditables con datasets dorados, métricas de fidelidad en CI y agentes multicanal.",
      en: "Advanced production engineering tracks covering golden eval datasets, CI faithfulness gates, and idempotent multi-channel agent architectures.",
    },
    targetRelease: {
      es: "HOJA DE RUTA // PRO",
      en: "ROADMAP // PRO",
    },
  },
  {
    id: "cloud-infra",
    code: "TRACK 04 // CLOUD & INFRA",
    order: 4,
    tier: "cloud",
    status: "roadmap",
    title: {
      es: "Nube, Inferencia GPU y Escala",
      en: "Cloud, GPU Inference & Scale",
    },
    subtitle: {
      es: "Serving vLLM, índices vectoriales distribuidos y FinOps de tokens",
      en: "vLLM serving, distributed hybrid vector indexes, and token FinOps",
    },
    description: {
      es: "Arquitectura de infraestructura para cargas de alto volumen: KV-cache paging, cuantización INT8/FP8, sharding HNSW+BM25 y trazabilidad OpenTelemetry.",
      en: "Infrastructure engineering for high-throughput workloads: KV-cache paging, FP8/INT8 quantization, sharded HNSW+BM25 indexes, and OpenTelemetry cost attribution.",
    },
    targetRelease: {
      es: "FUTURO // CLOUD & INFRA",
      en: "FUTURE // CLOUD & INFRA",
    },
  },
];

export const ROADMAP_MODULES: readonly RoadmapModuleItem[] = [
  {
    id: "evals-and-benchmarks",
    trackId: "production-pro",
    code: "MOD 08 // EVALS & CI",
    title: {
      es: "Evals Automatizadas y Benchmarks en CI",
      en: "Automated Evals & CI Benchmarks",
    },
    subtitle: {
      es: "Métricas determinísticas de groundedness, latencia y regresión",
      en: "Deterministic groundedness, latency, and prompt regression gates",
    },
    description: {
      es: "Construye suites de evaluación reproducibles con datasets dorados, métricas de recuperación (Recall@K, MRR), detección de regresiones entre modelos y compuertas de calidad en GitHub Actions.",
      en: "Build reproducible evaluation suites using golden datasets, retrieval metrics (Recall@K, MRR), cross-model regression diffs, and automated quality gates in CI/CD.",
    },
    level: "advanced",
    estimatedMinutes: 25,
    concepts: {
      es: ["Golden Datasets", "Recall@K & MRR", "LLM-as-Judge", "CI Gates"],
      en: ["Golden Datasets", "Recall@K & MRR", "LLM-as-Judge", "CI Gates"],
    },
    tier: "pro",
    status: "soon",
    targetRelease: {
      es: "PRÓXIMAMENTE // PRO",
      en: "COMING SOON // PRO",
    },
    modules: {
      es: [
        "Diseño de datasets dorados y casos borde",
        "Evaluación separada: Retriever vs Generator",
        "Presupuestos de latencia P95 y regresión en CI",
      ],
      en: [
        "Golden dataset design & adversarial edge cases",
        "Decoupled Retriever vs Generator scoring",
        "P95 latency budgets & CI regression checks",
      ],
    },
  },
  {
    id: "whatsapp-production-agents",
    trackId: "production-pro",
    code: "MOD 09 // WHATSAPP AGENTS",
    title: {
      es: "Agentes WhatsApp en Producción",
      en: "Production WhatsApp Agents",
    },
    subtitle: {
      es: "Webhooks idempotentes, colas, debounce y escalamiento humano",
      en: "Idempotent webhooks, message queues, debouncing, and human handoff",
    },
    description: {
      es: "Arquitectura completa para atender clientes reales en WhatsApp Business API: deduplicación por message_id, consolidación de ráfagas de mensajes, estado transaccional y handoff limpio a soporte.",
      en: "End-to-end architecture for live customer operations on WhatsApp Business API: message_id deduplication, burst debouncing, transactional state, and seamless human escalation.",
    },
    level: "advanced",
    estimatedMinutes: 30,
    concepts: {
      es: ["Webhooks HMAC", "Message Debounce", "Idempotencia", "Human Handoff"],
      en: ["HMAC Webhooks", "Message Debounce", "Idempotency", "Human Handoff"],
    },
    tier: "pro",
    status: "soon",
    targetRelease: {
      es: "PRÓXIMAMENTE // PRO",
      en: "COMING SOON // PRO",
    },
    modules: {
      es: [
        "Verificación HMAC y deduplicación Redis",
        "Ventanas de debounce para ráfagas de audio/texto",
        "Máquinas de estado con escalamiento humano",
      ],
      en: [
        "HMAC verification & Redis deduplication",
        "Burst debouncing for multi-message turns",
        "Transactional FSM with live human handoff",
      ],
    },
  },
  {
    id: "cloud-gpu-inference",
    trackId: "cloud-infra",
    code: "MOD 10 // GPU SERVING",
    title: {
      es: "Serving GPU con vLLM y KV-Cache",
      en: "GPU Serving with vLLM & KV-Cache",
    },
    subtitle: {
      es: "Continuous batching, PagedAttention y cuantización FP8/INT8",
      en: "Continuous batching, PagedAttention, and FP8/INT8 quantization",
    },
    description: {
      es: "Dimensiona VRAM real para pesos y KV-cache bajo concurrencia alta, optimiza Time-To-First-Token y evalúa throughput tokens/seg entre APIs gestionadas y clusters GPU propios.",
      en: "Size real GPU VRAM across model weights and KV-cache under load, optimize TTFT/ITL latency, and benchmark tokens/sec across managed APIs and self-hosted clusters.",
    },
    level: "advanced",
    estimatedMinutes: 28,
    concepts: {
      es: ["PagedAttention", "Continuous Batching", "FP8 / INT4", "TTFT vs ITL"],
      en: ["PagedAttention", "Continuous Batching", "FP8 / INT4", "TTFT vs ITL"],
    },
    tier: "cloud",
    status: "roadmap",
    targetRelease: {
      es: "ROADMAP // CLOUD",
      en: "ROADMAP // CLOUD",
    },
    modules: {
      es: [
        "Cálculo de memoria VRAM y KV-cache por sesión",
        "Continuous batching frente a picos de tráfico",
        "Compromisos de precisión al cuantizar a FP8/INT4",
      ],
      en: [
        "VRAM & per-session KV-cache capacity sizing",
        "Continuous batching under burst concurrency",
        "Accuracy tradeoffs in FP8/INT4 quantization",
      ],
    },
  },
  {
    id: "cloud-vector-hybrid-scale",
    trackId: "cloud-infra",
    code: "MOD 11 // VECTOR SCALE",
    title: {
      es: "Índices Vectoriales Híbridos a Escala",
      en: "Distributed Hybrid Vector Indexes",
    },
    subtitle: {
      es: "HNSW, filtrado por tenant, sharding y sincronización incremental",
      en: "HNSW tuning, tenant isolation, sharding, and incremental sync",
    },
    description: {
      es: "Escala millones de documentos combinando HNSW + BM25 con aislamiento estricto multi-tenant, políticas de pre-filtrado vs post-filtrado y pipelines CDC sin reindexar todo el corpus.",
      en: "Scale multi-million document RAG indexes combining HNSW + BM25 with strict tenant isolation, pre-filtering strategies, and incremental CDC ingestion pipelines.",
    },
    level: "advanced",
    estimatedMinutes: 26,
    concepts: {
      es: ["HNSW efSearch", "Multi-Tenant Filter", "Sharding", "CDC Sync"],
      en: ["HNSW efSearch", "Multi-Tenant Filter", "Sharding", "CDC Sync"],
    },
    tier: "cloud",
    status: "roadmap",
    targetRelease: {
      es: "ROADMAP // CLOUD",
      en: "ROADMAP // CLOUD",
    },
    modules: {
      es: [
        "Calibración M y efConstruction en HNSW",
        "Aislamiento multi-tenant sin pérdida de recall",
        "Ingesta incremental y versionado de embeddings",
      ],
      en: [
        "Tuning HNSW M and efConstruction parameters",
        "Multi-tenant metadata filtering without recall drop",
        "Incremental ingestion & embedding version rollouts",
      ],
    },
  },
  {
    id: "cloud-finops-observability",
    trackId: "cloud-infra",
    code: "MOD 12 // FINOPS & OTEL",
    title: {
      es: "Observabilidad OpenTelemetry y FinOps de IA",
      en: "OpenTelemetry Tracing & AI FinOps",
    },
    subtitle: {
      es: "Trazas distribuidas, semantic caching y enrutamiento por costo",
      en: "Distributed spans, semantic caching, and cost-aware model routing",
    },
    description: {
      es: "Instrumenta cada paso del pipeline con spans de costo, latencia y calidad; implementa prompt caching, semantic routing hacia modelos ligeros y alertas de anomalías presupuestarias.",
      en: "Instrument every retrieval and agent span with cost, latency, and quality attributes; deploy prompt caching, tiered model routing, and real-time token budget alerts.",
    },
    level: "advanced",
    estimatedMinutes: 22,
    concepts: {
      es: ["OpenTelemetry", "Prompt Caching", "Model Routing", "Unit Economics"],
      en: ["OpenTelemetry", "Prompt Caching", "Model Routing", "Unit Economics"],
    },
    tier: "cloud",
    status: "roadmap",
    targetRelease: {
      es: "ROADMAP // CLOUD",
      en: "ROADMAP // CLOUD",
    },
    modules: {
      es: [
        "Spans unificados: Retrieval + Tool + LLM",
        "Estrategias de Prompt Caching y ahorro >60%",
        "Enrutamiento dinámico entre modelos frontier y mini",
      ],
      en: [
        "Unified tracing spans across Retrieval, Tools & LLM",
        "Prefix prompt caching architectures for >60% savings",
        "Dynamic routing between frontier and compact models",
      ],
    },
  },
];
