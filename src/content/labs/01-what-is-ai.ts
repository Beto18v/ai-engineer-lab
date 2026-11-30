import type { LabMetadata } from "@/content/types";

export const lab01WhatIsAi: LabMetadata = {
  slug: "what-is-ai",
  stationId: "intro",
  trackId: "transformer",
  index: "01",
  codeTag: "01 // AI FUNDAMENTALS",
  title: {
    es: "Qué es realmente una IA y cómo funciona",
    en: "What AI actually is and how it works",
  },
  shortTitle: {
    es: "Introducción a la IA",
    en: "AI Fundamentals",
  },
  subtitle: {
    es: "Una IA no piensa ni busca respuestas en Google: convierte texto en números y predice la siguiente pieza más probable paso a paso",
    en: "An AI does not think or search Google: it turns text into numbers and predicts the next most likely piece step by step",
  },
  summary: {
    es: "Desmonta los mitos más comunes sobre los modelos de lenguaje y observa el flujo real de 4 etapas desde que escribes un mensaje hasta que llega una respuesta segura.",
    en: "Debunk the most common myths about language models and inspect the real 4-stage pipeline from the moment you type a prompt to a safe response.",
  },
  level: "foundations",
  estimatedMinutes: 5,
  concepts: {
    es: ["Predicción", "Números", "Sin Magia"],
    en: ["Prediction", "Numbers", "No Magic"],
  },
  tier: "free",
  status: "live",
  mechanism: {
    simpleTitle: {
      es: "En palabras simples",
      en: "In simple words",
    },
    simpleBody: {
      es: "Cuando le escribes a una IA, no hay una mente ni un buscador detrás. El programa trocea tu mensaje en números, calcula qué palabra tiene más probabilidad de seguir según los patrones con los que fue entrenado, y repite ese cálculo palabra por palabra hasta completar la respuesta.",
      en: "When you message an AI, there is no mind or search engine behind it. The program slices your text into numbers, computes which word is most likely to come next based on training patterns, and repeats that calculation word by word until the reply is complete.",
    },
    glossary: {
      es: [
        {
          term: "LLM (Modelo de Lenguaje)",
          simpleMeaning: "Un programa entrenado con enormes cantidades de texto para predecir qué palabra viene después en una secuencia.",
          example: "Dado \"El cielo es de color...\", asigna alta probabilidad a \"azul\".",
        },
        {
          term: "Predicción de siguiente token",
          simpleMeaning: "El único trabajo base del modelo: elegir una pieza de texto a la vez usando probabilidades, no certezas.",
          example: "Genera una respuesta completa repitiendo este ciclo decenas de veces por segundo.",
        },
        {
          term: "Alucinación",
          simpleMeaning: "Cuando el modelo redacta con total seguridad un dato falso porque suena probable, aunque no exista en la realidad.",
          example: "Inventar un número de artículo legal o una política de reembolso inexistente.",
        },
        {
          term: "Sistema en Producción",
          simpleMeaning: "La arquitectura alrededor del modelo (búsqueda RAG, herramientas y guardrails) que lo vuelve confiable para usuarios reales.",
          example: "Un asistente que consulta primero tu base de datos y valida su salida antes de responder.",
        },
      ],
      en: [
        {
          term: "LLM (Language Model)",
          simpleMeaning: "A program trained on massive text corpora to predict which word comes next in a sequence.",
          example: "Given \"The sky is...\", it assigns high probability to \"blue\".",
        },
        {
          term: "Next-Token Prediction",
          simpleMeaning: "The model's single core job: picking one piece of text at a time using probabilities rather than certainty.",
          example: "It builds a full reply by repeating this loop dozens of times per second.",
        },
        {
          term: "Hallucination",
          simpleMeaning: "When the model confidently writes a false fact because it sounds statistically plausible.",
          example: "Inventing a legal clause number or a refund policy that does not exist.",
        },
        {
          term: "Production System",
          simpleMeaning: "The engineering layer around the model (RAG search, tools, and guardrails) that makes it reliable for real users.",
          example: "An assistant that queries your database first and validates its output before replying.",
        },
      ],
    },
    problemTitle: {
      es: "De modelo estadístico a sistema de ingeniería",
      en: "From statistical model to engineered system",
    },
    problemBody: {
      es: "Un LLM base solo optimiza verosimilitud lingüística: no distingue verdad de ficción ni conoce los datos privados de tu empresa. En producción, el modelo es apenas el motor central rodeado de tokenización, recuperación de contexto (RAG), ejecución de herramientas y guardrails determinísticos.",
      en: "A base LLM only optimizes linguistic plausibility: it cannot separate truth from fiction and has zero access to your private data. In production, the model is just the core engine surrounded by tokenization, context retrieval (RAG), tool execution, and deterministic guardrails.",
    },
    formulaLabel: {
      es: "Ciclo Autoregresivo y Pipeline de Producción",
      en: "Autoregressive Loop & Production Pipeline",
    },
    formulaText:
      "P(w_t | w_1..w_{t-1})   |   input -> guardrails -> retrieve(RAG) -> LLM -> schema_check",
    keyTakeaways: {
      es: [
        "Un LLM no consulta una base de datos interna de hechos; genera texto probable token a token.",
        "La calidad en producción depende más del contexto recuperado y las validaciones que del prompt aislado.",
        "Cada laboratorio siguiente disecciona una pieza exacta de este pipeline de ingeniería.",
      ],
      en: [
        "An LLM does not look up facts in an internal database; it generates probable text one token at a time.",
        "Production reliability depends more on retrieved context and validation layers than on prompt wording alone.",
        "Each subsequent lab dissects one exact building block of this engineering pipeline.",
      ],
    },
  },
  productionBridge: {
    codeTitle: {
      es: "Pipeline mínimo de un sistema de IA en producción",
      en: "Minimal production AI system pipeline",
    },
    language: "typescript",
    codeSnippet: `export async function runAiPipeline(userPrompt: string): Promise<string> {
  const tokens = tokenize(userPrompt);
  const safeInput = validateGuardrails(tokens);
  if (!safeInput.allowed) return safeInput.fallbackReply;

  const contextChunks = await retrieveContext(userPrompt);
  const rawCompletion = await predictNextTokens(contextChunks, userPrompt);

  return enforceOutputGuardrails(rawCompletion);
}`,
    commonPitfalls: {
      es: [
        "Tratar al modelo como una fuente de verdad infalible sin conectarlo a documentos ni validaciones.",
        "Exponer la API del modelo directo al usuario final sin filtros de entrada ni esquemas de salida.",
        "Confundir fluidez gramatical con precisión técnica o cumplimiento de reglas de negocio.",
      ],
      en: [
        "Treating the model as an infallible source of truth without grounding it in documents or checks.",
        "Exposing a raw model endpoint directly to end users without input filters or output schemas.",
        "Confusing fluent grammar with factual accuracy or business rule compliance.",
      ],
    },
  },
};
