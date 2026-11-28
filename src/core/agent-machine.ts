export type AgentStepId =
  | "GOAL"
  | "REASON"
  | "CALL_TOOL"
  | "OBSERVE_JSON"
  | "FINAL_RESPONSE";

export type AgentNodeStatus = "pending" | "active" | "completed";

export interface AgentStepDefinition {
  id: AgentStepId;
  label: string;
  summary: string;
  payloadTitle: string;
  payloadJson: Record<string, unknown>;
  durationMs: number;
}

export interface AgentTaskDefinition {
  id: string;
  title: string;
  description: string;
  userPrompt: string;
  finalAnswer: string;
  steps: readonly AgentStepDefinition[];
}

export interface AgentMachineState {
  taskId: string;
  activeStepIndex: number;
  activeStepId: AgentStepId;
  activeStep: AgentStepDefinition;
  completedSteps: AgentStepId[];
  nodeStatuses: Record<AgentStepId, AgentNodeStatus>;
  isComplete: boolean;
  totalElapsedMs: number;
}

export const AGENT_STEP_ORDER: readonly AgentStepId[] = [
  "GOAL",
  "REASON",
  "CALL_TOOL",
  "OBSERVE_JSON",
  "FINAL_RESPONSE",
];

function buildFallbackStep(stepId: AgentStepId): AgentStepDefinition {
  return {
    id: stepId,
    label: stepId,
    summary: "",
    payloadTitle: stepId,
    payloadJson: {},
    durationMs: 0,
  };
}

function createDefaultStatuses(): Record<AgentStepId, AgentNodeStatus> {
  return {
    GOAL: "pending",
    REASON: "pending",
    CALL_TOOL: "pending",
    OBSERVE_JSON: "pending",
    FINAL_RESPONSE: "pending",
  };
}

function buildAgentStateAtIndex(
  task: AgentTaskDefinition,
  targetIndex: number
): AgentMachineState {
  if (task.steps.length === 0) {
    const fallbackStep = buildFallbackStep("GOAL");
    return {
      taskId: task.id,
      activeStepIndex: 0,
      activeStepId: "GOAL",
      activeStep: fallbackStep,
      completedSteps: [],
      nodeStatuses: createDefaultStatuses(),
      isComplete: true,
      totalElapsedMs: 0,
    };
  }

  const lastIndex = task.steps.length - 1;
  const clampedIndex = Math.max(0, Math.min(lastIndex, Math.floor(targetIndex)));
  const activeStep = task.steps[clampedIndex] ?? buildFallbackStep("GOAL");
  const isComplete = clampedIndex >= lastIndex;

  const completedSteps: AgentStepId[] = [];
  const nodeStatuses = createDefaultStatuses();
  let totalElapsedMs = 0;

  for (let i = 0; i < task.steps.length; i += 1) {
    const step = task.steps[i];
    if (i < clampedIndex) {
      completedSteps.push(step.id);
      nodeStatuses[step.id] = "completed";
      totalElapsedMs += step.durationMs;
    } else if (i === clampedIndex) {
      totalElapsedMs += step.durationMs;
      if (isComplete) {
        completedSteps.push(step.id);
        nodeStatuses[step.id] = "completed";
      } else {
        nodeStatuses[step.id] = "active";
      }
    } else {
      nodeStatuses[step.id] = "pending";
    }
  }

  return {
    taskId: task.id,
    activeStepIndex: clampedIndex,
    activeStepId: activeStep.id,
    activeStep,
    completedSteps,
    nodeStatuses,
    isComplete,
    totalElapsedMs,
  };
}

export function createInitialAgentState(
  task: AgentTaskDefinition
): AgentMachineState {
  return buildAgentStateAtIndex(task, 0);
}

export function advanceAgentStep(
  state: AgentMachineState,
  task: AgentTaskDefinition
): AgentMachineState {
  if (state.taskId !== task.id) {
    return createInitialAgentState(task);
  }
  if (state.isComplete) {
    return state;
  }
  return buildAgentStateAtIndex(task, state.activeStepIndex + 1);
}

export function jumpToAgentStep(
  task: AgentTaskDefinition,
  stepIndex: number
): AgentMachineState {
  return buildAgentStateAtIndex(task, stepIndex);
}

export function resetAgentState(
  task: AgentTaskDefinition
): AgentMachineState {
  return createInitialAgentState(task);
}
