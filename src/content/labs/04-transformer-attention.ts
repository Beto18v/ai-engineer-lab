import type { LabMetadata } from "@/content/types";

export const lab04TransformerAttention: LabMetadata = {
  slug: "transformer-attention",
  stationId: "attention",
  trackId: "transformer",
  index: "04",
  codeTag: "04 // TRANSFORMER ATTENTION",
  title: {
    es: "Cómo entiende el contexto (Atención)",
    en: "How AI understands context (Attention)",
  },
  shortTitle: {
    es: "Atención y Contexto",
    en: "Attention & Context",
  },
  subtitle: {
    es: "Una misma palabra cambia de significado según las palabras vecinas; la atención conecta cada pieza con su contexto clave",
    en: "The same word changes meaning depending on surrounding words; attention links each token to its key context",
  },
  summary: {
    es: "Haz clic en palabras ambiguas como 'banco' y observa qué pistas de la frase consulta la IA para decidir si habla de un río o de dinero.",
    en: "Click ambiguous words like 'bank' and watch which clues in the sentence the AI inspects to tell a river bank from a financial bank.",
  },
  level: "intermediate",
  estimatedMinutes: 12,
  concepts: {
    es: ["Query / Key / Value", "Scaled Dot-Product", "Causal Mask", "Correferencia"],
    en: ["Query / Key / Value", "Scaled Dot-Product", "Causal Mask", "Coreference"],
  },
  tier: "free",
  status: "live",
  mechanism: {
    simpleTitle: {
      es: "En palabras simples",
      en: "In simple words",
    },
    simpleBody: {
      es: "Cuando lees 'fui al banco a depositar', sabes al instante que no hablas de sentarte en un parque porque la palabra 'depositar' te da la pista. La autoatención hace exactamente eso: cada palabra mira a las demás palabras de la frase para aclarar su significado antes de responder.",
      en: "When you read 'I went to the bank to deposit cash', you immediately know it is not a river bank because 'deposit' gives you the clue. Self-attention does the exact same thing: every word looks at the other words in the sentence to clarify its meaning.",
    },
    glossary: {
      es: [
        {
          term: "Self-Attention",
          simpleMeaning: "El mecanismo por el cual cada palabra de una frase reparte su atención entre las demás palabras para entender el contexto.",
          example: "\"ella\" se conecta con \"María\" para saber a quién se refiere.",
        },
        {
          term: "Query / Key / Value",
          simpleMeaning: "Tres roles por palabra: Query (qué busco), Key (qué pista ofrezco) y Value (qué significado aporto si me eligen).",
          example: "\"banco\" (Query) busca pistas y \"río\" (Key) responde con fuerza.",
        },
        {
          term: "Máscara Causal",
          simpleMeaning: "Una regla que impide al modelo hacer trampa leyendo palabras futuras que todavía no ha escrito.",
          example: "Al predecir la palabra 4, solo puede mirar las palabras 1, 2 y 3.",
        },
        {
          term: "Desambiguación",
          simpleMeaning: "Resolver el significado exacto de una palabra que tiene varios sentidos distintos.",
          example: "Distinguir \"banco\" financiero de \"banco\" de parque o de río.",
        },
      ],
      en: [
        {
          term: "Self-Attention",
          simpleMeaning: "The mechanism where each word in a sentence distributes focus across other words to understand context.",
          example: "\"it\" links back to \"server\" to know what crashed.",
        },
        {
          term: "Query / Key / Value",
          simpleMeaning: "Three roles per token: Query (what I seek), Key (what clue I advertise), and Value (what meaning I pass along).",
          example: "\"bank\" (Query) searches for clues and \"river\" (Key) matches strongly.",
        },
        {
          term: "Causal Mask",
          simpleMeaning: "A rule blocking the model from peeking ahead at future words it has not generated yet.",
          example: "When predicting word 4, it can only inspect words 1, 2, and 3.",
        },
        {
          term: "Disambiguation",
          simpleMeaning: "Resolving the exact meaning of a word that has multiple unrelated definitions.",
          example: "Telling a financial \"bank\" apart from a river \"bank\".",
        },
      ],
    },
    problemTitle: {
      es: "Un embedding estático no distingue 'banco' de río de 'banco' financiero",
      en: "Static token embeddings cannot distinguish a river bank from a financial bank",
    },
    problemBody: {
      es: "El bloque de autoatención proyecta cada token en tres vectores: Query (qué busca), Key (qué ofrece) y Value (qué información aporta). El producto punto Q_i · K_j dividido entre sqrt(d_k) mide afinidad contextual, y Softmax convierte esas puntuaciones en pesos que mezclan los Values.",
      en: "Self-attention projects each token into Query (what it seeks), Key (what it advertises), and Value (payload to blend). The scaled dot product (Q_i · K_j) / sqrt(d_k) measures pairwise relevance, and Softmax normalizes unmasked scores into weights that aggregate contextualized Values.",
    },
    formulaLabel: {
      es: "Atención por Producto Punto Escalado",
      en: "Scaled Dot-Product Attention",
    },
    formulaText:
      "Attention(Q, K, V) = softmax((Q * K^T) / sqrt(d_k) + M) * V",
    keyTakeaways: {
      es: [
        "Dividir por sqrt(d_k) evita que productos punto grandes saturen Softmax hacia gradientes nulos o distribuciones colapsadas.",
        "La máscara causal M fija -Infinity cuando j > i para impedir que el modelo lea tokens futuros durante generación autoregresiva.",
        "Complejidad O(N^2) en longitud de secuencia N: duplicar el prompt cuadruplica las comparaciones de atención.",
      ],
      en: [
        "Scaling by 1 / sqrt(d_k) prevents large dot-product variance from collapsing Softmax into near-zero gradients.",
        "Causal masking sets future positions (j > i) to -Infinity so autoregressive decoders cannot leak future tokens.",
        "Attention memory and compute scale O(N^2) with sequence length N, motivating KV caching and sliding/sparse windows.",
      ],
    },
  },
  productionBridge: {
    codeTitle: {
      es: "Núcleo de atención escalada con máscara causal explícita",
      en: "Scaled dot-product kernel with explicit causal mask",
    },
    language: "typescript",
    codeSnippet: `export function scaledDotAttentionRow(
  query: readonly number[],
  keys: readonly (readonly number[])[],
  queryIdx: number,
  causal: boolean
): number[] {
  const scale = Math.sqrt(query.length);
  const scores = keys.map((key, keyIdx) => {
    if (causal && keyIdx > queryIdx) return -Infinity;
    const dot = query.reduce((acc, q, d) => acc + q * key[d], 0);
    return dot / scale;
  });

  const maxScore = Math.max(...scores.filter(Number.isFinite));
  const exps = scores.map((s) => (Number.isFinite(s) ? Math.exp(s - maxScore) : 0));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}`,
    commonPitfalls: {
      es: [
        "Olvidar el costo cuadrático O(N^2) al inyectar historial completo sin resumen, disparando la latencia Time-To-First-Token.",
        "Colocar instrucciones críticas en medio de prompts enormes ('lost in the middle'), donde la atención decae frente al inicio y final.",
        "Romper el prefijo del KV-Cache al insertar timestamps dinámicos al inicio del system prompt en cada request.",
      ],
      en: [
        "Ignoring quadratic O(N^2) attention prefill cost on bloated histories, degrading Time-To-First-Token latency.",
        "Burying critical formatting rules in the middle of long contexts where attention weights decay ('lost in the middle').",
        "Invalidating server-side KV-cache hits by placing volatile timestamps or user IDs at the very top of the system prompt.",
      ],
    },
  },
};
