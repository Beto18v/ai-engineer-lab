"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactElement,
} from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  User,
} from "lucide-react";
import { HardwareCard } from "@/components/ui/HardwareCard";
import { StationWrapper } from "@/components/ui/StationWrapper";
import { StatusLed } from "@/components/ui/StatusLed";
import { TactileButton } from "@/components/ui/TactileButton";
import { GUARDRAIL_PRESETS } from "@/content/scenarios";
import type { StationId } from "@/content/types";
import { useLanguage } from "@/context/LanguageContext";
import {
  evaluateGuardrails,
  type GuardrailCheckStatus,
  type GuardrailDecision,
  type GuardrailScenarioType,
} from "@/core/guardrails";
import { useSimulatedStream } from "@/hooks/useSimulatedStream";
import { cn } from "@/lib/cn";

export interface StationProductionProps {
  isExplored: boolean;
  markExplored: (id: StationId) => void;
  embedded?: boolean;
}

const DECISION_STYLE_MAP: Record<
  GuardrailDecision,
  { badge: string; panel: string; led: "online" | "amber" | "danger" }
> = {
  PASS: {
    badge: "bg-teal text-on-accent",
    panel: "bg-canvas",
    led: "online",
  },
  FALLBACK: {
    badge: "bg-amber text-on-accent",
    panel: "bg-amber/10 dark:bg-amber/15",
    led: "amber",
  },
  BLOCK: {
    badge: "bg-red text-white",
    panel: "bg-red/10 dark:bg-red/15",
    led: "danger",
  },
};

const CHECK_STATUS_BADGE: Record<GuardrailCheckStatus, string> = {
  PASS: "bg-teal text-on-accent",
  WARN: "bg-amber text-on-accent",
  FAIL: "bg-red text-white",
};

function DecisionIcon({
  decision,
}: {
  decision: GuardrailDecision;
}): ReactElement {
  if (decision === "PASS") {
    return <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={1.75} />;
  }
  if (decision === "FALLBACK") {
    return <AlertTriangle className="h-4 w-4 shrink-0" strokeWidth={1.75} />;
  }
  return <ShieldAlert className="h-4 w-4 shrink-0" strokeWidth={1.75} />;
}

/**
 * Station 05: Production guardrails split-view comparing end-user chat output
 * with policy evaluation checks, risk scoring, schema status, and JSON trace.
 */
export function StationProduction({
  isExplored,
  markExplored,
  embedded = false,
}: StationProductionProps): ReactElement {
  const { locale, dictionary } = useLanguage();
  const inputId = useId();

  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    GUARDRAIL_PRESETS[0].id
  );
  const [draftCustomInput, setDraftCustomInput] = useState<string | null>(null);
  const [submittedCustomInput, setSubmittedCustomInput] = useState<
    string | null
  >(null);
  const [evalCount, setEvalCount] = useState<number>(0);
  const [copiedTelemetry, setCopiedTelemetry] = useState<boolean>(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const activePreset =
    GUARDRAIL_PRESETS.find((preset) => preset.id === selectedPresetId) ??
    GUARDRAIL_PRESETS[0];

  const inputValue =
    draftCustomInput !== null ? draftCustomInput : activePreset.prompt[locale];

  const evaluatedInput =
    submittedCustomInput !== null
      ? submittedCustomInput
      : activePreset.prompt[locale];

  const evaluatedHint: GuardrailScenarioType | undefined =
    submittedCustomInput === null ? activePreset.scenarioType : undefined;

  const evaluation = useMemo(
    () => evaluateGuardrails(evaluatedInput, locale, evaluatedHint),
    [evaluatedHint, evaluatedInput, locale]
  );

  const responseStream = useSimulatedStream(evaluation.userFacingResponse, {
    charIntervalMs: 13,
    chunkSize: 3,
    streamKey: `${locale}-${evalCount}-${evaluatedInput}`,
  });

  const formattedTelemetry = useMemo(
    () => JSON.stringify(evaluation.telemetryPayload, null, 2),
    [evaluation.telemetryPayload]
  );

  const handleSelectPreset = (presetId: string): void => {
    setSelectedPresetId(presetId);
    setDraftCustomInput(null);
    setSubmittedCustomInput(null);
    setEvalCount((prev) => prev + 1);
    markExplored("production");
  };

  const handleEvaluateSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setSubmittedCustomInput(inputValue);
    setEvalCount((prev) => prev + 1);
    markExplored("production");
  };

  const handleReset = (): void => {
    setDraftCustomInput(null);
    setSubmittedCustomInput(null);
    setEvalCount((prev) => prev + 1);
  };

  const handleCopyTelemetry = async (): Promise<void> => {
    try {
      await navigator.clipboard?.writeText(formattedTelemetry);
      setCopiedTelemetry(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedTelemetry(false);
      }, 1600);
    } catch {
      setCopiedTelemetry(false);
    }
  };

  const decisionTheme = DECISION_STYLE_MAP[evaluation.decision];

  return (
    <StationWrapper
      id="production"
      indexTag={dictionary.station05.tag}
      title={dictionary.station05.title}
      subtitle={dictionary.station05.subtitle}
      explanation={dictionary.station05.explanation}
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
          headerLabel={dictionary.station05.presetSelectorLabel}
          headerRight={
            draftCustomInput !== null || submittedCustomInput !== null ? (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] font-semibold uppercase text-ink hover:text-signal focus-visible:outline-2 focus-visible:outline-signal"
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
                <span>{dictionary.common.resetLabel}</span>
              </button>
            ) : null
          }
        >
          <div className="flex flex-wrap gap-2">
            {GUARDRAIL_PRESETS.map((preset) => (
              <TactileButton
                key={preset.id}
                size="sm"
                variant="secondary"
                active={
                  draftCustomInput === null &&
                  submittedCustomInput === null &&
                  preset.id === activePreset.id
                }
                onClick={() => handleSelectPreset(preset.id)}
              >
                {preset.label[locale]}
              </TactileButton>
            ))}
          </div>

          <form onSubmit={handleEvaluateSubmit} className="mt-4">
            <label
              htmlFor={inputId}
              className="block font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-muted"
            >
              {dictionary.station05.inputLabel}
            </label>

            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-stretch">
              <input
                id={inputId}
                type="text"
                value={inputValue}
                onChange={(event) => setDraftCustomInput(event.target.value)}
                placeholder={dictionary.station05.inputPlaceholder}
                className="min-h-[44px] flex-1 border-[1.5px] border-frame bg-canvas px-3.5 py-2 font-mono text-sm text-ink placeholder:text-muted/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
              />
              <TactileButton type="submit" variant="primary" size="md">
                {dictionary.station05.evaluateButtonLabel}
              </TactileButton>
            </div>
          </form>
        </HardwareCard>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <HardwareCard
            className="min-w-0"
            surface="paper"
            shadow="sm"
            headerLabel={dictionary.station05.splitViews.userChatTitle}
            headerRight={
              <StatusLed
                size="sm"
                tone={decisionTheme.led}
                pulse={evaluation.decision !== "PASS"}
                label={evaluation.decision}
              />
            }
          >
            <div className="space-y-4">
              <div className="border-[1.5px] border-frame bg-inset p-3.5">
                <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-muted">
                  <User className="h-3.5 w-3.5 text-ink" strokeWidth={1.75} />
                  <span>{dictionary.station05.inputLabel}</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-ink">
                  {evaluatedInput || "—"}
                </p>
              </div>

              <div
                className={cn(
                  "flex items-center justify-between gap-2 border-[1.5px] border-frame px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-[0.06em]",
                  decisionTheme.badge
                )}
              >
                <span className="inline-flex items-center gap-2">
                  <DecisionIcon decision={evaluation.decision} />
                  <span>{dictionary.station05.decisions[evaluation.decision]}</span>
                </span>
                <span className="tabular-nums">{evaluation.latencyMs} ms</span>
              </div>

              <div
                className={cn(
                  "min-h-[148px] border-[1.5px] border-frame p-4",
                  decisionTheme.panel
                )}
              >
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
                  {dictionary.common.liveOutputLabel}
                </span>
                <p className="mt-2 text-sm leading-relaxed text-ink sm:text-base">
                  {responseStream.displayedText}
                  {responseStream.isStreaming ? (
                    <span
                      aria-hidden="true"
                      className="ml-1 inline-block h-4 w-2 translate-y-0.5 bg-signal"
                    />
                  ) : null}
                </p>
              </div>
            </div>
          </HardwareCard>

          <div className="min-w-0 space-y-5">
            <HardwareCard
              className="min-w-0"
              surface="paper"
              shadow="sm"
              headerLabel={dictionary.station05.splitViews.engineeringPanelTitle}
              headerRight={
                <span className="font-mono text-[11px] font-semibold text-muted tabular-nums">
                  {evaluation.telemetryPayload.requestId}
                </span>
              }
            >
              <dl className="grid grid-cols-2 gap-2.5">
                <div className="border-[1.5px] border-frame bg-canvas p-2.5">
                  <dt className="font-mono text-[10px] font-semibold uppercase text-muted">
                    {dictionary.station05.metrics.decision}
                  </dt>
                  <dd className="mt-1">
                    <span
                      className={cn(
                        "inline-block border border-frame px-2 py-0.5 font-mono text-xs font-bold",
                        decisionTheme.badge
                      )}
                    >
                      {evaluation.decision}
                    </span>
                  </dd>
                </div>

                <div className="border-[1.5px] border-frame bg-canvas p-2.5">
                  <dt className="font-mono text-[10px] font-semibold uppercase text-muted">
                    {dictionary.station05.metrics.latency}
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-bold text-ink tabular-nums">
                    {evaluation.latencyMs} ms
                  </dd>
                </div>

                <div className="border-[1.5px] border-frame bg-canvas p-2.5">
                  <dt className="font-mono text-[10px] font-semibold uppercase text-muted">
                    {dictionary.station05.metrics.riskScore}
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-bold text-ink tabular-nums">
                    {evaluation.riskScore} / 100
                  </dd>
                </div>

                <div className="border-[1.5px] border-frame bg-canvas p-2.5">
                  <dt className="font-mono text-[10px] font-semibold uppercase text-muted">
                    {dictionary.station05.metrics.schemaStatus}
                  </dt>
                  <dd className="mt-1 font-mono text-xs font-bold text-ink">
                    <span
                      className={cn(
                        "mr-1.5 inline-block border border-frame px-1.5 py-0.5 text-[10px]",
                        evaluation.schemaValid
                          ? "bg-teal text-on-accent"
                          : "bg-amber text-on-accent"
                      )}
                    >
                      {evaluation.schemaValid
                        ? dictionary.station05.metrics.schemaValid
                        : dictionary.station05.metrics.schemaInvalid}
                    </span>
                    <span className="break-all text-[11px] text-muted">
                      {evaluation.schemaName}
                    </span>
                  </dd>
                </div>
              </dl>

              <div className="mt-4">
                <h3 className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-ink">
                  {dictionary.station05.checksTitle}
                </h3>
                <ul className="mt-2.5 space-y-2">
                  {evaluation.checks.map((check) => (
                    <li
                      key={check.id}
                      className="border-[1.5px] border-frame bg-canvas p-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-ink">
                          {check.name}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] text-muted tabular-nums">
                            {check.latencyMs} ms
                          </span>
                          <span
                            className={cn(
                              "border border-frame px-2 py-0.5 font-mono text-[10px] font-bold uppercase",
                              CHECK_STATUS_BADGE[check.status]
                            )}
                          >
                            {check.status}
                          </span>
                        </div>
                      </div>
                      <p className="mt-1 text-xs text-muted">{check.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </HardwareCard>

            <HardwareCard
              className="min-w-0"
              surface="terminal"
              shadow="sm"
              headerLabel={dictionary.station05.jsonPayloadTitle}
              headerRight={
                <button
                  type="button"
                  onClick={handleCopyTelemetry}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-terminal-border bg-terminal px-2.5 py-1 font-mono text-[11px] font-semibold text-terminal-ink hover:border-signal hover:text-signal focus-visible:outline-2 focus-visible:outline-signal"
                >
                  {copiedTelemetry ? (
                    <Check className="h-3.5 w-3.5 text-teal" strokeWidth={1.75} />
                  ) : (
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                  )}
                  <span>
                    {copiedTelemetry
                      ? dictionary.common.copiedLabel
                      : dictionary.common.copyLabel}
                  </span>
                </button>
              }
            >
              <div className="mb-2 flex items-center gap-2 font-mono text-[11px] text-terminal-ink/70">
                <Terminal className="h-3.5 w-3.5 text-signal" strokeWidth={1.75} />
                <span>{evaluation.schemaName}</span>
              </div>
              <pre className="max-h-[260px] overflow-auto whitespace-pre font-mono text-xs leading-relaxed text-terminal-ink/95">
                {formattedTelemetry}
              </pre>
            </HardwareCard>
          </div>
        </div>
      </div>
    </StationWrapper>
  );
}
