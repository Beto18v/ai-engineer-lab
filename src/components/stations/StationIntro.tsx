"use client";

import { useState, type ReactElement } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Layers,
  MessageSquare,
  Terminal,
} from "lucide-react";
import { HardwareCard } from "@/components/ui/HardwareCard";
import { StationWrapper } from "@/components/ui/StationWrapper";
import type { StationId } from "@/content/types";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/cn";

export interface StationIntroProps {
  isExplored: boolean;
  markExplored: (id: StationId) => void;
  embedded?: boolean;
}

/**
 * Interactive Station 01 ("What AI actually is"): contrasts common myths
 * against how language models and production AI systems actually operate.
 */
export function StationIntro({
  isExplored,
  markExplored,
  embedded = false,
}: StationIntroProps): ReactElement {
  const { locale, dictionary } = useLanguage();
  const intro = dictionary.stationIntro;
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);

  const currentStep = intro.steps[activeStepIndex] ?? intro.steps[0];

  const mythLabel =
    locale === "es"
      ? "Lo que la gente cree (Mito)"
      : "What people assume (Myth)";
  const realityLabel =
    locale === "es"
      ? "Lo que ocurre en código (Realidad)"
      : "What runs in code (Reality)";
  const outputLabel =
    locale === "es" ? "TRAZA EN VIVO // SALIDA" : "LIVE TRACE // OUTPUT";

  const handleSelectStep = (index: number): void => {
    setActiveStepIndex(index);
    markExplored("intro");
  };

  return (
    <StationWrapper
      id="intro"
      indexTag={intro.tag}
      title={intro.title}
      subtitle={intro.subtitle}
      explanation={intro.explanation}
      isExplored={isExplored}
      exploredLabel={dictionary.common.exploredLabel}
      pendingLabel={dictionary.common.pendingLabel}
      embedded={embedded}
      onVisible={markExplored}
    >
      <div className="space-y-5">
        <HardwareCard className="p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-muted">
              <MessageSquare className="h-4 w-4 text-signal" strokeWidth={1.75} />
              <span>{intro.promptLabel}</span>
            </div>

            <div className="inline-flex items-center gap-2 border-[1.5px] border-frame bg-inset px-3 py-1.5 font-mono text-xs font-medium text-ink shadow-tactile-sm">
              <span className="h-2 w-2 shrink-0 bg-signal" aria-hidden="true" />
              <span>{intro.samplePrompt}</span>
            </div>
          </div>

          <div
            className="mt-5 grid gap-2.5 sm:grid-cols-3"
            role="tablist"
            aria-label={intro.title}
          >
            {intro.steps.map((step, index) => {
              const isSelected = index === activeStepIndex;
              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectStep(index)}
                  className={cn(
                    "group flex items-center gap-3 border-[1.5px] border-frame px-3.5 py-2.5 text-left transition-all duration-150",
                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D00]",
                    isSelected
                      ? "bg-signal text-on-accent shadow-tactile-sm"
                      : "bg-surface text-ink shadow-tactile-sm hover:-translate-y-0.5 hover:bg-inset active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex h-7 w-7 shrink-0 items-center justify-center border-[1.5px] border-frame font-mono text-xs font-bold tabular-nums",
                      isSelected
                        ? "bg-surface text-ink"
                        : "bg-inset text-ink"
                    )}
                  >
                    {step.badge}
                  </span>
                  <span className="text-sm font-semibold leading-tight">
                    {step.title}
                  </span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {currentStep && (
              <motion.div
                key={currentStep.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{
                  type: "spring",
                  stiffness: 320,
                  damping: 26,
                }}
                className="mt-5 space-y-4"
              >
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="border-[1.5px] border-frame bg-inset p-4">
                    <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.1em] text-amber">
                      <AlertTriangle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                      <span>{mythLabel}</span>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-ink">
                      {currentStep.myth}
                    </p>
                  </div>

                  <div className="border-[1.5px] border-frame bg-surface p-4 shadow-tactile-sm">
                    <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.1em] text-teal">
                      <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                      <span>{realityLabel}</span>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-ink">
                      {currentStep.reality}
                    </p>
                  </div>
                </div>

                <div className="border-[1.5px] border-frame bg-[#181816] p-3.5 text-[#F6F6F2] shadow-tactile-sm">
                  <div className="flex items-center justify-between gap-2 border-b border-[#5C5C57]/40 pb-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#ECECE7]/75">
                    <span className="inline-flex items-center gap-1.5">
                      <Terminal className="h-3.5 w-3.5 text-[#FF4D00]" strokeWidth={1.75} />
                      <span>{outputLabel}</span>
                    </span>
                    <span className="tabular-nums">
                      STEP {currentStep.badge} / 03
                    </span>
                  </div>
                  <p className="mt-2.5 font-mono text-xs leading-relaxed text-[#F6F6F2] sm:text-sm">
                    {currentStep.visualOutput}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </HardwareCard>

        <HardwareCard className="p-4 sm:p-5">
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.12em] text-ink">
            <Layers className="h-4 w-4 text-signal" strokeWidth={1.75} />
            <span>{intro.stackTitle}</span>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {intro.stackItems.map((item) => (
              <div
                key={item.step}
                className="flex flex-col justify-between border-[1.5px] border-frame bg-canvas p-3.5 shadow-tactile-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center border-[1.5px] border-frame bg-teal px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-on-accent">
                      LAB {item.step}
                    </span>
                    <Cpu className="h-3.5 w-3.5 text-muted" strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-2.5 text-sm font-bold text-ink">
                    {item.label}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </HardwareCard>
      </div>
    </StationWrapper>
  );
}
