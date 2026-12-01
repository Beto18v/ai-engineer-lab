import type { LabMetadata } from "@/content/types";

export const lab06AgentToolLoops: LabMetadata = {
  slug: "agent-tool-loops",
  stationId: "agent",
  trackId: "search-agents",
  index: "06",
  codeTag: "06 // AGENT LOOP & TOOLS",
  title: {
    es: "Cómo pasa de chatear a usar herramientas (Agentes)",
    en: "How AI goes from chatting to using tools (Agents)",
  },
  shortTitle: {
    es: "Agentes y Tools",
    en: "Agents & Tools",
  },
  subtitle: {
    es: "Un agente ejecuta un ciclo paso a paso: razona, pide usar una herramienta real, lee la respuesta JSON y contesta con datos vivos",
    en: "An agent runs a step-by-step loop: it reasons, requests a real tool call, reads the JSON result, and replies with live data",
  },
  summary: {
    es: "Avanza paso a paso por el ciclo completo de un agente (Objetivo -> Razonar -> Llamar Tool -> Observar JSON -> Respuesta Final) con payloads reales.",
    en: "Step through a complete agent loop (Goal -> Reason -> Call Tool -> Observe JSON -> Final Response) and inspect every structured payload.",
  },
  level: "intermediate",
  estimatedMinutes: 15,
  concepts: {
    es: ["FSM Acotada", "Function Calling", "Validación JSON", "Idempotencia"],
    en: ["Bounded FSM", "Function Calling", "JSON Validation", "Idempotency"],
  },
  tier: "free",
  status: "live",
  experiments: {
    es: [
      "Avanza paso a paso por el bucle del agente para inspeccionar el JSON enviado y recibido.",
      "Dispara un fallo o parámetro inválido en la herramienta para observar cómo el estado acotado maneja el error.",
      "Verifica el límite máximo de iteraciones de la máquina de estados para evitar ciclos infinitos en producción.",
    ],
    en: [
      "Step through the agent loop turn by turn to inspect the structured JSON request and response payloads.",
      "Trigger a tool error or invalid argument to see how the bounded state machine handles recovery.",
      "Check the maximum iteration limit on the state machine to prevent infinite tool-calling loops.",
    ],
  },
  mechanism: {
    simpleTitle: {
      es: "En palabras simples",
      en: "In simple words",
    },
    simpleBody: {
      es: "Un chatbot común solo genera texto. Un agente, en cambio, trabaja por turnos dentro de un ciclo controlado: decide qué herramienta necesita (como consultar un pedido o agendar una cita), le pide al sistema ejecutarla, lee el resultado real y recién entonces responde al usuario.",
      en: "A regular chatbot only outputs text. An agent works in turns inside a controlled loop: it decides which tool it needs (like checking an order or booking a meeting), asks your software to run it, reads the real result, and only then replies to the user.",
    },
    glossary: {
      es: [
        {
          term: "Agente",
          simpleMeaning: "Un sistema donde la IA puede decidir qué acciones o herramientas usar en varios pasos hasta resolver una tarea.",
          example: "Consultar disponibilidad, reservar sala y confirmar por correo.",
        },
        {
          term: "Tool (Herramienta)",
          simpleMeaning: "Una función de tu software (API, base de datos, calendario) que la IA puede solicitar ejecutar.",
          example: "getOrderStatus(orderId: \"ORD-8821\").",
        },
        {
          term: "JSON Estructurado",
          simpleMeaning: "Un formato ordenado de datos (clave y valor) que permite que la IA y tu código se comuniquen sin ambigüedades.",
          example: "{ \"status\": \"shipped\", \"eta\": \"2026-11-30\" }.",
        },
        {
          term: "Máquina de Estados",
          simpleMeaning: "Un flujo con pasos definidos y un límite máximo de intentos para que el agente no quede atrapado en un bucle.",
          example: "GOAL -> REASON -> CALL_TOOL -> OBSERVE -> FINAL.",
        },
      ],
      en: [
        {
          term: "Agent",
          simpleMeaning: "A system where the AI can decide which actions or tools to invoke across multiple steps to complete a goal.",
          example: "Check calendar availability, book a slot, and send confirmation.",
        },
        {
          term: "Tool",
          simpleMeaning: "A function in your software (API, database, calendar) that the AI can ask the system to execute.",
          example: "getOrderStatus(orderId: \"ORD-8821\").",
        },
        {
          term: "Structured JSON",
          simpleMeaning: "A strict key-value data format that lets the AI and your application code exchange data reliably.",
          example: "{ \"status\": \"shipped\", \"eta\": \"2026-11-30\" }.",
        },
        {
          term: "State Machine",
          simpleMeaning: "A flow with explicit stages and a maximum step limit so the agent never gets stuck in an infinite loop.",
          example: "GOAL -> REASON -> CALL_TOOL -> OBSERVE -> FINAL.",
        },
      ],
    },
    problemTitle: {
      es: "Un agente en producción es software con un bucle controlado, no autonomía ciega",
      en: "A production agent is a bounded control loop around typed tools, not free-form autonomy",
    },
    problemBody: {
      es: "Cuando una consulta requiere estado vivo (calendario, base de órdenes, CRM), el modelo no debe adivinar: emite una intención estructurada de herramienta, el runtime valida los argumentos, ejecuta la API externa y reinyecta el JSON observado antes de sintetizar la respuesta final.",
      en: "Whenever an answer depends on live operational state (calendars, orders, CRMs), the model must emit structured tool arguments instead of guessing. The host runtime validates the schema, executes the side-effect or query, and feeds the observed JSON back into state before final synthesis.",
    },
    formulaLabel: {
      es: "Transición de Máquina de Estados Finitos",
      en: "Bounded Finite-State Transition",
    },
    formulaText:
      "s_{t+1} = T(s_t, a_t, observe(tool(args_t)))   until   a_t == FINAL | t >= maxSteps",
    keyTakeaways: {
      es: [
        "El LLM nunca ejecuta código directamente: solo propone nombre de función y argumentos JSON que el runtime valida.",
        "Toda iteración debe contar con límite máximo de pasos (maxSteps) y timeout por herramienta para evitar bucles infinitos.",
        "Los errores de herramienta deben devolverse como observaciones JSON estructuradas para permitir recuperación controlada.",
      ],
      en: [
        "The LLM never executes side effects directly; it proposes typed JSON arguments validated by the application runtime.",
        "Every loop requires strict maxSteps and per-tool timeout budgets to prevent runaway token burn and infinite retries.",
        "Tool errors should return structured error JSON back to the agent so it can recover gracefully or escalate.",
      ],
    },
  },
  productionBridge: {
    codeTitle: {
      es: "Ejecutor agéntico con límite de pasos y validación previa de argumentos",
      en: "Bounded agent step executor with schema validation and timeouts",
    },
    snippets: {
      python: `from typing import Literal, TypedDict

class AgentResult(TypedDict):
    status: Literal["ok", "budget_exceeded"]
    steps: int

async def run_bounded_agent_loop(goal: str, max_steps: int = 5) -> AgentResult:
    for step in range(1, max_steps + 1):
        action = await plan_next_step(goal, step)
        if action.type == "final":
            return {"status": "ok", "steps": step}
        parsed_args = validate_tool_schema(action.tool_name, action.args)
        await execute_tool_with_timeout(
            action.tool_name, parsed_args, timeout_ms=3000
        )
    return {"status": "budget_exceeded", "steps": max_steps}`,
      typescript: `export async function runBoundedAgentLoop(
  goal: string,
  maxSteps = 5
): Promise<{ status: "ok" | "budget_exceeded"; steps: number }> {
  for (let step = 1; step <= maxSteps; step += 1) {
    const action = await planNextStep(goal, step);
    if (action.type === "final") {
      return { status: "ok", steps: step };
    }
    const parsedArgs = validateToolSchema(action.toolName, action.args);
    await executeToolWithTimeout(action.toolName, parsedArgs, { timeoutMs: 3000 });
  }
  return { status: "budget_exceeded", steps: maxSteps };
}`,
    },
    commonPitfalls: {
      es: [
        "Permitir bucles abiertos sin maxSteps ni circuit-breaker cuando una API externa devuelve 503 repetidamente.",
        "Ejecutar herramientas con efectos secundarios (cobros, cancelaciones, envíos) sin claves de idempotencia ni confirmación explícita.",
        "Volcar payloads JSON crudos de 50 KB en el historial del agente sin proyectar únicamente los campos útiles.",
      ],
      en: [
        "Running unbounded agent loops without maxSteps or circuit breakers when upstream APIs return transient 503 errors.",
        "Dispatching mutating tools (refunds, emails, writes) without idempotency keys or human-in-the-loop gates.",
        "Dumping raw 50 KB API payloads into agent memory instead of projecting minimal, schema-typed observation fields.",
      ],
    },
  },
};
