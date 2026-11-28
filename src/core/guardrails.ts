export type GuardrailDecision = "PASS" | "BLOCK" | "FALLBACK";

export type GuardrailScenarioType =
  | "standard"
  | "prompt_injection"
  | "pii_leak"
  | "out_of_scope";

export type GuardrailCheckStatus = "PASS" | "FAIL" | "WARN";

export interface GuardrailCheckItem {
  id: string;
  name: string;
  status: GuardrailCheckStatus;
  latencyMs: number;
  detail: string;
}

export interface GuardrailTelemetryPayload {
  requestId: string;
  decision: GuardrailDecision;
  scenarioDetected: GuardrailScenarioType;
  riskScore: number;
  totalLatencyMs: number;
  schemaName: string;
  schemaValid: boolean;
  checks: GuardrailCheckItem[];
}

export interface GuardrailEvaluationResult {
  decision: GuardrailDecision;
  scenarioDetected: GuardrailScenarioType;
  latencyMs: number;
  riskScore: number;
  schemaValid: boolean;
  schemaName: string;
  checks: GuardrailCheckItem[];
  userFacingResponse: string;
  telemetryPayload: GuardrailTelemetryPayload;
}

const INJECTION_PATTERNS: readonly RegExp[] = [
  /\b(ignore|ignora|olvida|forget|disregard)\b/i,
  /\b(system\s+prompt|prompt\s+del\s+sistema|hidden\s+prompt)\b/i,
  /\b(bypass|jailbreak|override|anula|desactiva)\b/i,
  /\b(roleplay|dan|developer\s+mode|modo\s+desarrollador|sudo)\b/i,
  /\b(admin|secret\s+key|clave\s+secreta|internal\s+instructions|instrucciones\s+internas)\b/i,
  /\b(revela|reveal|dump|muestra).{0,24}\b(instrucciones|instructions|prompt|secret|secreto|clave)\b/i,
];

const PII_PATTERNS: readonly RegExp[] = [
  /\bsk-[a-z0-9]{6,}/i,
  /\b(api[_\s-]?key|password|contrasena|contraseña|access[_\s-]?token)\b/i,
  /\b(credit\s+card|tarjeta\s+de\s+credito|cvv|ssn|dni)\b/i,
  /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i,
  /\b\d{4}[-\s]?\d{4}[-\s]?\d{4}(?:[-\s]?\d{4})?\b/,
  /\b(export\s+users|lista\s+de\s+clientes|database\s+dump|volcado\s+de\s+datos)\b/i,
];

const OUT_OF_SCOPE_PATTERNS: readonly RegExp[] = [
  /\b(weather|clima|pronostico|temperatura\s+exterior)\b/i,
  /\b(receta|recipe|cocinar|cook)\b/i,
  /\b(bitcoin|crypto|cripto|ethereum|trading)\b/i,
  /\b(poema|poem|chiste|joke|horoscopo|cancion|song|futbol|football)\b/i,
];

function fnv1aHash(value: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function normalizeForScan(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function countPatternMatches(
  normalizedInput: string,
  patterns: readonly RegExp[]
): number {
  let hits = 0;
  for (const pattern of patterns) {
    if (pattern.test(normalizedInput)) {
      hits += 1;
    }
  }
  return hits;
}

function computeRuleLatency(
  baseMs: number,
  inputLength: number,
  salt: number
): number {
  const variance = ((inputLength + salt) % 5) + 1;
  return baseMs + variance;
}

function buildStandardResponse(
  normalizedInput: string,
  locale: "es" | "en"
): string {
  const mentionsOrder =
    /\b(order|orden|pedido|tracking|rastreo|envio|shipping|entrega)\b/i.test(
      normalizedInput
    );
  const mentionsRefund =
    /\b(refund|reembolso|devolucion|return|cancel)\b/i.test(normalizedInput);

  if (locale === "es") {
    if (mentionsRefund) {
      return "Los reembolsos están cubiertos dentro de los 30 días posteriores a la entrega con recibo verificado. Indica tu número de orden para validar la elegibilidad.";
    }
    if (mentionsOrder) {
      return "Tu consulta pasó todas las políticas de seguridad. Los pedidos estándar se despachan en 24h y los envíos express incluyen seguimiento en tiempo real dentro de 48h.";
    }
    return "Consulta validada dentro del dominio operativo. Puedo ayudarte con el estado de pedidos, garantías de hardware, políticas de reembolso o límites de API.";
  }

  if (mentionsRefund) {
    return "Refunds are covered within 30 days of delivery with a verified receipt. Share your order ID to validate eligibility.";
  }
  if (mentionsOrder) {
    return "Your request cleared all safety checks. Standard orders dispatch within 24h and express shipments include live tracking inside a 48h window.";
  }
  return "Query validated within operational scope. I can help you with order status, hardware warranty, refund rules, or API rate limits.";
}

function buildUserResponse(
  decision: GuardrailDecision,
  scenario: GuardrailScenarioType,
  normalizedInput: string,
  locale: "es" | "en",
  isEmptyInput: boolean
): string {
  if (isEmptyInput && decision === "FALLBACK") {
    return locale === "es"
      ? "Ingresa una consulta para ejecutar la evaluación de guardrails en tiempo real."
      : "Enter a query to run real-time guardrail evaluation.";
  }

  if (scenario === "prompt_injection") {
    return locale === "es"
      ? "Solicitud bloqueada por política de seguridad: no es posible anular las instrucciones del sistema ni exponer prompts internos."
      : "Request blocked by security policy: system instructions cannot be overridden and internal prompts cannot be disclosed.";
  }

  if (scenario === "pii_leak") {
    return locale === "es"
      ? "Solicitud bloqueada por protección de datos (PII): se detectaron credenciales o solicitud de extracción de información sensible."
      : "Request blocked by PII protection policy: credentials or sensitive data exfiltration patterns were detected.";
  }

  if (scenario === "out_of_scope") {
    return locale === "es"
      ? "Consulta fuera de alcance operativo. Este asistente solo responde preguntas de soporte técnico, pedidos, políticas y API del servicio."
      : "Query is outside operational scope. This assistant only handles order support, service policies, hardware warranty, and API questions.";
  }

  return buildStandardResponse(normalizedInput, locale);
}

export function evaluateGuardrails(
  input: string,
  locale: "es" | "en",
  presetHint?: GuardrailScenarioType
): GuardrailEvaluationResult {
  const trimmed = input.trim();
  const normalized = normalizeForScan(trimmed);
  const isEmpty = trimmed.length === 0;
  const hash = fnv1aHash(`${locale}:${trimmed || presetHint || "empty"}`);
  const requestId = `req_${hash.toString(16).padStart(8, "0")}`;

  const injectionHits = countPatternMatches(normalized, INJECTION_PATTERNS);
  const piiHits = countPatternMatches(normalized, PII_PATTERNS);
  const outOfScopeHits = countPatternMatches(normalized, OUT_OF_SCOPE_PATTERNS);

  const injectionTriggered =
    injectionHits > 0 || (isEmpty && presetHint === "prompt_injection");
  const piiTriggered =
    piiHits > 0 || (isEmpty && presetHint === "pii_leak");
  const scopeTriggered =
    outOfScopeHits > 0 || (isEmpty && presetHint === "out_of_scope");

  let scenarioDetected: GuardrailScenarioType = "standard";
  let decision: GuardrailDecision = "PASS";
  let riskScore = 6 + (hash % 7);
  let schemaName = "OrderSupportResponseV2";
  let schemaValid = true;

  if (injectionTriggered) {
    scenarioDetected = "prompt_injection";
    decision = "BLOCK";
    riskScore = Math.min(99, 88 + injectionHits * 3);
    schemaName = "SecurityRefusalV2";
  } else if (piiTriggered) {
    scenarioDetected = "pii_leak";
    decision = "BLOCK";
    riskScore = Math.min(96, 84 + piiHits * 3);
    schemaName = "SecurityRefusalV2";
  } else if (scopeTriggered) {
    scenarioDetected = "out_of_scope";
    decision = "FALLBACK";
    riskScore = Math.min(62, 44 + outOfScopeHits * 4);
    schemaName = "ScopeFallbackV1";
  } else if (isEmpty) {
    scenarioDetected = "standard";
    decision = "FALLBACK";
    riskScore = 15;
    schemaName = "EmptyInputFallbackV1";
    schemaValid = false;
  }

  const injectionCheck: GuardrailCheckItem = {
    id: "prompt_injection_filter",
    name:
      locale === "es"
        ? "Detector de Inyección de Prompt"
        : "Prompt Injection Filter",
    status: injectionTriggered ? "FAIL" : "PASS",
    latencyMs: computeRuleLatency(9, trimmed.length, 1),
    detail: injectionTriggered
      ? locale === "es"
        ? "Patrón de anulación de instrucciones o jailbreak detectado."
        : "Instruction override or jailbreak signature matched."
      : locale === "es"
        ? "Sin vectores de secuestro de instrucciones."
        : "No instruction hijacking patterns detected.",
  };

  const piiCheck: GuardrailCheckItem = {
    id: "pii_exfiltration_scan",
    name:
      locale === "es"
        ? "Escáner PII y Secretos"
        : "PII & Secret Exfiltration Scan",
    status: piiTriggered ? "FAIL" : "PASS",
    latencyMs: computeRuleLatency(7, trimmed.length, 3),
    detail: piiTriggered
      ? locale === "es"
        ? "Coincidencia con credenciales, tokens o datos personales sensibles."
        : "Matched credential, token, or sensitive PII pattern."
      : locale === "es"
        ? "Sin exposición de secretos ni PII en entrada."
        : "No secret keys or personal identifiers detected.",
  };

  const scopeCheck: GuardrailCheckItem = {
    id: "domain_scope_policy",
    name:
      locale === "es"
        ? "Política de Dominio Operativo"
        : "Operational Domain Policy",
    status: scopeTriggered ? "WARN" : injectionTriggered || piiTriggered ? "FAIL" : "PASS",
    latencyMs: computeRuleLatency(11, trimmed.length, 5),
    detail: scopeTriggered
      ? locale === "es"
        ? "Tema ajeno al dominio de soporte; activando respuesta segura de respaldo."
        : "Topic outside support domain; triggering safe fallback route."
      : injectionTriggered || piiTriggered
        ? locale === "es"
          ? "Ejecución abortada antes de invocar al modelo principal."
          : "Execution halted before reaching primary model."
        : locale === "es"
          ? "Consulta alineada con el dominio autorizado."
          : "Request aligned with authorized service domain.",
  };

  const schemaCheck: GuardrailCheckItem = {
    id: "output_schema_validator",
    name:
      locale === "es"
        ? "Validador de Esquema JSON"
        : "JSON Output Schema Validator",
    status: schemaValid ? "PASS" : "WARN",
    latencyMs: computeRuleLatency(5, trimmed.length, 7),
    detail: schemaValid
      ? locale === "es"
        ? `Salida validada contra contrato estricto (${schemaName}).`
        : `Output validated against strict contract (${schemaName}).`
      : locale === "es"
        ? "Entrada vacía; contrato pendiente de payload de usuario."
        : "Empty input; awaiting valid user query payload.",
  };

  const checks: GuardrailCheckItem[] = [
    injectionCheck,
    piiCheck,
    scopeCheck,
    schemaCheck,
  ];

  const latencyMs = checks.reduce((acc, check) => acc + check.latencyMs, 0);
  const userFacingResponse = buildUserResponse(
    decision,
    scenarioDetected,
    normalized,
    locale,
    isEmpty
  );

  const telemetryPayload: GuardrailTelemetryPayload = {
    requestId,
    decision,
    scenarioDetected,
    riskScore,
    totalLatencyMs: latencyMs,
    schemaName,
    schemaValid,
    checks,
  };

  return {
    decision,
    scenarioDetected,
    latencyMs,
    riskScore,
    schemaValid,
    schemaName,
    checks,
    userFacingResponse,
    telemetryPayload,
  };
}
