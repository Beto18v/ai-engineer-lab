import type { LabMetadata } from "@/content/types";

export const lab05SearchAndRag: LabMetadata = {
  slug: "search-and-rag",
  stationId: "rag",
  trackId: "search-agents",
  index: "05",
  codeTag: "05 // SEARCH & RAG",
  title: {
    es: "Por qué inventa datos y cómo darle memoria (RAG)",
    en: "Why AI hallucinates and how RAG gives it memory",
  },
  shortTitle: {
    es: "Búsqueda y RAG",
    en: "Search & RAG",
  },
  subtitle: {
    es: "Sin documentos reales, la IA rellena vacíos inventando cifras; con RAG busca el dato exacto antes de responder",
    en: "Without real documents, AI fills gaps by guessing numbers; with RAG it searches the exact fact before answering",
  },
  summary: {
    es: "Apaga y enciende la base de conocimiento para ver cómo deja de inventar políticas, y compara búsqueda exacta (BM25), por significado (Vectores) e Híbrida.",
    en: "Toggle the knowledge base off and on to see how hallucinations stop, and compare exact search (BM25), meaning search (Vectors), and Hybrid search.",
  },
  level: "intermediate",
  estimatedMinutes: 14,
  concepts: {
    es: ["BM25 Léxico", "Embeddings Coseno", "Hybrid RRF", "Grounding"],
    en: ["Lexical BM25", "Cosine Embeddings", "Hybrid RRF", "Grounding"],
  },
  tier: "free",
  status: "live",
  experiments: {
    es: [
      "Desactiva la base de conocimiento para ver cómo el modelo inventa cifras de reembolso sin respaldo.",
      "Busca un código exacto como ERR_409 en modo BM25 y compáralo frente a búsqueda solo vectorial.",
      "Prueba una consulta con sinónimos en modo Híbrido RRF para observar cómo combina ambos rankings.",
    ],
    en: [
      "Turn off the knowledge base to watch the model fabricate refund numbers without any grounded source.",
      "Query an exact code like ERR_409 under BM25 mode and compare its recall against vector-only search.",
      "Run a paraphrased query in Hybrid RRF mode to see how it fuses lexical and semantic rankings.",
    ],
  },
  mechanism: {
    simpleTitle: {
      es: "En palabras simples",
      en: "In simple words",
    },
    simpleBody: {
      es: "Cuando le preguntas por políticas de tu empresa que nunca vio en su entrenamiento, la IA no dice 'no sé': improvisa una respuesta que suena convincente pero es falsa (alucinación). RAG soluciona esto dándole un buscador para leer primero tus documentos reales y responder solo con esa evidencia.",
      en: "When you ask about company policies the AI never saw during training, it rarely says 'I don't know': it improvises a confident-sounding but false answer (hallucination). RAG fixes this by giving it a search engine to read your real documents first and answer strictly from that evidence.",
    },
    glossary: {
      es: [
        {
          term: "Alucinación",
          simpleMeaning: "Cuando la IA inventa un dato, fecha o regla con total seguridad porque intenta completar un patrón sin tener la fuente.",
          example: "Decir 'tienes 30 días de reembolso' cuando la política real dice 14.",
        },
        {
          term: "RAG",
          simpleMeaning: "Retrieval-Augmented Generation: buscar información real en tus documentos e incluirla en el prompt antes de que el modelo responda.",
          example: "Buscar el manual de soporte y pegarlo como contexto.",
        },
        {
          term: "BM25 (Búsqueda exacta)",
          simpleMeaning: "Buscador clásico por coincidencia de palabras y códigos literales.",
          example: "Encuentra códigos exactos como ERR_409 o HMAC al instante.",
        },
        {
          term: "Búsqueda Vectorial",
          simpleMeaning: "Buscador por significado: encuentra documentos aunque el usuario use sinónimos o palabras distintas.",
          example: "Relaciona 'dinero de vuelta' con el documento de 'reembolsos'.",
        },
      ],
      en: [
        {
          term: "Hallucination",
          simpleMeaning: "When the AI invents a fact, date, or rule with full confidence because it predicts plausible text without checking a source.",
          example: "Claiming '30-day refunds' when the real policy says 14 days.",
        },
        {
          term: "RAG",
          simpleMeaning: "Retrieval-Augmented Generation: searching real documents and pasting the relevant excerpt into the prompt before answering.",
          example: "Fetching the support policy paragraph before generating a reply.",
        },
        {
          term: "BM25 (Exact Search)",
          simpleMeaning: "Classic keyword search that matches literal words, identifiers, and error codes.",
          example: "Finds exact codes like ERR_409 or HMAC reliably.",
        },
        {
          term: "Vector Search",
          simpleMeaning: "Meaning-based search that finds relevant documents even when the user uses synonyms or different phrasing.",
          example: "Matches 'money back' to the 'refund policy' document.",
        },
      ],
    },
    problemTitle: {
      es: "Ni los embeddings solos ni las palabras clave solas resuelven todas las consultas",
      en: "Neither dense vectors nor keyword search alone covers real-world retrieval",
    },
    problemBody: {
      es: "BM25 captura con precisión códigos exactos como ERR_409 o HMAC mediante frecuencia inversa de documento (IDF), pero falla cuando el usuario parafrasea ('dinero de vuelta' vs 'reembolso'). Los embeddings capturan semántica y sinónimos, pero diluyen identificadores raros. Hybrid RRF fusiona ambos rankings sin depender de escalas incompatibles.",
      en: "BM25 excels at exact rare tokens like ERR_409 or HMAC via IDF weighting, yet returns zero matches on paraphrases ('money back' vs 'refund'). Dense vectors capture semantic similarity across phrasing, yet blur exact error codes. Reciprocal Rank Fusion merges both ranked lists cleanly without calibrating incompatible raw scores.",
    },
    formulaLabel: {
      es: "Fusión por Rango Recíproco (RRF)",
      en: "Reciprocal Rank Fusion (RRF)",
    },
    formulaText:
      "RRF(d) = 1 / (60 + rank_BM25(d)) + 1 / (60 + rank_Vector(d))",
    keyTakeaways: {
      es: [
        "RRF usa posiciones de ranking en lugar de puntajes crudos, evitando normalizaciones frágiles entre BM25 no acotado y coseno [0,1].",
        "Cuando la base de conocimiento está desconectada o recupera chunks irrelevantes, el LLM rellena vacíos con datos plausibles pero falsos.",
        "Los prompts RAG robustos exigen citar chunk_id y declarar ausencia de evidencia cuando el score cae bajo umbral.",
      ],
      en: [
        "RRF combines rank positions rather than raw scores, sidestepping brittle normalization between unbounded BM25 and cosine similarity.",
        "Without grounded chunks—or when retrieval ranks wrong documents—the generator hallucinates confident, plausible numbers.",
        "Production RAG prompts enforce chunk citations and explicit abstention when top retrieval score falls below a calibrated floor.",
      ],
    },
  },
  productionBridge: {
    codeTitle: {
      es: "Fusión híbrida RRF en paralelo con umbral mínimo de evidencia",
      en: "Parallel hybrid RRF retriever with minimum evidence gate",
    },
    snippets: {
      python: `from collections.abc import Sequence

def fuse_hybrid_ranks(
    lexical_ids: Sequence[str],
    vector_ids: Sequence[str],
    k: int = 60,
) -> list[tuple[str, float]]:
    scores: dict[str, float] = {}
    for idx, doc_id in enumerate(lexical_ids):
        scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + idx + 1)
    for idx, doc_id in enumerate(vector_ids):
        scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + idx + 1)

    return sorted(scores.items(), key=lambda item: item[1], reverse=True)`,
      typescript: `export function fuseHybridRanks(
  lexicalIds: readonly string[],
  vectorIds: readonly string[],
  k = 60
): Array<{ id: string; rrfScore: number }> {
  const scores = new Map<string, number>();
  lexicalIds.forEach((id, idx) => {
    scores.set(id, (scores.get(id) ?? 0) + 1 / (k + idx + 1));
  });
  vectorIds.forEach((id, idx) => {
    scores.set(id, (scores.get(id) ?? 0) + 1 / (k + idx + 1));
  });
  return Array.from(scores.entries())
    .map(([id, rrfScore]) => ({ id, rrfScore }))
    .sort((a, b) => b.rrfScore - a.rrfScore);
}`,
    },
    commonPitfalls: {
      es: [
        "Cortar PDFs o manuales por tamaño fijo de caracteres rompiendo tablas, cláusulas o títulos de contexto.",
        "Desplegar RAG puramente vectorial sin índice léxico, fallando en SKUs, códigos de error, nombres propios o cláusulas legales.",
        "Inyectar top-20 chunks sin re-ranking ni control de umbral, saturando el contexto con ruido contradictorio.",
      ],
      en: [
        "Using naive fixed-character chunking that splits headings away from tables, policy exceptions, and numerical limits.",
        "Shipping vector-only retrieval without BM25/FTS fallback, causing silent failures on SKUs, error codes, and exact acronyms.",
        "Stuffing top-20 noisy chunks into the prompt without reranking or score thresholds, degrading faithfulness.",
      ],
    },
  },
};
