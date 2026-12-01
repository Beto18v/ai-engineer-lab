import type { LabMetadata } from "@/content/types";

export const lab03TemperatureSoftmax: LabMetadata = {
  slug: "temperature-softmax",
  stationId: "temperature",
  trackId: "transformer",
  index: "03",
  codeTag: "03 // PREDICTION & TEMPERATURE",
  title: {
    es: "Cómo elige la siguiente palabra",
    en: "How AI picks the next word",
  },
  shortTitle: {
    es: "Predicción y Temperatura",
    en: "Prediction & Temp",
  },
  subtitle: {
    es: "La IA no sabe respuestas de memoria: calcula probabilidades para cada palabra posible y la temperatura decide cuánto riesgo toma",
    en: "AI does not recite fixed answers: it scores every possible next word and temperature decides how much risk it takes",
  },
  summary: {
    es: "Mueve el control de temperatura de 0.0 a 1.5 y observa cómo cambian las probabilidades de la siguiente palabra, la entropía y el texto generado.",
    en: "Slide temperature from 0.0 to 1.5 and watch next-word probabilities, entropy, and generated text shift in real time.",
  },
  level: "foundations",
  estimatedMinutes: 9,
  concepts: {
    es: ["Logits", "Softmax(z/T)", "Entropía de Shannon", "Perplejidad"],
    en: ["Logits", "Softmax(z/T)", "Shannon Entropy", "Perplexity"],
  },
  tier: "free",
  status: "live",
  experiments: {
    es: [
      "Fija la temperatura en 0.0 y ejecuta varias muestras para comprobar que siempre gana el mismo token.",
      "Sube la temperatura por encima de 1.0 y observa cómo la entropía aplana la curva de probabilidades.",
      "Compara las palabras candidatas del top-k entre T = 0.2 y T = 1.4 para detectar saltos creativos.",
    ],
    en: [
      "Set temperature to 0.0 and sample repeatedly to verify that the highest-logit token always wins.",
      "Raise temperature above 1.0 and watch Shannon entropy flatten the probability distribution across candidates.",
      "Compare top-k candidate probabilities between T = 0.2 and T = 1.4 to spot creative tail picks.",
    ],
  },
  mechanism: {
    simpleTitle: {
      es: "En palabras simples",
      en: "In simple words",
    },
    simpleBody: {
      es: "Un modelo de lenguaje escribe palabra por palabra apostando por cuál tiene más sentido seguir. La temperatura es como una perilla de creatividad: en 0.0 siempre elige la opción más segura; al subirla, le da oportunidad a palabras más variadas o arriesgadas.",
      en: "A language model writes one word at a time by betting on which word makes the most sense next. Temperature acts like a creativity dial: at 0.0 it always picks the safest choice; turning it up gives rarer, more surprising words a chance.",
    },
    glossary: {
      es: [
        {
          term: "Logit",
          simpleMeaning: "El puntaje bruto inicial que el modelo asigna a cada palabra candidata antes de convertirlo en porcentaje.",
          example: "\"servidor\" recibe 4.8; \"banana\" recibe -2.1.",
        },
        {
          term: "Probabilidad / Softmax",
          simpleMeaning: "La fórmula que convierte los logits en porcentajes positivos que suman exactamente 100%.",
          example: "[4.8, 3.2] se transforma en [83%, 17%].",
        },
        {
          term: "Temperatura",
          simpleMeaning: "Un ajuste que controla qué tan conservadora (0.0) o creativa/aleatoria (1.5) es la elección.",
          example: "T = 0.0 para generar JSON; T = 0.8 para lluvia de ideas.",
        },
        {
          term: "Entropía",
          simpleMeaning: "Qué tanta duda o variedad hay entre las opciones posibles en ese paso.",
          example: "Entropía baja = una ganadora clara; entropía alta = muchas empatadas.",
        },
      ],
      en: [
        {
          term: "Logit",
          simpleMeaning: "The raw initial score the model assigns to each candidate word before converting it into a percentage.",
          example: "\"server\" gets 4.8; \"banana\" gets -2.1.",
        },
        {
          term: "Probability / Softmax",
          simpleMeaning: "The formula that turns raw logits into positive percentages that add up to exactly 100%.",
          example: "[4.8, 3.2] becomes [83%, 17%].",
        },
        {
          term: "Temperature",
          simpleMeaning: "A dial that controls how safe and repeatable (0.0) or creative and random (1.5) the choice is.",
          example: "T = 0.0 for strict JSON; T = 0.8 for brainstorming.",
        },
        {
          term: "Entropy",
          simpleMeaning: "How much uncertainty or spread exists across the candidate words at this step.",
          example: "Low entropy = one clear winner; high entropy = many close contenders.",
        },
      ],
    },
    problemTitle: {
      es: "El modelo nunca elige una respuesta: emite un vector de probabilidades",
      en: "An LLM outputs a probability distribution over its vocabulary, not a single answer",
    },
    problemBody: {
      es: "Antes de emitir texto, la capa final produce logits reales z_i para todo el vocabulario. Dividir por la temperatura T antes de aplicar Softmax cambia la forma de la distribución: T cercano a 0 concentra casi toda la masa en el líder; T > 1 aplana la curva y habilita tokens improbables.",
      en: "The LM head emits raw unnormalized scores (logits) z_i across the vocabulary. Dividing logits by temperature T before Softmax reshapes entropy: T near 0 collapses mass onto the argmax candidate, while T > 1 flattens peaks and lets tail tokens get sampled.",
    },
    formulaLabel: {
      es: "Softmax Escalado por Temperatura y Entropía",
      en: "Temperature-Scaled Softmax & Entropy",
    },
    formulaText:
      "P(t_i) = exp(z_i / T) / sum_j(exp(z_j / T))   |   H = -sum(P * log2(P))",
    keyTakeaways: {
      es: [
        "T = 0.0 equivale a decodificación greedy (argmax): máxima reproducibilidad para JSON, SQL y clasificación.",
        "La entropía H mide incertidumbre en bits; la perplejidad (2^H) indica cuántos candidatos compiten efectivamente.",
        "Temperatura alta no vuelve al modelo 'más inteligente': simplemente aumenta la varianza muestral y el riesgo de alucinación.",
      ],
      en: [
        "T = 0.0 approximates greedy decoding (argmax), maximizing repeatability for structured JSON, SQL, and routing.",
        "Entropy H quantifies uncertainty in bits; perplexity (2^H) expresses the effective branching factor at each step.",
        "High temperature does not inject reasoning ability; it strictly increases sampling variance and hallucination risk.",
      ],
    },
  },
  productionBridge: {
    codeTitle: {
      es: "Perfiles de decodificación determinística según contrato de tarea",
      en: "Task-typed decoding presets for deterministic production routes",
    },
    snippets: {
      python: `from typing import Literal, TypedDict

InferenceProfile = Literal["structured_json", "grounded_rag", "ideation"]

class DecodingConfig(TypedDict):
    temperature: float
    top_p: float
    max_tokens: int

def get_decoding_config(profile: InferenceProfile) -> DecodingConfig:
    match profile:
        case "structured_json":
            return {"temperature": 0.0, "top_p": 1.0, "max_tokens": 512}
        case "grounded_rag":
            return {"temperature": 0.15, "top_p": 0.9, "max_tokens": 700}
        case "ideation":
            return {"temperature": 0.85, "top_p": 0.95, "max_tokens": 900}`,
      typescript: `export type InferenceProfile = "structured_json" | "grounded_rag" | "ideation";

export function getDecodingConfig(profile: InferenceProfile): {
  temperature: number;
  topP: number;
  maxTokens: number;
} {
  switch (profile) {
    case "structured_json":
      return { temperature: 0.0, topP: 1.0, maxTokens: 512 };
    case "grounded_rag":
      return { temperature: 0.15, topP: 0.9, maxTokens: 700 };
    case "ideation":
      return { temperature: 0.85, topP: 0.95, maxTokens: 900 };
  }
}`,
    },
    commonPitfalls: {
      es: [
        "Usar temperature = 0.7 o 1.0 en extractores de JSON o clasificadores de intención, causando fallos intermitentes difíciles de reproducir.",
        "Confiar en que temperature = 0 garantiza 100% determinismo entre distintas réplicas GPU con batching no asociativo en punto flotante.",
        "Ajustar temperature y top_p simultáneamente de forma agresiva sin medir tasa de parseo o fidelidad sobre un set de evaluación.",
      ],
      en: [
        "Leaving temperature at 0.7-1.0 for JSON extraction or tool routing, introducing flaky non-reproducible schema breaks.",
        "Assuming T = 0 guarantees bitwise determinism across distributed GPU batches with floating-point reduction variance.",
        "Tuning both temperature and top_p blindly without measuring parse success and faithfulness on an evaluation suite.",
      ],
    },
  },
};
