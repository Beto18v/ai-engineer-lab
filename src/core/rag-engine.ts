export type RetrievalMode = "hybrid" | "vector" | "lexical";

export interface KnowledgeChunk {
  id: string;
  title: string;
  source: string;
  category: string;
  content: string;
  keywords: readonly string[];
}

export interface ScoredChunk {
  chunk: KnowledgeChunk;
  score: number;
  lexicalScore: number;
  vectorScore: number;
  modeUsed: RetrievalMode;
  percentage: number;
  matchedTerms: string[];
}

export interface RagRetrievalResult {
  query: string;
  mode: RetrievalMode;
  rankedChunks: ScoredChunk[];
  topChunk: ScoredChunk | null;
  augmentedPrompt: string;
}

type SparseVector = Map<string, number>;

interface ChunkLexicalIndex {
  termFreqs: Map<string, number>;
  exactTerms: Set<string>;
  identifierTerms: Set<string>;
  docLength: number;
}

interface ChunkVectorIndex {
  vector: SparseVector;
  displayTermsByNormalized: Map<string, string>;
  concepts: Set<string>;
}

const STOP_WORDS: ReadonlySet<string> = new Set([
  "a",
  "an",
  "the",
  "is",
  "are",
  "was",
  "were",
  "be",
  "do",
  "does",
  "what",
  "which",
  "how",
  "when",
  "where",
  "why",
  "who",
  "for",
  "with",
  "from",
  "into",
  "about",
  "and",
  "or",
  "of",
  "to",
  "in",
  "on",
  "at",
  "by",
  "my",
  "your",
  "el",
  "la",
  "los",
  "las",
  "un",
  "una",
  "unos",
  "unas",
  "de",
  "del",
  "en",
  "con",
  "por",
  "para",
  "sobre",
  "como",
  "cual",
  "cuales",
  "cuando",
  "donde",
  "que",
  "es",
  "son",
  "hay",
  "y",
  "o",
  "se",
  "su",
  "sus",
  "mi",
  "tu",
]);

const BILINGUAL_SYNONYM_GROUPS: ReadonlyArray<{
  concept: string;
  terms: readonly string[];
}> = [
  {
    concept: "concept:refund_policy",
    terms: [
      "refund",
      "refunds",
      "reembolso",
      "reembolsos",
      "devolucion",
      "devoluciones",
      "return",
      "returns",
      "devolver",
      "dinero",
      "money",
      "cancel",
      "cancelacion",
      "factura",
      "invoice",
      "receipt",
      "recibo",
    ],
  },
  {
    concept: "concept:shipping_sla",
    terms: [
      "shipping",
      "envio",
      "envios",
      "delivery",
      "entrega",
      "entregas",
      "express",
      "tracking",
      "rastreo",
      "seguimiento",
      "paquete",
      "package",
      "courier",
      "mensajeria",
      "internacional",
      "international",
    ],
  },
  {
    concept: "concept:warranty_support",
    terms: [
      "warranty",
      "garantia",
      "defect",
      "defecto",
      "defectuoso",
      "repair",
      "reparacion",
      "replacement",
      "reemplazo",
      "hardware",
      "soporte",
      "support",
      "ticket",
      "horario",
      "hours",
    ],
  },
  {
    concept: "concept:api_enterprise",
    terms: [
      "api",
      "rate",
      "limit",
      "limits",
      "limite",
      "limites",
      "quota",
      "cuota",
      "requests",
      "peticiones",
      "uptime",
      "disponibilidad",
      "enterprise",
      "webhook",
      "webhooks",
      "sla",
      "token",
      "tokens",
    ],
  },
  {
    concept: "concept:security_privacy",
    terms: [
      "privacy",
      "privacidad",
      "retention",
      "retencion",
      "encryption",
      "cifrado",
      "encriptacion",
      "soc2",
      "gdpr",
      "pii",
      "delete",
      "eliminar",
      "borrado",
      "datos",
      "data",
      "seguridad",
      "security",
    ],
  },
];

const TERM_TO_CONCEPT: ReadonlyMap<string, string> = (() => {
  const map = new Map<string, string>();
  for (const group of BILINGUAL_SYNONYM_GROUPS) {
    for (const term of group.terms) {
      map.set(term, group.concept);
    }
  }
  return map;
})();

const BM25_K1 = 1.2;
const BM25_B = 0.75;
const RRF_K = 60;

function stripDiacritics(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function isTechnicalIdentifier(rawToken: string): boolean {
  const hasUnderscore = rawToken.includes("_");
  const hasMixedAlphaDigit =
    /[a-zA-Z]/.test(rawToken) && /\d/.test(rawToken);
  const isUppercaseAcronym =
    rawToken.length >= 3 &&
    /^[A-Z0-9_]+$/.test(rawToken) &&
    /[A-Z]/.test(rawToken);

  return hasUnderscore || hasMixedAlphaDigit || isUppercaseAcronym;
}

function extractLexicalTokens(rawText: string): {
  tokens: string[];
  identifiers: Set<string>;
} {
  const cleaned = stripDiacritics(rawText).replace(/[^a-zA-Z0-9_\s]/g, " ");
  const rawParts = cleaned.split(/\s+/).filter((part) => part.length > 0);
  const tokens: string[] = [];
  const identifiers = new Set<string>();

  for (const rawPart of rawParts) {
    const lower = rawPart.toLowerCase();
    if (lower.length < 2 || STOP_WORDS.has(lower)) {
      continue;
    }
    tokens.push(lower);
    if (isTechnicalIdentifier(rawPart)) {
      identifiers.add(lower);
    }
  }

  return { tokens, identifiers };
}

function extractVectorTerms(rawText: string): string[] {
  const normalized = stripDiacritics(rawText)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ");
  const parts = normalized.split(/\s+/).filter((part) => part.length > 0);
  return parts.filter((part) => part.length >= 2 && !STOP_WORDS.has(part));
}

function addFeature(vector: SparseVector, key: string, weight: number): void {
  const current = vector.get(key) ?? 0;
  vector.set(key, current + weight);
}

function isSparseCodeTerm(term: string): boolean {
  return (
    term.includes("_") ||
    (/[a-z]/.test(term) && /\d/.test(term)) ||
    /^\d+$/.test(term)
  );
}

function addVectorFeatures(
  vector: SparseVector,
  terms: readonly string[],
  termWeight: number,
  trigramWeight: number,
  conceptWeight: number
): void {
  for (const term of terms) {
    const isCode = isSparseCodeTerm(term);
    const effectiveTermWeight = isCode ? termWeight * 0.2 : termWeight;
    const effectiveTrigramWeight = isCode ? trigramWeight * 0.15 : trigramWeight;

    addFeature(vector, `w:${term}`, effectiveTermWeight);

    const concept = TERM_TO_CONCEPT.get(term);
    if (concept !== undefined) {
      addFeature(vector, concept, conceptWeight);
    }

    if (term.length >= 3 && !isCode) {
      for (let i = 0; i <= term.length - 3; i += 1) {
        addFeature(vector, `tri:${term.slice(i, i + 3)}`, effectiveTrigramWeight);
      }
    }
  }
}

function buildQueryVector(query: string): {
  vector: SparseVector;
  terms: string[];
  concepts: Set<string>;
} {
  const terms = extractVectorTerms(query);
  const vector: SparseVector = new Map<string, number>();
  const concepts = new Set<string>();

  for (const term of terms) {
    const concept = TERM_TO_CONCEPT.get(term);
    if (concept !== undefined) {
      concepts.add(concept);
    }
  }

  addVectorFeatures(vector, terms, 1.2, 0.45, 2.4);
  return { vector, terms, concepts };
}

function buildChunkVectorIndex(chunk: KnowledgeChunk): ChunkVectorIndex {
  const vector: SparseVector = new Map<string, number>();
  const displayTermsByNormalized = new Map<string, string>();
  const concepts = new Set<string>();

  const registerTerms = (raw: string): string[] => {
    const meaningful = extractVectorTerms(raw);
    for (const term of meaningful) {
      if (!displayTermsByNormalized.has(term)) {
        displayTermsByNormalized.set(term, term);
      }
      const concept = TERM_TO_CONCEPT.get(term);
      if (concept !== undefined) {
        concepts.add(concept);
      }
    }
    return meaningful;
  };

  const titleTerms = registerTerms(chunk.title);
  const categoryTerms = registerTerms(chunk.category);
  const contentTerms = registerTerms(chunk.content);
  const keywordTerms = chunk.keywords.flatMap((kw) => registerTerms(kw));

  addVectorFeatures(vector, titleTerms, 1.4, 0.35, 2.0);
  addVectorFeatures(vector, categoryTerms, 1.0, 0.25, 1.5);
  addVectorFeatures(vector, keywordTerms, 1.6, 0.45, 2.4);
  addVectorFeatures(vector, contentTerms, 0.9, 0.35, 1.6);

  return { vector, displayTermsByNormalized, concepts };
}

function buildChunkLexicalIndex(chunk: KnowledgeChunk): ChunkLexicalIndex {
  const termFreqs = new Map<string, number>();
  const exactTerms = new Set<string>();
  const identifierTerms = new Set<string>();
  let docLength = 0;

  const addField = (raw: string, fieldWeight: number): void => {
    const { tokens, identifiers } = extractLexicalTokens(raw);
    docLength += tokens.length;

    for (const token of tokens) {
      exactTerms.add(token);
      termFreqs.set(token, (termFreqs.get(token) ?? 0) + fieldWeight);
    }
    for (const identifier of identifiers) {
      identifierTerms.add(identifier);
    }
  };

  addField(chunk.title, 1.6);
  addField(chunk.category, 1.0);
  addField(chunk.content, 1.0);
  for (const kw of chunk.keywords) {
    addField(kw, 2.0);
  }

  return {
    termFreqs,
    exactTerms,
    identifierTerms,
    docLength: Math.max(1, docLength),
  };
}

function computeCosineSimilarity(
  vecA: SparseVector,
  vecB: SparseVector
): number {
  if (vecA.size === 0 || vecB.size === 0) {
    return 0;
  }

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (const [key, valA] of vecA.entries()) {
    normA += valA * valA;
    const valB = vecB.get(key);
    if (valB !== undefined) {
      dot += valA * valB;
    }
  }

  for (const valB of vecB.values()) {
    normB += valB * valB;
  }

  if (normA === 0 || normB === 0) {
    return 0;
  }

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function calibrateVectorScore(rawCosine: number): number {
  if (rawCosine <= 0.01) {
    return 0.05;
  }
  const boosted = 0.08 + 0.9 * Math.min(1, Math.pow(rawCosine, 0.72) * 1.18);
  return Number(Math.min(0.98, Math.max(0.05, boosted)).toFixed(3));
}

function computeBm25RawAndCeiling(
  queryTokens: readonly string[],
  queryIdentifiers: ReadonlySet<string>,
  chunkIndices: readonly ChunkLexicalIndex[]
): { rawScores: number[]; ceiling: number } {
  if (queryTokens.length === 0 || chunkIndices.length === 0) {
    return {
      rawScores: chunkIndices.map(() => 0),
      ceiling: 1,
    };
  }

  const docCount = chunkIndices.length;
  const totalDocLen = chunkIndices.reduce(
    (sum, item) => sum + item.docLength,
    0
  );
  const avgDocLen = Math.max(1, totalDocLen / docCount);

  const uniqueQueryTerms = Array.from(new Set(queryTokens));
  let ceiling = 0;
  const termMeta = uniqueQueryTerms.map((term) => {
    let df = 0;
    let isIdentifierInCorpus = queryIdentifiers.has(term);

    for (const doc of chunkIndices) {
      if (doc.exactTerms.has(term)) {
        df += 1;
      }
      if (doc.identifierTerms.has(term)) {
        isIdentifierInCorpus = true;
      }
    }

    const idf = Math.log(1 + (docCount - df + 0.5) / (df + 0.5));
    const codeBoost = isIdentifierInCorpus ? 2.4 : 1.0;
    const idealTf = 3.2;
    ceiling += idf * codeBoost * ((idealTf * (BM25_K1 + 1)) / (idealTf + BM25_K1));

    return { term, idf, codeBoost };
  });

  const rawScores = chunkIndices.map((doc) => {
    let score = 0;
    const lengthRatio = doc.docLength / avgDocLen;
    const normFactor = BM25_K1 * (1 - BM25_B + BM25_B * lengthRatio);

    for (const { term, idf, codeBoost } of termMeta) {
      const tf = doc.termFreqs.get(term) ?? 0;
      if (tf <= 0) {
        continue;
      }
      const tfComponent = (tf * (BM25_K1 + 1)) / (tf + normFactor);
      score += idf * codeBoost * tfComponent;
    }

    return score;
  });

  return {
    rawScores,
    ceiling: Math.max(0.5, ceiling),
  };
}

function calibrateLexicalScore(rawBm25: number, ceiling: number): number {
  if (rawBm25 <= 0) {
    return 0.05;
  }
  const normalized = Math.min(1, rawBm25 / ceiling);
  const calibrated = 0.1 + 0.88 * Math.pow(normalized, 0.72);
  return Number(Math.min(0.98, Math.max(0.05, calibrated)).toFixed(3));
}

function assignCompetitionRanks(
  rawValues: readonly number[],
  chunkIds: readonly string[]
): number[] {
  const count = rawValues.length;
  const order = rawValues
    .map((raw, index) => ({ index, raw, id: chunkIds[index] }))
    .sort((a, b) => {
      if (b.raw !== a.raw) {
        return b.raw - a.raw;
      }
      return a.id.localeCompare(b.id);
    });

  const ranks = new Array<number>(count).fill(count);
  let prevRaw = -Infinity;
  let prevRank = 1;

  for (let pos = 0; pos < order.length; pos += 1) {
    const entry = order[pos];
    if (entry.raw <= 0) {
      ranks[entry.index] = count;
      continue;
    }

    const rank =
      pos > 0 && Math.abs(entry.raw - prevRaw) < 1e-9 ? prevRank : pos + 1;
    ranks[entry.index] = rank;
    prevRaw = entry.raw;
    prevRank = rank;
  }

  return ranks;
}

function calibrateHybridScore(
  rrfScore: number,
  rrfMin: number,
  rrfMax: number,
  lexicalRaw: number,
  vectorRaw: number,
  lexicalScore: number,
  vectorScore: number
): number {
  if (lexicalRaw <= 0 && vectorRaw <= 0.01) {
    return 0.05;
  }

  const normRrf =
    rrfMax > rrfMin ? Math.max(0, Math.min(1, (rrfScore - rrfMin) / (rrfMax - rrfMin))) : 1;
  const peakScore = Math.max(lexicalScore, vectorScore);
  const blended = 0.6 * normRrf + 0.4 * peakScore;
  const calibrated = 0.12 + 0.86 * blended;
  return Number(Math.min(0.98, Math.max(0.05, calibrated)).toFixed(3));
}

function collectMatchedTerms(
  mode: RetrievalMode,
  lexicalQueryTokens: readonly string[],
  chunkLexicalTerms: ReadonlySet<string>,
  vectorQueryTerms: readonly string[],
  queryConcepts: ReadonlySet<string>,
  chunkVectorTerms: ReadonlyMap<string, string>,
  chunkConcepts: ReadonlySet<string>
): string[] {
  const matched = new Set<string>();

  for (const lexTerm of lexicalQueryTokens) {
    if (chunkLexicalTerms.has(lexTerm)) {
      matched.add(lexTerm);
    }
  }

  if (mode === "lexical") {
    return Array.from(matched).slice(0, 6);
  }

  for (const qTerm of vectorQueryTerms) {
    if (chunkVectorTerms.has(qTerm)) {
      matched.add(qTerm);
      continue;
    }
    const qConcept = TERM_TO_CONCEPT.get(qTerm);
    if (qConcept !== undefined && chunkConcepts.has(qConcept)) {
      matched.add(qTerm);
      continue;
    }
    for (const cTerm of chunkVectorTerms.keys()) {
      if (
        qTerm.length >= 4 &&
        cTerm.length >= 4 &&
        (cTerm.startsWith(qTerm.slice(0, 4)) ||
          qTerm.startsWith(cTerm.slice(0, 4)))
      ) {
        matched.add(cTerm);
      }
    }
  }

  if (matched.size === 0 && queryConcepts.size > 0) {
    for (const concept of queryConcepts) {
      if (chunkConcepts.has(concept)) {
        matched.add(concept.replace("concept:", ""));
      }
    }
  }

  return Array.from(matched).slice(0, 6);
}

function formatAugmentedPrompt(
  query: string,
  topChunk: ScoredChunk | null,
  mode: RetrievalMode
): string {
  const cleanQuery = query.trim();
  const modeHeader = `[RETRIEVAL_MODE=${mode.toUpperCase()}]`;

  if (topChunk === null) {
    return [
      "[SYSTEM]",
      modeHeader,
      "Answer strictly from verified knowledge chunks. If no context is available, refuse to fabricate policy numbers.",
      "",
      "[RETRIEVED_CONTEXT none]",
      "No matching chunks found in retrieval index.",
      "",
      "[USER_QUERY]",
      cleanQuery,
    ].join("\n");
  }

  return [
    "[SYSTEM]",
    modeHeader,
    "Answer strictly using the retrieved context below. Cite chunk_id. Never invent figures not present in the context.",
    "",
    `[RETRIEVED_CONTEXT chunk_id="${topChunk.chunk.id}" score="${topChunk.score.toFixed(2)}" source="${topChunk.chunk.source}"]`,
    topChunk.chunk.content,
    "",
    "[USER_QUERY]",
    cleanQuery,
  ].join("\n");
}

/**
 * Retrieves and ranks knowledge chunks using Lexical BM25, Dense Vector Cosine,
 * or Hybrid Reciprocal Rank Fusion (RRF).
 */
export function retrieveContextChunks(
  query: string,
  chunks: readonly KnowledgeChunk[],
  topK: number = 3,
  mode: RetrievalMode = "hybrid"
): RagRetrievalResult {
  if (chunks.length === 0) {
    return {
      query,
      mode,
      rankedChunks: [],
      topChunk: null,
      augmentedPrompt: formatAugmentedPrompt(query, null, mode),
    };
  }

  const { tokens: lexicalQueryTokens, identifiers: queryIdentifiers } =
    extractLexicalTokens(query);
  const {
    vector: queryVector,
    terms: vectorQueryTerms,
    concepts: queryConcepts,
  } = buildQueryVector(query);

  const lexicalIndices = chunks.map((chunk) => buildChunkLexicalIndex(chunk));
  const vectorIndices = chunks.map((chunk) => buildChunkVectorIndex(chunk));
  const chunkIds = chunks.map((chunk) => chunk.id);

  const { rawScores: lexicalRawScores, ceiling: bm25Ceiling } =
    computeBm25RawAndCeiling(
      lexicalQueryTokens,
      queryIdentifiers,
      lexicalIndices
    );

  const vectorRawScores = vectorIndices.map((index) =>
    computeCosineSimilarity(queryVector, index.vector)
  );

  const lexicalRanks = assignCompetitionRanks(lexicalRawScores, chunkIds);
  const vectorRanks = assignCompetitionRanks(vectorRawScores, chunkIds);

  const chunkCount = chunks.length;
  const rrfMax = 2 / (RRF_K + 1);
  const rrfMin = 2 / (RRF_K + chunkCount);

  const scoredEntries = chunks.map((chunk, idx) => {
    const lexicalRaw = lexicalRawScores[idx];
    const vectorRaw = vectorRawScores[idx];
    const lexicalScore = calibrateLexicalScore(lexicalRaw, bm25Ceiling);
    const vectorScore = calibrateVectorScore(vectorRaw);
    const rrfScore =
      1 / (RRF_K + lexicalRanks[idx]) + 1 / (RRF_K + vectorRanks[idx]);

    const hybridScore = calibrateHybridScore(
      rrfScore,
      rrfMin,
      rrfMax,
      lexicalRaw,
      vectorRaw,
      lexicalScore,
      vectorScore
    );

    const score =
      mode === "lexical"
        ? lexicalScore
        : mode === "vector"
          ? vectorScore
          : hybridScore;

    const matchedTerms = collectMatchedTerms(
      mode,
      lexicalQueryTokens,
      lexicalIndices[idx].exactTerms,
      vectorQueryTerms,
      queryConcepts,
      vectorIndices[idx].displayTermsByNormalized,
      vectorIndices[idx].concepts
    );

    const hasMatch =
      mode === "lexical"
        ? lexicalRaw > 0
        : mode === "vector"
          ? vectorRaw > 0.01
          : lexicalRaw > 0 || vectorRaw > 0.01;

    return {
      scored: {
        chunk,
        score,
        lexicalScore,
        vectorScore,
        modeUsed: mode,
        percentage: Math.round(score * 100),
        matchedTerms,
      } satisfies ScoredChunk,
      rrfScore,
      hasMatch,
    };
  });

  const sorted = [...scoredEntries]
    .sort((a, b) => {
      if (a.hasMatch !== b.hasMatch) {
        return a.hasMatch ? -1 : 1;
      }
      if (mode === "hybrid" && Math.abs(b.rrfScore - a.rrfScore) > 1e-9) {
        return b.rrfScore - a.rrfScore;
      }
      if (b.scored.score !== a.scored.score) {
        return b.scored.score - a.scored.score;
      }
      if (b.scored.matchedTerms.length !== a.scored.matchedTerms.length) {
        return b.scored.matchedTerms.length - a.scored.matchedTerms.length;
      }
      return a.scored.chunk.id.localeCompare(b.scored.chunk.id);
    })
    .map((entry) => entry.scored);

  const safeTopK = Math.max(1, Math.min(chunks.length, Math.floor(topK)));
  const rankedChunks = sorted.slice(0, safeTopK);
  const topChunk = rankedChunks[0] ?? null;

  return {
    query,
    mode,
    rankedChunks,
    topChunk,
    augmentedPrompt: formatAugmentedPrompt(query, topChunk, mode),
  };
}
