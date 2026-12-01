import type { LabMetadata } from "@/content/types";

export const lab02TokensEmbeddings: LabMetadata = {
  slug: "tokens-embeddings",
  stationId: "tokens",
  trackId: "transformer",
  index: "02",
  codeTag: "02 // TOKENS & EMBEDDINGS",
  title: {
    es: "Cómo la IA convierte palabras en números",
    en: "How AI turns words into numbers",
  },
  shortTitle: {
    es: "Tokens y Números",
    en: "Tokens & Numbers",
  },
  subtitle: {
    es: "Antes de pensar o responder, el modelo parte tu texto en piezas numeradas y las ubica en un mapa de significado",
    en: "Before thinking or replying, the model splits your text into numbered pieces and places them on a meaning map",
  },
  summary: {
    es: "Escribe cualquier frase y mira en vivo cómo la IA la divide en subpalabras (tokens), le asigna IDs numéricos y calcula su posición en el espacio semántico.",
    en: "Type any sentence and watch live how the AI splits it into subwords (tokens), assigns numeric IDs, and plots its position in semantic space.",
  },
  level: "foundations",
  estimatedMinutes: 8,
  concepts: {
    es: ["BPE Subwords", "UTF-8 Bytes", "Embeddings", "Similitud Coseno"],
    en: ["BPE Subwords", "UTF-8 Bytes", "Embeddings", "Cosine Similarity"],
  },
  tier: "free",
  status: "live",
  experiments: {
    es: [
      "Escribe una palabra técnica larga o identificador de código (ej. get_user_tokens) para ver cómo se divide en subpalabras.",
      "Compara el conteo de tokens entre código fuente y lenguaje natural para medir su impacto en costo.",
      "Prueba pares de conceptos cercanos y lejanos en el mapa 2D para contrastar su similitud coseno.",
    ],
    en: [
      "Type a long technical term or code identifier (e.g., get_user_tokens) to see how it splits into subwords.",
      "Compare token counts between source code and natural language to measure the impact on context cost.",
      "Test closely related and unrelated concept pairs on the 2D map to contrast their cosine similarity.",
    ],
  },
  mechanism: {
    simpleTitle: {
      es: "En palabras simples",
      en: "In simple words",
    },
    simpleBody: {
      es: "Una IA no lee letras ni palabras completas como nosotros: primero recorta tu frase en piezas frecuentes llamadas tokens y le da un número a cada pieza. Luego convierte esos números en coordenadas dentro de un mapa donde las ideas parecidas viven cerca.",
      en: "An AI does not read letters or whole words the way we do: it first slices your sentence into common pieces called tokens and gives each piece a number. Then it turns those numbers into coordinates on a map where similar ideas live close together.",
    },
    glossary: {
      es: [
        {
          term: "Token",
          simpleMeaning: "Una pieza de texto (una palabra común, parte de una palabra larga o un signo) que la IA procesa como unidad mínima.",
          example: "\"computadora\" puede dividirse en [\"comput\", \"adora\"].",
        },
        {
          term: "ID numérico",
          simpleMeaning: "El número único en el diccionario del modelo que representa a cada token.",
          example: "\"hola\" -> ID 15496.",
        },
        {
          term: "Embedding",
          simpleMeaning: "Una lista de números que funciona como coordenada GPS del significado de un texto.",
          example: "\"perro\" y \"gato\" quedan cerca; \"factura\" queda lejos.",
        },
        {
          term: "Similitud Coseno",
          simpleMeaning: "Una medida de qué tan parecida es la dirección de dos embeddings en el mapa de significado.",
          example: "0.95 significa ideas muy cercanas; 0.10 significa temas distintos.",
        },
      ],
      en: [
        {
          term: "Token",
          simpleMeaning: "A piece of text (a common word, part of a longer word, or punctuation) that the AI processes as its smallest unit.",
          example: "\"unbelievable\" may split into [\"un\", \"believ\", \"able\"].",
        },
        {
          term: "Numeric ID",
          simpleMeaning: "The unique number in the model's dictionary that represents each token.",
          example: "\"hello\" -> ID 15496.",
        },
        {
          term: "Embedding",
          simpleMeaning: "A list of numbers acting like GPS coordinates for the meaning of a piece of text.",
          example: "\"dog\" and \"cat\" sit close together; \"invoice\" sits far away.",
        },
        {
          term: "Cosine Similarity",
          simpleMeaning: "A score measuring how closely two embeddings point in the same direction on the meaning map.",
          example: "0.95 means closely related ideas; 0.10 means unrelated topics.",
        },
      ],
    },
    problemTitle: {
      es: "Los modelos no operan sobre caracteres ni palabras enteras",
      en: "Transformers never process raw characters or whole words directly",
    },
    problemBody: {
      es: "El vocabulario de un LLM (50k a 128k entradas) equilibra compresión y cobertura mediante Byte-Pair Encoding. Palabras frecuentes ocupan un único token; términos técnicos, código o español con tildes pueden dividirse en múltiples subtokens, duplicando costo, latencia y consumo de ventana de contexto.",
      en: "An LLM vocabulary (50k-128k entries) balances compression against coverage via Byte-Pair Encoding. Frequent English roots map to one token, whereas rare identifiers, numbers, and non-English morphology split into multiple subtokens, directly multiplying latency, context usage, and billing.",
    },
    formulaLabel: {
      es: "Proyección de Entrada y Cercanía Vectorial",
      en: "Embedding Lookup & Cosine Proximity",
    },
    formulaText:
      "E(x) = W_E[BPE(x)] + PE(pos)   |   cos(u, v) = (u . v) / (||u|| * ||v||)",
    keyTakeaways: {
      es: [
        "Cada token entra como un índice discreto que selecciona una fila densa en la matriz de embeddings W_E.",
        "Los idiomas distintos al inglés y los JSON verbosos suelen generar entre 1.3x y 2.2x más tokens por carácter.",
        "El significado vive en la dirección del vector, no en el número entero del ID de token.",
      ],
      en: [
        "Each token ID indexes a dense row vector inside the learned embedding matrix W_E.",
        "Non-English text, accented characters, and verbose JSON payloads expand token counts by 1.3x to 2.2x.",
        "Semantic similarity resides in vector orientation (cosine angle), not in integer token IDs.",
      ],
    },
  },
  productionBridge: {
    codeTitle: {
      es: "Presupuesto estricto de ventana de contexto antes de inferencia",
      en: "Pre-flight context window budget guard in TypeScript",
    },
    snippets: {
      python: `import math

def assert_token_budget(
    system_prompt: str,
    user_input: str,
    max_context_tokens: int = 8192,
    reserved_output_tokens: int = 1024,
) -> dict[str, int]:
    # UTF-8 conservative estimator (~3.4 chars/token multilingual)
    total_chars = len(system_prompt) + len(user_input)
    estimated_input_tokens = math.ceil(total_chars / 3.4)
    limit = max_context_tokens - reserved_output_tokens

    if estimated_input_tokens > limit:
        raise ValueError(f"CONTEXT_OVERFLOW: {estimated_input_tokens} > {limit}")
    return {
        "estimated_input_tokens": estimated_input_tokens,
        "remaining_budget": limit - estimated_input_tokens,
    }`,
      typescript: `export function assertTokenBudget(
  systemPrompt: string,
  userInput: string,
  maxContextTokens = 8192,
  reservedOutputTokens = 1024
): { estimatedInputTokens: number; remainingBudget: number } {
  // UTF-8 byte-aware conservative estimator (~3.4 chars/token multilingual)
  const totalChars = systemPrompt.length + userInput.length;
  const estimatedInputTokens = Math.ceil(totalChars / 3.4);
  const limit = maxContextTokens - reservedOutputTokens;

  if (estimatedInputTokens > limit) {
    throw new Error(\`CONTEXT_OVERFLOW: \${estimatedInputTokens} > \${limit}\`);
  }
  return { estimatedInputTokens, remainingBudget: limit - estimatedInputTokens };
}`,
    },
    commonPitfalls: {
      es: [
        "Contar palabras con split(' ') en lugar de tokens reales y truncar silenciosamente el final de instrucciones críticas.",
        "Pasar UUIDs, hashes base64 o XML sin compactar que consumen miles de tokens de baja señal semántica.",
        "Asumir igual costo entre inglés y español cuando las tarifas de API cobran por token generado y leído.",
      ],
      en: [
        "Estimating context size via word count instead of BPE tokens and silently truncating critical system constraints.",
        "Injecting raw UUIDs, base64 blobs, or verbose whitespace that burn context tokens without semantic signal.",
        "Ignoring multilingual tokenization inflation when budgeting input/output costs and latency SLAs.",
      ],
    },
  },
};
