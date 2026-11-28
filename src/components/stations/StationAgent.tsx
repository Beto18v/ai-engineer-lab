"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
} from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Check,
  Copy,
  Pause,
  Play,
  RotateCcw,
  StepForward,
  Terminal,
} from "lucide-react";
import { HardwareCard } from "@/components/ui/HardwareCard";
import { StationWrapper } from "@/components/ui/StationWrapper";
import { StatusLed } from "@/components/ui/StatusLed";
import { TactileButton } from "@/components/ui/TactileButton";
import { getAgentTasks } from "@/content/scenarios";
import type { StationId } from "@/content/types";
import { useLanguage } from "@/context/LanguageContext";
import {
  advanceAgentStep,
  createInitialAgentState,
  jumpToAgentStep,
  resetAgentState,
  type AgentMachineState,
  type AgentNodeStatus,
} from "@/core/agent-machine";
import { useSimulatedStream } from "@/hooks/useSimulatedStream";
import { cn } from "@/lib/cn";

export interface StationAgentProps {
  isExplored: boolean;
  markExplored: (id: StationId) => void;
  embedded?: boolean;
}

const NODE_LED_TONE: Record<AgentNodeStatus, "idle" | "signal" | "online"> = {
  pending: "idle",
  active: "signal",
  completed: "online",
};

/**
 * Station 04: Finite-state tool-calling agent pipeline with step-by-step
 * execution controls, interactive node inspection, and JSON payload viewer.
 */
export function StationAgent({
  isExplored,
  markExplored,
  embedded = false,
}: StationAgentProps): ReactElement {
  const { locale, dictionary } = useLanguage();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const tasks = useMemo(() => getAgentTasks(locale), [locale]);
  const [selectedTaskId, setSelectedTaskId] = useState<string>(tasks[0].id);
  const [fsmState, setFsmState] = useState<AgentMachineState>(() =>
    createInitialAgentState(tasks[0])
  );
  const [isAutoRunning, setIsAutoRunning] = useState<boolean>(false);
  const [copiedPayload, setCopiedPayload] = useState<boolean>(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const activeTask =
    tasks.find((task) => task.id === selectedTaskId) ?? tasks[0];

  const localizedState = useMemo(() => {
    const index =
      fsmState.taskId === activeTask.id ? fsmState.activeStepIndex : 0;
    return jumpToAgentStep(activeTask, index);
  }, [activeTask, fsmState.activeStepIndex, fsmState.taskId]);

  const effectiveAutoRunning = isAutoRunning && !localizedState.isComplete;

  useEffect(() => {
    if (!effectiveAutoRunning) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setFsmState((prev) => advanceAgentStep(prev, activeTask));
    }, 950);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [activeTask, effectiveAutoRunning]);

  const finalStream = useSimulatedStream(activeTask.finalAnswer, {
    enabled: localizedState.isComplete,
    charIntervalMs: 14,
    chunkSize: 3,
    streamKey: `${activeTask.id}-${locale}-${localizedState.isComplete ? "done" : "pending"}`,
  });

  const formattedPayload = useMemo(
    () => JSON.stringify(localizedState.activeStep.payloadJson, null, 2),
    [localizedState.activeStep.payloadJson]
  );

  const handleSelectTask = (taskId: string): void => {
    const target = tasks.find((item) => item.id === taskId) ?? tasks[0];
    setIsAutoRunning(false);
    setSelectedTaskId(target.id);
    setFsmState(createInitialAgentState(target));
    markExplored("agent");
  };

  const handleStepForward = (): void => {
    setIsAutoRunning(false);
    setFsmState((prev) =>
      advanceAgentStep(
        prev.taskId === activeTask.id
          ? prev
          : createInitialAgentState(activeTask),
        activeTask
      )
    );
    markExplored("agent");
  };

  const handleToggleAutoRun = (): void => {
    if (effectiveAutoRunning) {
      setIsAutoRunning(false);
      return;
    }

    if (localizedState.isComplete) {
      setFsmState(resetAgentState(activeTask));
    }
    setIsAutoRunning(true);
    markExplored("agent");
  };

  const handleReset = (): void => {
    setIsAutoRunning(false);
    setFsmState(resetAgentState(activeTask));
  };

  const handleNodeClick = (stepIndex: number): void => {
    setIsAutoRunning(false);
    setFsmState(jumpToAgentStep(activeTask, stepIndex));
    markExplored("agent");
  };

  const handleCopyPayload = async (): Promise<void> => {
    try {
      await navigator.clipboard?.writeText(formattedPayload);
      setCopiedPayload(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedPayload(false);
      }, 1600);
    } catch {
      setCopiedPayload(false);
    }
  };

  return (
    <StationWrapper
      id="agent"
      indexTag={dictionary.station04.tag}
      title={dictionary.station04.title}
      subtitle={dictionary.station04.subtitle}
      explanation={dictionary.station04.explanation}
      isExplored={isExplored}
      exploredLabel={dictionary.common.exploredLabel}
      pendingLabel={dictionary.common.pendingLabel}
      embedded={embedded}
      onVisible={markExplored}
    >
      <div className="space-y-6">
        <HardwareCard
          surface="paper"
          shadow="sm"
          headerLabel={dictionary.station04.taskSelectorLabel}
          headerRight={
            <span className="font-mono text-[11px] font-semibold text-ink tabular-nums">
              {dictionary.station04.stepCounterLabel}{" "}
              {localizedState.activeStepIndex + 1}/{activeTask.steps.length} |{" "}
              {dictionary.station04.elapsedLabel}:{" "}
              {localizedState.totalElapsedMs} ms
            </span>
          }
        >
          <div className="flex flex-wrap gap-2">
            {tasks.map((task) => (
              <TactileButton
                key={task.id}
                size="sm"
                variant="secondary"
                active={task.id === activeTask.id}
                onClick={() => handleSelectTask(task.id)}
              >
                {task.title}
              </TactileButton>
            ))}
          </div>

          <div className="mt-4 flex flex-col justify-between gap-4 border-[1.5px] border-frame bg-inset p-3.5 lg:flex-row lg:items-center">
            <div className="min-w-0">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
                {dictionary.station04.userGoalLabel}
              </span>
              <p className="mt-1 text-sm font-bold text-ink">
                {activeTask.userPrompt}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {activeTask.description}
              </p>
            </div>

            <div className="flex flex-wrap shrink-0 gap-2">
              <TactileButton
                variant="primary"
                size="sm"
                disabled={localizedState.isComplete}
                onClick={handleStepForward}
                icon={<StepForward className="h-4 w-4" strokeWidth={1.75} />}
              >
                {dictionary.station04.controls.stepForward}
              </TactileButton>

              <TactileButton
                variant="secondary"
                size="sm"
                active={effectiveAutoRunning}
                onClick={handleToggleAutoRun}
                icon={
                  effectiveAutoRunning ? (
                    <Pause className="h-4 w-4" strokeWidth={1.75} />
                  ) : (
                    <Play className="h-4 w-4" strokeWidth={1.75} />
                  )
                }
              >
                {effectiveAutoRunning
                  ? dictionary.station04.controls.pause
                  : dictionary.station04.controls.autoRun}
              </TactileButton>

              <TactileButton
                variant="ghost"
                size="sm"
                onClick={handleReset}
                icon={<RotateCcw className="h-4 w-4" strokeWidth={1.75} />}
              >
                {dictionary.station04.controls.reset}
              </TactileButton>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {activeTask.steps.map((step, index) => {
              const status = localizedState.nodeStatuses[step.id];
              const isSelected = localizedState.activeStepIndex === index;

              return (
                <button
                  key={step.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleNodeClick(index)}
                  className={cn(
                    "relative flex min-h-[82px] cursor-pointer flex-col justify-between border-[1.5px] border-frame p-3 text-left transition-[transform,box-shadow,background-color] duration-100 motion-reduce:transition-none",
                    isSelected
                      ? "bg-surface shadow-none translate-x-[1px] translate-y-[1px]"
                      : status === "completed"
                        ? "bg-canvas shadow-tactile-sm hover:-translate-y-0.5"
                        : "bg-inset shadow-tactile-sm hover:-translate-y-0.5",
                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
                  )}
                >
                  {isSelected ? (
                    <motion.span
                      layoutId="agent-active-node"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 460, damping: 32 }
                      }
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-1 bg-signal"
                    />
                  ) : null}

                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold tabular-nums text-muted">
                      0{index + 1}
                    </span>
                    <StatusLed
                      size="sm"
                      tone={NODE_LED_TONE[status]}
                      pulse={status === "active"}
                      label={dictionary.station04.statusLabels[status]}
                      className="[&>span:last-child]:text-[9px]"
                    />
                  </div>

                  <div className="mt-2 flex items-end justify-between gap-2">
                    <span className="font-mono text-xs font-bold leading-tight text-ink">
                      {dictionary.station04.nodeNames[step.id]}
                    </span>
                    <span className="font-mono text-[10px] text-muted tabular-nums">
                      {step.durationMs}ms
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </HardwareCard>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="min-w-0 space-y-5 lg:col-span-6">
            <HardwareCard
              surface="paper"
              shadow="sm"
              headerLabel={`${dictionary.station04.stepCounterLabel} 0${localizedState.activeStepIndex + 1} // ${dictionary.station04.nodeNames[localizedState.activeStepId]}`}
              headerRight={
                <span className="font-mono text-[11px] font-semibold text-ink tabular-nums">
                  {localizedState.activeStep.durationMs} ms
                </span>
              }
            >
              <h3 className="text-base font-bold text-ink">
                {localizedState.activeStep.label}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {localizedState.activeStep.summary}
              </p>

              <div className="mt-4 flex items-center justify-between border-t-[1.5px] border-frame/20 pt-3 font-mono text-xs text-muted">
                <span>{dictionary.station04.elapsedLabel}</span>
                <span className="font-bold text-ink tabular-nums">
                  {localizedState.totalElapsedMs} ms
                </span>
              </div>
            </HardwareCard>

            <HardwareCard
              surface="paper"
              shadow="sm"
              headerLabel={dictionary.station04.finalOutputTitle}
              headerRight={
                <StatusLed
                  size="sm"
                  tone={localizedState.isComplete ? "online" : "idle"}
                  pulse={localizedState.isComplete}
                  label={
                    localizedState.isComplete
                      ? dictionary.station04.statusLabels.completed
                      : dictionary.station04.statusLabels.pending
                  }
                />
              }
            >
              {localizedState.isComplete ? (
                <div className="border-[1.5px] border-frame bg-canvas p-4">
                  <p className="text-sm font-medium leading-relaxed text-ink sm:text-base">
                    {finalStream.displayedText}
                    {finalStream.isStreaming ? (
                      <span
                        aria-hidden="true"
                        className="ml-1 inline-block h-4 w-2 translate-y-0.5 bg-teal"
                      />
                    ) : null}
                  </p>
                </div>
              ) : (
                <p className="border-[1.5px] border-dashed border-frame/40 bg-canvas px-4 py-6 text-center font-mono text-xs text-muted">
                  {dictionary.station04.finalOutputPending}
                </p>
              )}
            </HardwareCard>
          </div>

          <div className="min-w-0 lg:col-span-6">
            <HardwareCard
              surface="terminal"
              shadow="sm"
              headerLabel={`${dictionary.station04.jsonInspectorTitle} // ${localizedState.activeStep.payloadTitle}`}
              headerRight={
                <button
                  type="button"
                  onClick={handleCopyPayload}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-terminal-border bg-terminal px-2.5 py-1 font-mono text-[11px] font-semibold text-terminal-ink hover:border-signal hover:text-signal focus-visible:outline-2 focus-visible:outline-signal"
                >
                  {copiedPayload ? (
                    <Check className="h-3.5 w-3.5 text-teal" strokeWidth={1.75} />
                  ) : (
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                  )}
                  <span>
                    {copiedPayload
                      ? dictionary.common.copiedLabel
                      : dictionary.common.copyLabel}
                  </span>
                </button>
              }
            >
              <div className="mb-2.5 flex items-center gap-2 font-mono text-[11px] text-terminal-ink/70">
                <Terminal className="h-3.5 w-3.5 text-signal" strokeWidth={1.75} />
                <span>{localizedState.activeStep.payloadTitle}</span>
              </div>
              <pre className="overflow-x-auto whitespace-pre font-mono text-xs leading-relaxed text-terminal-ink/95">
                {formattedPayload}
              </pre>
            </HardwareCard>
          </div>
        </div>
      </div>
    </StationWrapper>
  );
}
