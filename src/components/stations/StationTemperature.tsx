"use client";

import { useEffect, useMemo, useState, type ReactElement } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Dices, Pause, Play, RotateCcw } from "lucide-react";
import { HardwareCard } from "@/components/ui/HardwareCard";
import { StationWrapper } from "@/components/ui/StationWrapper";
import { TactileButton } from "@/components/ui/TactileButton";
import { TactileSlider } from "@/components/ui/TactileSlider";
import { TEMPERATURE_SCENARIOS } from "@/content/scenarios";
import type { StationId } from "@/content/types";
import { useLanguage } from "@/context/LanguageContext";
import {
  computeSoftmaxProbabilities,
  sampleNextToken,
  type ProbabilityRegime,
  type SampledTokenResult,
} from "@/core/probability";
import { cn } from "@/lib/cn";

export interface StationTemperatureProps {
  isExplored: boolean;
  markExplored: (id: StationId) => void;
  embedded?: boolean;
}

interface SampleHistoryState {
  key: string;
  entries: SampledTokenResult[];
}

const REGIME_BADGE_MAP: Record<ProbabilityRegime, string> = {
  deterministic: "bg-teal text-on-accent",
  balanced: "bg-surface text-ink",
  creative: "bg-amber text-on-accent",
  chaotic: "bg-red text-white",
};

const MAX_AUTO_SAMPLES = 10;

/**
 * Station 02: Real-time Softmax next-token probability distribution and
 * temperature-controlled stochastic sampling simulator.
 */
export function StationTemperature({
  isExplored,
  markExplored,
  embedded = false,
}: StationTemperatureProps): ReactElement {
  const { locale, dictionary } = useLanguage();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [scenarioId, setScenarioId] = useState<string>(
    TEMPERATURE_SCENARIOS[0].id
  );
  const [temperature, setTemperature] = useState<number>(0.6);
  const [isAutoSampling, setIsAutoSampling] = useState<boolean>(false);

  const activeScenario =
    TEMPERATURE_SCENARIOS.find((scenario) => scenario.id === scenarioId) ??
    TEMPERATURE_SCENARIOS[0];

  const streamKey = `${activeScenario.id}:${locale}`;
  const [historyState, setHistoryState] = useState<SampleHistoryState>({
    key: streamKey,
    entries: [],
  });

  const sampledEntries = useMemo(
    () => (historyState.key === streamKey ? historyState.entries : []),
    [historyState, streamKey]
  );

  const distribution = useMemo(
    () =>
      computeSoftmaxProbabilities(
        activeScenario.candidates[locale],
        temperature
      ),
    [activeScenario, locale, temperature]
  );

  const lastSample =
    sampledEntries.length > 0
      ? sampledEntries[sampledEntries.length - 1]
      : null;

  const autoSamplingActive =
    isAutoSampling && sampledEntries.length < MAX_AUTO_SAMPLES;

  useEffect(() => {
    if (!autoSamplingActive) {
      return;
    }

    const intervalId = window.setInterval(() => {
      const nextDraw = sampleNextToken(distribution.probabilities);
      setHistoryState((prev) => {
        const current = prev.key === streamKey ? prev.entries : [];
        if (current.length >= MAX_AUTO_SAMPLES) {
          return prev;
        }
        return {
          key: streamKey,
          entries: [...current, nextDraw],
        };
      });
    }, 750);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [autoSamplingActive, distribution.probabilities, streamKey]);

  const handleScenarioSelect = (nextScenarioId: string): void => {
    setIsAutoSampling(false);
    setScenarioId(nextScenarioId);
    markExplored("temperature");
  };

  const handleTemperatureChange = (nextTemperature: number): void => {
    setTemperature(nextTemperature);
    markExplored("temperature");
  };

  const handleSampleOnce = (): void => {
    const sampled = sampleNextToken(distribution.probabilities);
    setHistoryState((prev) => {
      const current = prev.key === streamKey ? prev.entries : [];
      return {
        key: streamKey,
        entries: [...current, sampled].slice(-MAX_AUTO_SAMPLES),
      };
    });
    markExplored("temperature");
  };

  const handleToggleAutoSample = (): void => {
    if (autoSamplingActive) {
      setIsAutoSampling(false);
      return;
    }

    if (sampledEntries.length >= MAX_AUTO_SAMPLES) {
      setHistoryState({ key: streamKey, entries: [] });
    }
    setIsAutoSampling(true);
    markExplored("temperature");
  };

  const handleReset = (): void => {
    setIsAutoSampling(false);
    setHistoryState({ key: streamKey, entries: [] });
  };

  const topProbability = distribution.probabilities[0]?.percentage ?? 0;

  return (
    <StationWrapper
      id="temperature"
      indexTag={dictionary.station02.tag}
      title={dictionary.station02.title}
      subtitle={dictionary.station02.subtitle}
      explanation={dictionary.station02.explanation}
      isExplored={isExplored}
      exploredLabel={dictionary.common.exploredLabel}
      pendingLabel={dictionary.common.pendingLabel}
      embedded={embedded}
      onVisible={markExplored}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-5 lg:col-span-5">
          <HardwareCard
            surface="paper"
            shadow="sm"
            headerLabel={dictionary.station02.scenarioLabel}
            headerRight={
              <span
                className={cn(
                  "border-[1.5px] border-frame px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em]",
                  REGIME_BADGE_MAP[distribution.regime]
                )}
              >
                {dictionary.station02.regimes[distribution.regime]}
              </span>
            }
          >
            <div className="flex flex-wrap gap-2">
              {TEMPERATURE_SCENARIOS.map((scenario) => (
                <TactileButton
                  key={scenario.id}
                  size="sm"
                  variant="secondary"
                  active={scenario.id === activeScenario.id}
                  onClick={() => handleScenarioSelect(scenario.id)}
                >
                  {scenario.label[locale]}
                </TactileButton>
              ))}
            </div>

            <div className="mt-4 border-[1.5px] border-frame bg-inset p-3.5">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
                {dictionary.station02.promptPrefixLabel}
              </span>
              <p className="mt-1.5 font-mono text-sm font-medium leading-relaxed text-ink">
                {activeScenario.promptPrefix[locale]}
              </p>
            </div>

            <div className="mt-5">
              <TactileSlider
                value={temperature}
                min={0}
                max={1.5}
                step={0.05}
                onChange={handleTemperatureChange}
                label={dictionary.station02.temperatureLabel}
                ariaLabel={dictionary.station02.temperatureAria}
                valueDisplay={temperature.toFixed(2)}
                minLabel={dictionary.station02.scaleLabels.deterministic}
                maxLabel={dictionary.station02.scaleLabels.chaotic}
                ticks={[0, 0.4, 0.7, 1.0, 1.5]}
              />
            </div>

            <dl className="mt-5 grid grid-cols-3 gap-2.5">
              <div className="border-[1.5px] border-frame bg-canvas px-2.5 py-2">
                <dt className="font-mono text-[10px] font-semibold uppercase text-muted">
                  {dictionary.station02.metrics.entropy}
                </dt>
                <dd className="mt-1 font-mono text-sm font-bold text-ink tabular-nums">
                  {distribution.entropyBits.toFixed(3)}
                </dd>
              </div>
              <div className="border-[1.5px] border-frame bg-canvas px-2.5 py-2">
                <dt className="font-mono text-[10px] font-semibold uppercase text-muted">
                  {dictionary.station02.metrics.perplexity}
                </dt>
                <dd className="mt-1 font-mono text-sm font-bold text-ink tabular-nums">
                  {distribution.perplexity.toFixed(2)}
                </dd>
              </div>
              <div className="border-[1.5px] border-frame bg-canvas px-2.5 py-2">
                <dt className="font-mono text-[10px] font-semibold uppercase text-muted">
                  {dictionary.station02.metrics.topProb}
                </dt>
                <dd className="mt-1 font-mono text-sm font-bold text-ink tabular-nums">
                  {topProbability.toFixed(1)}%
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <TactileButton
                variant="primary"
                size="md"
                onClick={handleSampleOnce}
                icon={<Dices className="h-4 w-4" strokeWidth={1.75} />}
              >
                {dictionary.station02.sampleButtonLabel}
              </TactileButton>

              <TactileButton
                variant="secondary"
                size="md"
                active={autoSamplingActive}
                onClick={handleToggleAutoSample}
                icon={
                  autoSamplingActive ? (
                    <Pause className="h-4 w-4" strokeWidth={1.75} />
                  ) : (
                    <Play className="h-4 w-4" strokeWidth={1.75} />
                  )
                }
              >
                {autoSamplingActive
                  ? dictionary.station02.stopStreamLabel
                  : dictionary.station02.autoStreamLabel}
              </TactileButton>

              <TactileButton
                variant="ghost"
                size="md"
                onClick={handleReset}
                icon={<RotateCcw className="h-4 w-4" strokeWidth={1.75} />}
              >
                {dictionary.station02.resetStreamLabel}
              </TactileButton>
            </div>
          </HardwareCard>
        </div>

        <div className="min-w-0 space-y-5 lg:col-span-7">
          <HardwareCard
            surface="paper"
            shadow="sm"
            headerLabel={dictionary.station02.chartTitle}
            headerRight={
              <span className="font-mono text-[11px] font-semibold text-muted tabular-nums">
                T = {distribution.temperature.toFixed(2)}
              </span>
            }
          >
            <div className="space-y-3">
              {distribution.probabilities.map((item, idx) => {
                const isLastPicked = lastSample?.token === item.token;
                const isTopCandidate = idx === 0;

                return (
                  <div
                    key={item.token}
                    className={cn(
                      "border-[1.5px] border-frame p-2.5 transition-colors",
                      isLastPicked ? "bg-surface ring-2 ring-signal" : "bg-canvas"
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-ink">
                          {item.token}
                        </span>
                        <span className="border border-frame/40 bg-inset px-1.5 py-0.5 text-[10px] text-muted tabular-nums">
                          z = {item.logit.toFixed(1)}
                        </span>
                      </div>
                      <span className="font-bold text-ink tabular-nums">
                        {item.percentage.toFixed(1)}%
                      </span>
                    </div>

                    <div className="mt-2 h-3.5 w-full overflow-hidden border-[1.5px] border-frame bg-inset">
                      <motion.div
                        initial={false}
                        animate={{
                          width: `${Math.max(item.percentage, item.percentage > 0 ? 1.5 : 0)}%`,
                        }}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 280, damping: 28 }
                        }
                        className={cn(
                          "h-full",
                          isLastPicked || isTopCandidate
                            ? "bg-signal"
                            : "bg-ink/75"
                        )}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </HardwareCard>

          <HardwareCard
            surface="paper"
            shadow="sm"
            headerLabel={dictionary.station02.generatedStreamTitle}
            headerRight={
              lastSample ? (
                <span className="border-[1.5px] border-frame bg-signal px-2 py-0.5 font-mono text-[10px] font-bold text-on-accent tabular-nums">
                  {dictionary.station02.lastSampledLabel}: {lastSample.token} (
                  {lastSample.percentage.toFixed(1)}%)
                </span>
              ) : null
            }
          >
            {sampledEntries.length === 0 ? (
              <p className="border-[1.5px] border-dashed border-frame/40 bg-canvas px-4 py-5 text-center font-mono text-xs text-muted">
                {dictionary.station02.emptyStreamHint}
              </p>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                {sampledEntries.map((entry, idx) => {
                  const isNewest = idx === sampledEntries.length - 1;
                  return (
                    <motion.span
                      key={`${idx}-${entry.token}-${entry.roll}`}
                      initial={
                        prefersReducedMotion
                          ? false
                          : { opacity: 0, y: 6 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.14 }}
                      className={cn(
                        "inline-flex items-center gap-1.5 border-[1.5px] border-frame px-2.5 py-1 font-mono text-xs font-semibold shadow-tactile-sm",
                        isNewest
                          ? "bg-signal text-on-accent"
                          : "bg-surface text-ink"
                      )}
                    >
                      <span>{entry.token}</span>
                      <span className="text-[10px] opacity-80 tabular-nums">
                        {entry.percentage.toFixed(0)}%
                      </span>
                    </motion.span>
                  );
                })}
              </div>
            )}
          </HardwareCard>
        </div>
      </div>
    </StationWrapper>
  );
}
