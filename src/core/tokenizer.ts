export type TokenCategory = "word" | "subword" | "punctuation" | "number";

export type TokenColorSlot = 0 | 1 | 2 | 3 | 4 | 5;

export type SemanticClusterId =
  | "ai_core"
  | "language_context"
  | "tools_infra"
  | "business_policy";

export interface TokenUnit {
  id: number;
  text: string;
  displayText: string;
  rawLength: number;
  byteLength: number;
  category: TokenCategory;
  colorSlot: TokenColorSlot;
  x: number;
  y: number;
}

export interface TokenizationResult {
  input: string;
  tokens: TokenUnit[];
  tokenCount: number;
  characterCount: number;
  byteCount: number;
  wordCount: number;
  avgCharsPerToken: number;
}

export interface SemanticPoint {
  id: string;
  label: string;
  cluster: SemanticClusterId;
  x: number;
  y: number;
}

export interface SemanticNeighbor {
  point: SemanticPoint;
  distance: number;
  similarity: number;
}

export interface SemanticProjectionResult {
  anchors: SemanticPoint[];
  queryPoint: SemanticPoint;
  nearestNeighbors: SemanticNeighbor[];
}

interface SemanticAnchorBlueprint {
  id: string;
  cluster: SemanticClusterId;
  x: number;
  y: number;
  labels: {
    es: string;
    en: string;
  };
}

interface RawLexeme {
  text: string;
  kind: "word" | "number" | "punctuation";
}

interface ClusterCoordinate {
  x: number;
  y: number;
  weight: number;
}

const KNOWN_COMPLETE_WORDS: ReadonlySet<string> = new Set([
  "ai",
  "ia",
  "llm",
  "llms",
  "rag",
  "api",
  "apis",
  "json",
  "cpu",
  "gpu",
  "sdk",
  "sla",
  "pii",
  "sql",
  "url",
  "http",
  "hola",
  "hello",
  "world",
  "mundo",
  "text",
  "texto",
  "word",
  "words",
  "token",
  "tokens",
  "model",
  "models",
  "modelo",
  "modelos",
  "agent",
  "agents",
  "agente",
  "agentes",
  "prompt",
  "prompts",
  "vector",
  "vectors",
  "chunk",
  "chunks",
  "query",
  "datos",
  "data",
  "tool",
  "tools",
  "cache",
  "code",
  "codigo",
  "código",
  "user",
  "users",
  "order",
  "orden",
  "pedido",
  "policy",
  "rule",
  "rules",
  "regla",
  "reglas",
  "guard",
  "score",
  "logit",
  "logits",
  "weight",
  "weights",
  "peso",
  "pesos",
  "step",
  "steps",
  "paso",
  "pasos",
  "loop",
  "bucle",
  "check",
  "pass",
  "block",
  "error",
  "chat",
  "bot",
  "cloud",
  "edge",
  "stack",
  "build",
  "test",
  "tests",
  "search",
  "buscar",
  "refund",
  "envio",
  "envío",
  "precio",
  "price",
  "plan",
  "clave",
  "admin",
  "risk",
  "riesgo",
  "schema",
  "estado",
  "status",
  "output",
  "input",
  "system",
  "memory",
  "stream",
  "neural",
]);

const KNOWN_ROOTS: readonly string[] = [
  "transform",
  "hallucin",
  "determin",
  "generat",
  "alucin",
  "predict",
  "context",
  "recuper",
  "automat",
  "guardrail",
  "inject",
  "inyect",
  "embed",
  "token",
  "model",
  "agent",
  "prompt",
  "vector",
  "semant",
  "temper",
  "softm",
  "entrop",
  "perplex",
  "reason",
  "razon",
  "observ",
  "execut",
  "ejecut",
  "calend",
  "reembols",
  "politic",
  "polític",
  "secur",
  "segur",
  "valid",
  "respon",
  "compl",
  "laten",
  "produ",
  "ingen",
  "engin",
  "labor",
  "sistem",
  "system",
  "client",
  "usuari",
  "archiv",
  "docum",
  "memor",
  "neural",
  "neuron",
  "atten",
  "atenc",
  "probab",
];

const SUFFIXES: readonly string[] = [
  "ación",
  "acion",
  "mente",
  "ción",
  "cion",
  "tion",
  "izer",
  "able",
  "ing",
  "ado",
  "ido",
  "al",
  "ly",
];

const SEMANTIC_ANCHORS: readonly SemanticAnchorBlueprint[] = [
  {
    id: "anchor-transformer",
    cluster: "ai_core",
    x: 18,
    y: 20,
    labels: { es: "Transformador", en: "Transformer" },
  },
  {
    id: "anchor-embeddings",
    cluster: "ai_core",
    x: 31,
    y: 18,
    labels: { es: "Embeddings", en: "Embeddings" },
  },
  {
    id: "anchor-softmax",
    cluster: "ai_core",
    x: 16,
    y: 33,
    labels: { es: "Softmax / Logits", en: "Softmax / Logits" },
  },
  {
    id: "anchor-tokens",
    cluster: "ai_core",
    x: 33,
    y: 32,
    labels: { es: "Tokens / Subwords", en: "Tokens / Subwords" },
  },
  {
    id: "anchor-prompt",
    cluster: "language_context",
    x: 67,
    y: 19,
    labels: { es: "Prompt", en: "Prompt" },
  },
  {
    id: "anchor-rag",
    cluster: "language_context",
    x: 82,
    y: 21,
    labels: { es: "Búsqueda RAG", en: "RAG Retrieval" },
  },
  {
    id: "anchor-context",
    cluster: "language_context",
    x: 69,
    y: 34,
    labels: { es: "Ventana de Contexto", en: "Context Window" },
  },
  {
    id: "anchor-hallucination",
    cluster: "language_context",
    x: 84,
    y: 35,
    labels: { es: "Alucinación", en: "Hallucination" },
  },
  {
    id: "anchor-agent-loop",
    cluster: "tools_infra",
    x: 19,
    y: 66,
    labels: { es: "Loop de Agente", en: "Agent Loop" },
  },
  {
    id: "anchor-json-schema",
    cluster: "tools_infra",
    x: 34,
    y: 68,
    labels: { es: "Esquema JSON", en: "JSON Schema" },
  },
  {
    id: "anchor-tool-call",
    cluster: "tools_infra",
    x: 17,
    y: 82,
    labels: { es: "Llamada a Tool", en: "Tool Call" },
  },
  {
    id: "anchor-latency",
    cluster: "tools_infra",
    x: 33,
    y: 84,
    labels: { es: "Telemetría / ms", en: "Telemetry / ms" },
  },
  {
    id: "anchor-guardrails",
    cluster: "business_policy",
    x: 67,
    y: 66,
    labels: { es: "Guardrails", en: "Guardrails" },
  },
  {
    id: "anchor-refund-policy",
    cluster: "business_policy",
    x: 83,
    y: 68,
    labels: { es: "Política de Reembolso", en: "Refund Policy" },
  },
  {
    id: "anchor-injection",
    cluster: "business_policy",
    x: 68,
    y: 83,
    labels: { es: "Inyección de Prompt", en: "Prompt Injection" },
  },
  {
    id: "anchor-sla-support",
    cluster: "business_policy",
    x: 84,
    y: 82,
    labels: { es: "Soporte y SLA", en: "Support & SLA" },
  },
];

const CLUSTER_TERM_HINTS: ReadonlyArray<{
  prefixes: readonly string[];
  x: number;
  y: number;
  weight: number;
}> = [
  {
    prefixes: [
      "token",
      "embed",
      "model",
      "llm",
      "neural",
      "neuron",
      "transform",
      "softmax",
      "logit",
      "entrop",
      "perplex",
      "temper",
      "atten",
      "atenc",
      "vector",
      "weight",
      "peso",
      "ia",
      "ai",
      "predict",
      "predic",
      "probab",
    ],
    x: 24,
    y: 26,
    weight: 2.2,
  },
  {
    prefixes: [
      "prompt",
      "context",
      "rag",
      "chunk",
      "fragment",
      "retriev",
      "recuper",
      "memor",
      "docum",
      "hallucin",
      "alucin",
      "semant",
      "text",
      "word",
      "palabr",
      "languag",
      "lengu",
      "idiom",
      "search",
      "busc",
      "query",
      "consult",
    ],
    x: 75,
    y: 27,
    weight: 2.2,
  },
  {
    prefixes: [
      "agent",
      "tool",
      "herram",
      "json",
      "schema",
      "esquem",
      "api",
      "loop",
      "bucl",
      "reason",
      "razon",
      "observ",
      "execut",
      "ejecut",
      "calend",
      "latency",
      "latenc",
      "code",
      "codig",
      "server",
      "servid",
      "infra",
      "funct",
      "funci",
    ],
    x: 25,
    y: 75,
    weight: 2.2,
  },
  {
    prefixes: [
      "guard",
      "polic",
      "polit",
      "refund",
      "reembols",
      "order",
      "orden",
      "pedid",
      "ship",
      "envi",
      "warrant",
      "garant",
      "sla",
      "support",
      "soport",
      "secur",
      "segur",
      "inject",
      "inyect",
      "jailbreak",
      "bypass",
      "block",
      "bloqu",
      "client",
      "custom",
      "pii",
      "compl",
    ],
    x: 75,
    y: 75,
    weight: 2.2,
  },
];

const STOP_WORDS: ReadonlySet<string> = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "of",
  "to",
  "in",
  "on",
  "for",
  "with",
  "is",
  "are",
  "de",
  "la",
  "el",
  "los",
  "las",
  "y",
  "o",
  "en",
  "con",
  "por",
  "para",
  "un",
  "una",
  "que",
  "es",
]);

function fnv1aHash(value: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function normalizeAscii(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function clampCoordinate(value: number): number {
  const clamped = Math.min(92, Math.max(8, value));
  return Number(clamped.toFixed(2));
}

function computeUtf8ByteLength(text: string): number {
  let bytes = 0;
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code <= 0x7f) {
      bytes += 1;
    } else if (code <= 0x7ff) {
      bytes += 2;
    } else if (code >= 0xd800 && code <= 0xdbff) {
      bytes += 4;
      i += 1;
    } else {
      bytes += 3;
    }
  }
  return bytes;
}

function isWhitespaceChar(char: string): boolean {
  return /\s/.test(char);
}

function isDigitChar(char: string): boolean {
  return char >= "0" && char <= "9";
}

function isLetterChar(char: string): boolean {
  return /\p{L}/u.test(char);
}

function scanRawLexemes(input: string): RawLexeme[] {
  const lexemes: RawLexeme[] = [];
  let cursor = 0;

  while (cursor < input.length) {
    const current = input[cursor];

    if (isWhitespaceChar(current)) {
      cursor += 1;
      continue;
    }

    if (isDigitChar(current)) {
      let end = cursor + 1;
      while (end < input.length) {
        const nextChar = input[end];
        if (isDigitChar(nextChar)) {
          end += 1;
          continue;
        }
        if (
          (nextChar === "." || nextChar === ",") &&
          end + 1 < input.length &&
          isDigitChar(input[end + 1])
        ) {
          end += 1;
          continue;
        }
        break;
      }
      lexemes.push({ text: input.slice(cursor, end), kind: "number" });
      cursor = end;
      continue;
    }

    if (isLetterChar(current)) {
      let end = cursor + 1;
      while (end < input.length && isLetterChar(input[end])) {
        end += 1;
      }
      lexemes.push({ text: input.slice(cursor, end), kind: "word" });
      cursor = end;
      continue;
    }

    let end = cursor + 1;
    if (current === "." && input.slice(cursor, cursor + 3) === "...") {
      end = cursor + 3;
    } else if (
      (current === "/" && input[cursor + 1] === "/") ||
      (current === "=" && input[cursor + 1] === ">") ||
      (current === "-" && input[cursor + 1] === ">")
    ) {
      end = cursor + 2;
    }
    lexemes.push({ text: input.slice(cursor, end), kind: "punctuation" });
    cursor = end;
  }

  return lexemes;
}

function chunkLongSegment(segment: string): string[] {
  if (segment.length <= 4) {
    return [segment];
  }
  const chunks: string[] = [];
  let offset = 0;
  while (offset < segment.length) {
    const remaining = segment.length - offset;
    if (remaining <= 4) {
      chunks.push(segment.slice(offset));
      break;
    }
    const chunkSize = remaining === 5 || remaining === 6 ? 3 : 4;
    chunks.push(segment.slice(offset, offset + chunkSize));
    offset += chunkSize;
  }
  return chunks;
}

function splitStemByKnownRoot(stem: string): string[] {
  const normalizedStem = normalizeAscii(stem);
  if (KNOWN_COMPLETE_WORDS.has(normalizedStem) || stem.length <= 5) {
    return [stem];
  }

  for (const root of KNOWN_ROOTS) {
    const normalizedRoot = normalizeAscii(root);
    if (
      normalizedStem.startsWith(normalizedRoot) &&
      stem.length - normalizedRoot.length >= 2
    ) {
      const rootPart = stem.slice(0, normalizedRoot.length);
      const tailPart = stem.slice(normalizedRoot.length);
      return [rootPart, ...chunkLongSegment(tailPart)];
    }
  }

  return chunkLongSegment(stem);
}

function splitWordIntoSubwords(word: string): string[] {
  const lower = word.toLowerCase();
  const normalized = normalizeAscii(word);

  if (
    word.length <= 3 ||
    KNOWN_COMPLETE_WORDS.has(lower) ||
    KNOWN_COMPLETE_WORDS.has(normalized)
  ) {
    return [word];
  }

  const trailingPieces: string[] = [];
  let stem = word;

  for (let pass = 0; pass < 2; pass += 1) {
    const lowerStem = stem.toLowerCase();
    let matchedSuffix = "";

    for (const suffix of SUFFIXES) {
      if (
        lowerStem.endsWith(suffix) &&
        stem.length - suffix.length >= 2
      ) {
        matchedSuffix = stem.slice(stem.length - suffix.length);
        stem = stem.slice(0, stem.length - suffix.length);
        break;
      }
    }

    if (matchedSuffix.length === 0) {
      break;
    }
    trailingPieces.unshift(matchedSuffix);
  }

  const stemPieces = splitStemByKnownRoot(stem);
  return [...stemPieces, ...trailingPieces];
}

function inferSemanticCoordinates(
  piece: string,
  parentLexeme: string,
  category: TokenCategory
): ClusterCoordinate {
  const pieceHash = fnv1aHash(piece);

  if (category === "punctuation") {
    return {
      x: clampCoordinate(45 + (pieceHash % 11)),
      y: clampCoordinate(45 + ((pieceHash >>> 8) % 11)),
      weight: 0.1,
    };
  }

  if (category === "number") {
    return {
      x: clampCoordinate(28 + (pieceHash % 15)),
      y: clampCoordinate(72 + ((pieceHash >>> 8) % 14)),
      weight: 0.45,
    };
  }

  const normalizedParent = normalizeAscii(parentLexeme);
  const normalizedPiece = normalizeAscii(piece);

  for (const hint of CLUSTER_TERM_HINTS) {
    const matches = hint.prefixes.some(
      (prefix) =>
        normalizedParent.startsWith(prefix) ||
        normalizedPiece.startsWith(prefix)
    );
    if (matches) {
      const jitterX = ((pieceHash % 17) - 8) * 1.15;
      const jitterY = (((pieceHash >>> 8) % 17) - 8) * 1.15;
      return {
        x: clampCoordinate(hint.x + jitterX),
        y: clampCoordinate(hint.y + jitterY),
        weight: hint.weight,
      };
    }
  }

  const isStop = STOP_WORDS.has(normalizedParent);
  const baseX = 20 + (pieceHash % 61);
  const baseY = 20 + ((pieceHash >>> 8) % 61);
  return {
    x: clampCoordinate(baseX),
    y: clampCoordinate(baseY),
    weight: isStop ? 0.25 : 0.9,
  };
}

function buildTokenId(text: string): number {
  const hash = fnv1aHash(text);
  return 1000 + (hash % 99000);
}

function buildColorSlot(text: string): TokenColorSlot {
  const hash = fnv1aHash(text);
  return (hash % 6) as TokenColorSlot;
}

export function tokenizeText(input: string): TokenizationResult {
  if (input.length === 0) {
    return {
      input,
      tokens: [],
      tokenCount: 0,
      characterCount: 0,
      byteCount: 0,
      wordCount: 0,
      avgCharsPerToken: 0,
    };
  }

  const rawLexemes = scanRawLexemes(input);
  const tokens: TokenUnit[] = [];
  let wordCount = 0;

  for (const lexeme of rawLexemes) {
    if (lexeme.kind === "number" || lexeme.kind === "punctuation") {
      const category: TokenCategory = lexeme.kind;
      const coords = inferSemanticCoordinates(
        lexeme.text,
        lexeme.text,
        category
      );
      tokens.push({
        id: buildTokenId(lexeme.text),
        text: lexeme.text,
        displayText: lexeme.text,
        rawLength: lexeme.text.length,
        byteLength: computeUtf8ByteLength(lexeme.text),
        category,
        colorSlot: buildColorSlot(lexeme.text),
        x: coords.x,
        y: coords.y,
      });
      continue;
    }

    wordCount += 1;
    const pieces = splitWordIntoSubwords(lexeme.text);
    pieces.forEach((piece, pieceIndex) => {
      const category: TokenCategory = pieceIndex === 0 ? "word" : "subword";
      const displayText = pieceIndex === 0 ? piece : `##${piece}`;
      const coords = inferSemanticCoordinates(piece, lexeme.text, category);
      tokens.push({
        id: buildTokenId(piece),
        text: piece,
        displayText,
        rawLength: piece.length,
        byteLength: computeUtf8ByteLength(piece),
        category,
        colorSlot: buildColorSlot(piece),
        x: coords.x,
        y: coords.y,
      });
    });
  }

  const characterCount = input.length;
  const byteCount = computeUtf8ByteLength(input);
  const tokenCount = tokens.length;
  const avgCharsPerToken =
    tokenCount > 0 ? Number((characterCount / tokenCount).toFixed(2)) : 0;

  return {
    input,
    tokens,
    tokenCount,
    characterCount,
    byteCount,
    wordCount,
    avgCharsPerToken,
  };
}

function classifyQueryCluster(x: number, y: number): SemanticClusterId {
  if (x <= 50 && y <= 50) {
    return "ai_core";
  }
  if (x > 50 && y <= 50) {
    return "language_context";
  }
  if (x <= 50 && y > 50) {
    return "tools_infra";
  }
  return "business_policy";
}

function getTokenSemanticWeight(token: TokenUnit): number {
  if (token.category === "punctuation") {
    return 0.05;
  }
  if (token.category === "number") {
    return 0.4;
  }
  const normalized = normalizeAscii(token.text);
  if (STOP_WORDS.has(normalized)) {
    return 0.2;
  }
  for (const hint of CLUSTER_TERM_HINTS) {
    if (hint.prefixes.some((prefix) => normalized.startsWith(prefix))) {
      return hint.weight;
    }
  }
  return token.category === "word" ? 1.0 : 0.7;
}

export function getSemanticSpace(
  tokens: readonly TokenUnit[],
  locale: "es" | "en"
): SemanticProjectionResult {
  const anchors: SemanticPoint[] = SEMANTIC_ANCHORS.map((anchor) => ({
    id: anchor.id,
    label: anchor.labels[locale],
    cluster: anchor.cluster,
    x: clampCoordinate(anchor.x),
    y: clampCoordinate(anchor.y),
  }));

  const semanticTokens = tokens.filter((t) => t.category !== "punctuation");
  const activeSet = semanticTokens.length > 0 ? semanticTokens : tokens;

  let queryX = 50;
  let queryY = 50;

  if (activeSet.length > 0) {
    let weightedSumX = 0;
    let weightedSumY = 0;
    let totalWeight = 0;

    for (const token of activeSet) {
      const weight = getTokenSemanticWeight(token);
      weightedSumX += token.x * weight;
      weightedSumY += token.y * weight;
      totalWeight += weight;
    }

    if (totalWeight > 0) {
      queryX = clampCoordinate(weightedSumX / totalWeight);
      queryY = clampCoordinate(weightedSumY / totalWeight);
    }
  }

  const queryPoint: SemanticPoint = {
    id: "query-centroid",
    label: locale === "es" ? "Vector de Entrada" : "Input Vector",
    cluster: classifyQueryCluster(queryX, queryY),
    x: queryX,
    y: queryY,
  };

  const maxDiagonal = Math.hypot(84, 84);
  const nearestNeighbors: SemanticNeighbor[] = anchors
    .map((point) => {
      const distance = Math.hypot(point.x - queryPoint.x, point.y - queryPoint.y);
      const similarity = Math.max(
        0.05,
        Math.min(0.99, 1 - distance / maxDiagonal)
      );
      return {
        point,
        distance: Number(distance.toFixed(2)),
        similarity: Number(similarity.toFixed(3)),
      };
    })
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 3);

  return {
    anchors,
    queryPoint,
    nearestNeighbors,
  };
}
