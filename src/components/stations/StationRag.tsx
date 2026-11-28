"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
} from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  Check,
  Copy,
  Database,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { HardwareCard } from "@/components/ui/HardwareCard";
import { StationWrapper } from "@/components/ui/StationWrapper";
import { StatusLed } from "@/components/ui/StatusLed";
import { TactileButton } from "@/components/ui/TactileButton";
import { ToggleSwitch } from "@/components/ui/ToggleSwitch";
import {
  getKnowledgeChunks,
  RAG_QUERY_SCENARIOS,
} from "@/content/scenarios";
import type { StationId } from "@/content/types";
import { useLanguage } from "@/context/LanguageContext";
import { useSimulatedStream } from "@/hooks/useSimulatedStream";
import {
  retrieveContextChunks,
  type RetrievalMode,
  type ScoredChunk,
} from "@/core/rag-engine";
import { cn } from "@/lib/cn";

export interface StationRagProps {
  isExplored: boolean;
  markExplored: (id: StationId) => void;
  embedded?: boolean;
}

const SEARCH_MODES: readonly RetrievalMode[] = ["hybrid", "vector", "lexical"];

const PRESET_EXPECTED_CHUNK: Record<string, string> = {
  "refund-window": "KB-POL-01",
  "api-rate-limit": "KB-API-03",
  "express-shipping": "KB-SLA-02",
  "webhook-err-409": "KB-API-03",
};

function buildCustomAnswer(
  kbEnabled: boolean,
  topChunk: ScoredChunk | null,
  locale: "es" | "en"
): string {
  if (!kbEnabled) {
    return locale === "es"
      ? "Sin memoria RAG conectada, el modelo estima una respuesta genérica sin respaldo documental: usualmente asumimos ventanas estándar de 14 días, cuotas aproximadas de 1,000 rpm y cargos administrativos del 15%."
      : "Without connected RAG memory, the model guesses a generic unverified answer: we usually apply a standard 14-day window, roughly 1,000 rpm quotas, and a 15% processing fee.";
  }

  if (!topChunk) {
    return locale === "es"
      ? "No se encontraron fragmentos relevantes en el índice vectorial."
      : "No matching chunks were found in the vector index.";
  }

  if (topChunk.matchedTerms.length === 0 && topChunk.percentage <= 5) {
    return locale === "es"
      ? `Sin coincidencia en este modo (score máximo ${topChunk.percentage}% en ${topChunk.chunk.id}). Cambia a Vectorial o Híbrido (RRF), o incluye palabras clave exactas.`
      : `No direct match in this mode (top score ${topChunk.percentage}% on ${topChunk.chunk.id}). Switch to Vector or Hybrid (RRF), or include exact keywords.`;
  }

  return locale === "es"
    ? `Según ${topChunk.chunk.id} (score ${topChunk.percentage}%): ${topChunk.chunk.content}`
    : `Per ${topChunk.chunk.id} (score ${topChunk.percentage}%): ${topChunk.chunk.content}`;
}

/**
 * Station 04: Interactive Hybrid RAG pipeline (BM25 + Dense Vector + RRF)
 * comparing ungrounded parametric hallucination against verifiable grounding.
 */
export function StationRag({
  isExplored,
  markExplored,
  embedded = false,
}: StationRagProps): ReactElement {
  const { locale, dictionary } = useLanguage();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const queryInputId = useId();

  const [kbEnabled, setKbEnabled] = useState<boolean>(false);
  const [searchMode, setSearchMode] = useState<RetrievalMode>("hybrid");
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    RAG_QUERY_SCENARIOS[0].id
  );
  const [customQuery, setCustomQuery] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState<boolean>(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const activeScenario =
    RAG_QUERY_SCENARIOS.find((item) => item.id === selectedScenarioId) ??
    RAG_QUERY_SCENARIOS[0];

  const effectiveQuery =
    customQuery !== null ? customQuery : activeScenario.query[locale];

  const knowledgeChunks = getKnowledgeChunks(locale);
  const retrieval = retrieveContextChunks(
    effectiveQuery,
    knowledgeChunks,
    knowledgeChunks.length,
    searchMode
  );

  const isPresetQuery =
    customQuery === null ||
    customQuery.trim() === activeScenario.query[locale].trim();

  const expectedPresetChunkId = PRESET_EXPECTED_CHUNK[activeScenario.id];
  const topMatchedExpected =
    retrieval.topChunk !== null &&
    (expectedPresetChunkId === undefined ||
      retrieval.topChunk.chunk.id === expectedPresetChunkId) &&
    (retrieval.topChunk.matchedTerms.length > 0 ||
      retrieval.topChunk.percentage > 10);

  const shouldUsePresetGrounded = isPresetQuery && topMatchedExpected;

  const targetAnswer = !kbEnabled
    ? isPresetQuery
      ? activeScenario.hallucinatedAnswer[locale]
      : buildCustomAnswer(false, retrieval.topChunk, locale)
    : shouldUsePresetGrounded
      ? activeScenario.groundedAnswer[locale]
      : buildCustomAnswer(true, retrieval.topChunk, locale);

  const streamModeKey =
    customQuery !== null || (kbEnabled && !shouldUsePresetGrounded)
      ? searchMode
      : "preset";

  const stream = useSimulatedStream(targetAnswer, {
    charIntervalMs: 14,
    chunkSize: 3,
    streamKey: `${locale}-${kbEnabled ? "on" : "off"}-${streamModeKey}-${activeScenario.id}-${effectiveQuery}`,
  });

  const promptInspectorText = kbEnabled
    ? retrieval.augmentedPrompt
    : [
        "[SYSTEM]",
        locale === "es"
          ? "Base de conocimiento DESACTIVADA. Responde usando únicamente memoria paramétrica interna."
          : "Knowledge base DISABLED. Answer strictly from parametric training weights.",
        "",
        "[USER_QUERY]",
        effectiveQuery.trim(),
      ].join("\n");

  const pipelineSteps = [
    { key: "embed", label: dictionary.station03.pipelineSteps.embed },
    {
      key: "vectorSearch",
      label: dictionary.station03.pipelineSteps.vectorSearch,
    },
    { key: "topMatch", label: dictionary.station03.pipelineSteps.topMatch },
    { key: "inject", label: dictionary.station03.pipelineSteps.inject },
  ];

  const handleToggleKb = (nextValue: boolean): void => {
    setKbEnabled(nextValue);
    markExplored("rag");
  };

  const handleSearchModeSelect = (mode: RetrievalMode): void => {
    setSearchMode(mode);
    markExplored("rag");
  };

  const handleScenarioSelect = (scenarioId: string): void => {
    setSelectedScenarioId(scenarioId);
    setCustomQuery(null);
    markExplored("rag");
  };

  const handleQueryChange = (value: string): void => {
    setCustomQuery(value);
    markExplored("rag");
  };

  const handleCopyPrompt = async (): Promise<void> => {
    try {
      await navigator.clipboard?.writeText(promptInspectorText);
      setCopiedPrompt(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedPrompt(false);
      }, 1600);
    } catch {
      setCopiedPrompt(false);
    }
  };

  return (
    <StationWrapper
      id="rag"
      indexTag={dictionary.station03.tag}
      title={dictionary.station03.title}
      subtitle={dictionary.station03.subtitle}
      explanation={dictionary.station03.explanation}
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
          headerLabel={dictionary.station03.pipelineTitle}
          headerRight={
            <ToggleSwitch
              checked={kbEnabled}
              onChange={handleToggleKb}
              label={dictionary.station03.kbToggleLabel}
              onLabel={dictionary.station03.kbOnLabel}
              offLabel={dictionary.station03.kbOffLabel}
              ariaLabel={dictionary.station03.kbToggleAria}
            />
          }
        >
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                  {dictionary.station03.queryLabel}
                </span>
                {customQuery !== null ? (
                  <button
                    type="button"
                    onClick={() => setCustomQuery(null)}
                    className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] font-semibold uppercase text-ink hover:text-signal focus-visible:outline-2 focus-visible:outline-signal"
                  >
                    <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
                    <span>{dictionary.common.resetLabel}</span>
                  </button>
                ) : null}
              </div>

              <div className="mt-2 flex flex-wrap gap-2">
                {RAG_QUERY_SCENARIOS.map((scenario) => (
                  <TactileButton
                    key={scenario.id}
                    size="sm"
                    variant="secondary"
                    active={
                      customQuery === null && scenario.id === activeScenario.id
                    }
                    onClick={() => handleScenarioSelect(scenario.id)}
                  >
                    {scenario.label[locale]}
                  </TactileButton>
                ))}
              </div>

              <div className="mt-3">
                <label htmlFor={queryInputId} className="sr-only">
                  {dictionary.station03.queryLabel}
                </label>
                <input
                  id={queryInputId}
                  type="text"
                  value={effectiveQuery}
                  onChange={(event) => handleQueryChange(event.target.value)}
                  className="min-h-[44px] w-full border-[1.5px] border-frame bg-canvas px-3.5 py-2 font-mono text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
                />
              </div>

              <div className="mt-4 border-t-[1.5px] border-frame/20 pt-3.5">
                <span className="block font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                  {dictionary.station03.searchModeLabel}
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {SEARCH_MODES.map((mode) => (
                    <TactileButton
                      key={mode}
                      size="sm"
                      variant="secondary"
                      active={searchMode === mode}
                      onClick={() => handleSearchModeSelect(mode)}
                    >
                      {dictionary.station03.searchModes[mode].label}
                    </TactileButton>
                  ))}
                </div>
                <p className="mt-2 font-mono text-[11px] leading-relaxed text-muted">
                  {dictionary.station03.searchModes[searchMode].hint}
                </p>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-5">
              <div className="grid grid-cols-2 gap-2">
                {pipelineSteps.map((step, index) => (
                  <motion.div
                    key={step.key}
                    initial={false}
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : {
                            opacity: kbEnabled ? 1 : 0.65,
                            y: kbEnabled ? 0 : 1,
                          }
                    }
                    transition={{
                      duration: 0.18,
                      delay: kbEnabled && !prefersReducedMotion ? index * 0.05 : 0,
                    }}
                    className={cn(
                      "flex min-h-[54px] items-center justify-between gap-2 border-[1.5px] border-frame px-3 py-2",
                      kbEnabled ? "bg-surface" : "bg-inset"
                    )}
                  >
                    <span className="font-mono text-[11px] font-bold text-ink">
                      {step.label}
                    </span>
                    <StatusLed
                      size="sm"
                      tone={kbEnabled ? "online" : "idle"}
                      pulse={kbEnabled && index === 3}
                    />
                  </motion.div>
                ))}
              </div>

              {!kbEnabled ? (
                <p className="mt-2.5 border-[1.5px] border-frame bg-amber/20 dark:bg-amber/15 px-3 py-2 font-mono text-[11px] text-ink">
                  {dictionary.station03.noContextNotice}
                </p>
              ) : null}
            </div>
          </div>
        </HardwareCard>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="min-w-0 space-y-5 lg:col-span-6">
            <HardwareCard
              surface="paper"
              shadow="sm"
              headerLabel={dictionary.common.liveOutputLabel}
              headerRight={
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 border-[1.5px] border-frame px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em]",
                    kbEnabled
                      ? "bg-teal text-on-accent"
                      : "bg-amber text-on-accent"
                  )}
                >
                  {kbEnabled ? (
                    <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.75} />
                  )}
                  <span>
                    {kbEnabled
                      ? dictionary.station03.onVerifiedBadge
                      : dictionary.station03.offWarningBadge}
                  </span>
                </span>
              }
            >
              <p className="font-mono text-xs text-muted">
                {kbEnabled
                  ? dictionary.station03.onExplanation
                  : dictionary.station03.offExplanation}
              </p>

              <div
                className={cn(
                  "mt-4 min-h-[120px] border-[1.5px] border-frame p-4",
                  kbEnabled ? "bg-canvas" : "bg-amber/10 dark:bg-amber/15"
                )}
              >
                <p className="text-sm leading-relaxed text-ink sm:text-base">
                  {stream.displayedText}
                  {stream.isStreaming ? (
                    <span
                      aria-hidden="true"
                      className="ml-1 inline-block h-4 w-2 translate-y-0.5 bg-signal"
                    />
                  ) : null}
                </p>
              </div>
            </HardwareCard>

            <HardwareCard
              surface="terminal"
              shadow="sm"
              headerLabel={dictionary.station03.promptInspectorTitle}
              headerRight={
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-terminal-border bg-terminal px-2.5 py-1 font-mono text-[11px] font-semibold text-terminal-ink hover:border-signal hover:text-signal focus-visible:outline-2 focus-visible:outline-signal"
                >
                  {copiedPrompt ? (
                    <Check className="h-3.5 w-3.5 text-teal" strokeWidth={1.75} />
                  ) : (
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                  )}
                  <span>
                    {copiedPrompt
                      ? dictionary.common.copiedLabel
                      : dictionary.common.copyLabel}
                  </span>
                </button>
              }
            >
              <pre className="overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-terminal-ink/95">
                {promptInspectorText}
              </pre>
            </HardwareCard>
          </div>

          <div className="min-w-0 lg:col-span-6">
            <HardwareCard
              surface="paper"
              shadow="sm"
              headerLabel={dictionary.station03.chunkInspectorTitle}
              headerRight={
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-muted">
                  <Database className="h-3.5 w-3.5 text-ink" strokeWidth={1.75} />
                  {dictionary.station03.kbCorpusTitle}: {retrieval.rankedChunks.length}
                </span>
              }
            >
              <div className="space-y-3">
                {retrieval.rankedChunks.map((item, idx) => {
                  const isTopMatch = idx === 0 && kbEnabled;
                  return (
                    <div
                      key={item.chunk.id}
                      className={cn(
                        "border-[1.5px] border-frame p-3.5 transition-colors",
                        isTopMatch
                          ? "bg-surface ring-2 ring-teal shadow-tactile"
                          : kbEnabled
                            ? "bg-canvas"
                            : "bg-inset/70 opacity-75"
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={cn(
                              "border border-frame px-2 py-0.5 font-mono text-[10px] font-bold uppercase",
                              isTopMatch
                                ? "bg-teal text-on-accent"
                                : "bg-inset text-ink"
                            )}
                          >
                            {item.chunk.id}
                          </span>
                          <span className="text-xs font-bold text-ink sm:text-sm">
                            {item.chunk.title}
                          </span>
                        </div>

                        <span className="font-mono text-xs font-bold text-ink tabular-nums">
                          {dictionary.station03.similarityLabel}:{" "}
                          {item.percentage}%
                        </span>
                      </div>

                      <div className="mt-2 h-2.5 w-full overflow-hidden border border-frame bg-inset">
                        <motion.div
                          initial={false}
                          animate={{ width: `${item.percentage}%` }}
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 280, damping: 28 }
                          }
                          className={cn(
                            "h-full",
                            isTopMatch ? "bg-teal" : "bg-ink/60"
                          )}
                        />
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-2 font-mono text-[10px] font-semibold text-ink tabular-nums">
                        <span
                          className={cn(
                            "border border-frame/50 px-2 py-0.5",
                            searchMode === "lexical"
                              ? "bg-signal/25 text-ink"
                              : "bg-surface text-ink"
                          )}
                        >
                          {dictionary.station03.lexicalLabel}:{" "}
                          {Math.round(item.lexicalScore * 100)}%
                        </span>
                        <span
                          className={cn(
                            "border border-frame/50 px-2 py-0.5",
                            searchMode === "vector"
                              ? "bg-teal/25 text-ink"
                              : "bg-surface text-ink"
                          )}
                        >
                          {dictionary.station03.vectorLabel}:{" "}
                          {Math.round(item.vectorScore * 100)}%
                        </span>
                      </div>

                      <p className="mt-2.5 text-xs leading-relaxed text-ink/90">
                        {item.chunk.content}
                      </p>

                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-muted">
                        <span>{item.chunk.source}</span>
                        {item.matchedTerms.length > 0 ? (
                          <div className="flex flex-wrap items-center gap-1">
                            <span>{dictionary.station03.matchedTermsLabel}:</span>
                            {item.matchedTerms.map((term) => (
                              <span
                                key={term}
                                className="border border-frame/50 bg-surface px-1.5 py-0.5 text-ink"
                              >
                                {term}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </HardwareCard>
          </div>
        </div>
      </div>
    </StationWrapper>
  );
}
