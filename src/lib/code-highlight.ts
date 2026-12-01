import type { ProductionCodeLanguage } from "@/content/types";

export type CodeTokenKind =
  | "plain"
  | "keyword"
  | "type"
  | "string"
  | "comment"
  | "number";

export interface CodeToken {
  kind: CodeTokenKind;
  value: string;
}

const PYTHON_KEYWORDS = new Set([
  "and",
  "as",
  "assert",
  "async",
  "await",
  "break",
  "class",
  "continue",
  "def",
  "del",
  "elif",
  "else",
  "except",
  "False",
  "finally",
  "for",
  "from",
  "if",
  "import",
  "in",
  "is",
  "lambda",
  "None",
  "not",
  "or",
  "pass",
  "raise",
  "return",
  "True",
  "try",
  "while",
  "with",
  "yield",
]);

const TYPESCRIPT_KEYWORDS = new Set([
  "as",
  "async",
  "await",
  "break",
  "case",
  "catch",
  "class",
  "const",
  "continue",
  "default",
  "else",
  "export",
  "extends",
  "false",
  "finally",
  "for",
  "from",
  "function",
  "if",
  "implements",
  "import",
  "in",
  "interface",
  "let",
  "new",
  "null",
  "of",
  "return",
  "switch",
  "throw",
  "true",
  "try",
  "type",
  "typeof",
  "undefined",
  "while",
]);

const PYTHON_TYPES = new Set([
  "bool",
  "dict",
  "float",
  "int",
  "list",
  "set",
  "str",
  "tuple",
  "Any",
  "Callable",
  "Literal",
  "Optional",
  "Sequence",
  "BaseModel",
  "dataclass",
  "ValueError",
  "RuntimeError",
]);

const TYPESCRIPT_TYPES = new Set([
  "boolean",
  "never",
  "number",
  "object",
  "string",
  "unknown",
  "void",
  "Array",
  "Map",
  "Promise",
  "Record",
  "Set",
  "Error",
]);

const TOKEN_PATTERN =
  /(#[^\n]*|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

/**
 * Deterministic zero-dependency syntax tokenizer for Python and TypeScript
 * production snippets rendered inside Terminal cards.
 */
export function tokenizeCode(
  source: string,
  language: ProductionCodeLanguage
): readonly CodeToken[] {
  const keywords = language === "python" ? PYTHON_KEYWORDS : TYPESCRIPT_KEYWORDS;
  const types = language === "python" ? PYTHON_TYPES : TYPESCRIPT_TYPES;
  const commentPrefix = language === "python" ? "#" : "//";

  const tokens: CodeToken[] = [];
  let cursor = 0;

  for (const match of source.matchAll(TOKEN_PATTERN)) {
    const start = match.index ?? 0;
    const text = match[0];

    if (start > cursor) {
      tokens.push({ kind: "plain", value: source.slice(cursor, start) });
    }

    let kind: CodeTokenKind = "plain";
    if (text.startsWith(commentPrefix)) {
      kind = "comment";
    } else if (
      text.startsWith('"') ||
      text.startsWith("'") ||
      text.startsWith("`")
    ) {
      kind = "string";
    } else if (/^\d/.test(text)) {
      kind = "number";
    } else if (keywords.has(text)) {
      kind = "keyword";
    } else if (types.has(text)) {
      kind = "type";
    }

    tokens.push({ kind, value: text });
    cursor = start + text.length;
  }

  if (cursor < source.length) {
    tokens.push({ kind: "plain", value: source.slice(cursor) });
  }

  return tokens;
}
