"use client";

import { useEffect, useRef, useState, type ReactElement } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Boxes,
  Check,
  CheckCircle2,
  CheckSquare,
  Clock,
  Copy,
  FlaskConical,
  Layers,
  Square,
} from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { getStationComponent } from "@/components/stations/registry";
import { HardwareCard } from "@/components/ui/HardwareCard";
import { StatusLed } from "@/components/ui/StatusLed";
import {
  CURRICULUM_TRACKS,
  LIVE_LABS,
  getAdjacentLabs,
} from "@/content/labs";
import type {
  LabMetadata,
  LabTier,
  ProductionCodeLanguage,
  StationId,
} from "@/content/types";
import { useLanguage } from "@/context/LanguageContext";
import { useStationProgress } from "@/hooks/useStationProgress";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { tokenizeCode, type CodeTokenKind } from "@/lib/code-highlight";

export interface LabWorkspaceProps {
  lab: LabMetadata;
}

const TIER_BADGE_MAP: Record<LabTier, string> = {
  free: "bg-teal text-on-accent",
  pro: "bg-amber text-on-accent",
  cloud: "bg-inset text-ink",
};

const CODE_TOKEN_CLASS: Record<CodeTokenKind, string> = {
  plain: "text-terminal-ink/95",
  keyword: "font-semibold text-[#FF7A45]",
  type: "text-[#FBBF24]",
  string: "text-[#2DD4BF]",
  comment: "italic text-terminal-ink/50",
  number: "text-[#FBBF24]",
};

function noopMarkExplored(): void {
  // Decoupled from embedded simulator interactions; lab completion is toggled manually.
}

function renderDynamicStation(
  stationId: StationId,
  isExplored: boolean
): ReactElement | null {
  const StationComponent = getStationComponent(stationId);
  if (!StationComponent) {
    return null;
  }

  return (
    <StationComponent
      isExplored={isExplored}
      markExplored={noopMarkExplored}
      embedded
    />
  );
}

/**
 * Dedicated workspace shell for individual laboratory pages (`/labs/[slug]`),
 * pairing Block 01 internal mechanism, Block 02 live station testbench, and
 * Block 03 production code bridge with pitfalls and adjacent navigation.
 */
export function LabWorkspace({ lab }: LabWorkspaceProps): ReactElement {
  const { locale, dictionary } = useLanguage();
  const { explored, toggleExplored } = useStationProgress();

  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [codeLanguage, setCodeLanguage] =
    useState<ProductionCodeLanguage>("python");
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    const nextTitle = `${lab.title[locale]} | ${dictionary.header.brandName}`;
    document.title = nextTitle;
    queueMicrotask(() => {
      if (active) {
        document.title = nextTitle;
      }
    });
    return () => {
      active = false;
    };
  }, [lab, locale, dictionary.header.brandName]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const copiedCode = copiedSlug === `${lab.slug}:${codeLanguage}`;
  const isLabExplored = explored[lab.stationId];
  const completedCount = LIVE_LABS.filter(
    (item) => explored[item.stationId]
  ).length;
  const activeCode = lab.productionBridge.snippets[codeLanguage];
  const highlightedTokens = tokenizeCode(activeCode, codeLanguage);
  const parentTrack = CURRICULUM_TRACKS.find(
    (track) => track.id === lab.trackId
  );
  const { prev, next } = getAdjacentLabs(lab.slug);

  const handleCopyCode = async (): Promise<void> => {
    try {
      await navigator.clipboard?.writeText(
        lab.productionBridge.snippets[codeLanguage]
      );
      setCopiedSlug(`${lab.slug}:${codeLanguage}`);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedSlug(null);
      }, 1600);
    } catch {
      setCopiedSlug(null);
    }
  };

  return (
    <div id="top" className="flex min-h-screen flex-col">
      <Header activeLabSlug={lab.slug} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[38px] items-center gap-2 border-[1.5px] border-frame bg-surface px-3 py-1.5 font-mono text-xs font-semibold text-ink shadow-tactile-sm transition-[transform,box-shadow,background-color] duration-100 hover:-translate-y-0.5 hover:bg-canvas active:translate-x-[1px] active:translate-y-[1px] active:shadow-none motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
          >
            {dictionary.labShell.backToAllLabs}
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex min-h-[34px] items-center border-[1.5px] border-frame bg-surface px-3 py-1 font-mono text-[11px] font-semibold text-ink tabular-nums shadow-tactile-sm">
              {`Lab ${lab.index} ${dictionary.labShell.labCountOf} ${String(LIVE_LABS.length).padStart(2, "0")}`}
            </span>

            {isLabExplored ? (
              <span className="inline-flex min-h-[34px] items-center gap-1.5 border-[1.5px] border-frame bg-teal px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-on-accent shadow-tactile-sm">
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>{dictionary.timeline.doneBadge}</span>
              </span>
            ) : null}
          </div>
        </div>

        <div
          aria-label={dictionary.labShell.routeProgressLabel}
          className="mt-4 flex flex-col gap-2 border-[1.5px] border-frame bg-surface px-3.5 py-2.5 shadow-tactile-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-ink tabular-nums">
            <span className="text-muted">
              {dictionary.labShell.routeProgressLabel}:
            </span>
            <span>
              {completedCount}/{LIVE_LABS.length}{" "}
              {dictionary.labShell.completedCountLabel}
            </span>
          </div>

          <div
            role="progressbar"
            aria-label={dictionary.labShell.routeProgressLabel}
            aria-valuemin={0}
            aria-valuemax={LIVE_LABS.length}
            aria-valuenow={completedCount}
            className="grid grid-cols-7 gap-1.5 sm:w-64"
          >
            {LIVE_LABS.map((item) => {
              const isCurrent = item.slug === lab.slug;
              const isDone = explored[item.stationId];
              return (
                <Link
                  key={item.slug}
                  href={`/labs/${item.slug}`}
                  title={`${item.index} // ${item.shortTitle[locale]}`}
                  aria-current={isCurrent ? "page" : undefined}
                  className={cn(
                    "flex h-6 items-center justify-center border border-frame font-mono text-[10px] font-bold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-signal",
                    isDone
                      ? "bg-teal text-on-accent"
                      : isCurrent
                        ? "bg-signal text-on-accent"
                        : "bg-inset text-muted hover:bg-canvas hover:text-ink",
                    isCurrent && !isDone ? "ring-1 ring-frame" : undefined
                  )}
                >
                  {item.index}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="border-[1.5px] border-frame bg-signal px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-on-accent shadow-tactile-sm">
            {lab.codeTag}
          </span>

          {parentTrack ? (
            <span className="border-[1.5px] border-frame bg-surface px-2.5 py-1 font-mono text-[11px] font-semibold text-ink">
              {`${parentTrack.code} // ${parentTrack.title[locale]}`}
            </span>
          ) : null}

          <span className="border-[1.5px] border-frame bg-surface px-2.5 py-1 font-mono text-[11px] font-semibold text-ink">
            {dictionary.curriculum.levelLabels[lab.level]}
          </span>

          <span className="inline-flex items-center gap-1.5 border-[1.5px] border-frame bg-surface px-2.5 py-1 font-mono text-[11px] font-semibold text-ink tabular-nums">
            <Clock className="h-3.5 w-3.5 text-muted" strokeWidth={1.75} />
            <span>
              ~{lab.estimatedMinutes} {dictionary.curriculum.minutesSuffix}
            </span>
          </span>

          <span
            className={cn(
              "border-[1.5px] border-frame px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.06em]",
              TIER_BADGE_MAP[lab.tier]
            )}
          >
            {dictionary.curriculum.tierLabels[lab.tier]}
          </span>
        </div>

        <header className="mt-6">
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {lab.title[locale]}
          </h1>
          <p className="mt-2.5 max-w-[74ch] text-base font-medium leading-relaxed text-ink/90 sm:text-lg">
            {lab.subtitle[locale]}
          </p>
          <p className="mt-2 max-w-[74ch] text-sm leading-relaxed text-muted sm:text-base">
            {lab.summary[locale]}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {lab.concepts[locale].map((concept) => (
              <span
                key={concept}
                className="border border-frame bg-inset px-2.5 py-1 font-mono text-[11px] font-semibold text-ink"
              >
                {concept}
              </span>
            ))}
          </div>
        </header>

        <section aria-labelledby="lab-block-01-heading" className="mt-10">
          <div className="mb-3">
            <span className="inline-flex items-center border-[1.5px] border-frame bg-surface px-3 py-1 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-ink shadow-tactile-sm">
              {dictionary.labShell.block01Tag}
            </span>
          </div>

          <HardwareCard surface="paper" shadow="sm">
            <div className="border-[1.5px] border-frame bg-canvas p-4">
              <span className="inline-block border border-frame bg-signal px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-on-accent">
                {dictionary.labShell.simpleWordsTag}
              </span>
              <p className="mt-2.5 text-sm leading-relaxed text-ink/90 sm:text-base">
                {lab.mechanism.simpleBody[locale]}
              </p>
            </div>

            <h2
              id="lab-block-01-heading"
              className="mt-5 text-xl font-bold tracking-tight text-ink sm:text-2xl"
            >
              {lab.mechanism.problemTitle[locale]}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              {lab.mechanism.problemBody[locale]}
            </p>

            <div className="mt-5 border-t-[1.5px] border-frame/25 pt-4">
              <h3 className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-ink">
                {dictionary.labShell.keyTakeawaysTitle}
              </h3>
              <ul className="mt-3 space-y-2.5">
                {lab.mechanism.keyTakeaways[locale].map((takeaway) => (
                  <li
                    key={takeaway}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-ink"
                  >
                    <CheckSquare
                      className="mt-0.5 h-4 w-4 shrink-0 text-signal"
                      strokeWidth={1.75}
                    />
                    <span>{takeaway}</span>
                  </li>
                ))}
              </ul>
            </div>
          </HardwareCard>
        </section>

        <section aria-labelledby="lab-glossary-heading" className="mt-8">
          <div className="mb-3 flex items-center gap-2">
            <BookOpen
              className="h-4 w-4 shrink-0 text-signal"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <h2
              id="lab-glossary-heading"
              className="font-mono text-xs font-bold uppercase tracking-[0.1em] text-ink"
            >
              {dictionary.labShell.glossaryTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {lab.mechanism.glossary[locale].map((item) => (
              <div
                key={item.term}
                className="flex flex-col justify-between gap-2.5 border-[1.5px] border-frame bg-surface p-4 shadow-tactile-sm"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <BookOpen
                      className="h-4 w-4 shrink-0 text-signal"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <h3 className="font-mono text-xs font-bold uppercase tracking-[0.06em] text-ink">
                      {item.term}
                    </h3>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {item.simpleMeaning}
                  </p>
                </div>

                <div className="border border-frame/30 bg-canvas px-2.5 py-1.5 text-xs leading-snug text-ink">
                  <span className="font-mono font-semibold text-ink">
                    {dictionary.labShell.glossaryExamplePrefix}
                  </span>{" "}
                  <span>{item.example}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-10">
          <div className="mb-4">
            <span className="inline-flex items-center border-[1.5px] border-frame bg-surface px-3 py-1 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-ink shadow-tactile-sm">
              {dictionary.labShell.block02Tag}
            </span>
          </div>

          {lab.experiments?.[locale]?.length ? (
            <div className="mb-5 border-[1.5px] border-frame bg-surface p-4 shadow-tactile-sm">
              <div className="flex items-center gap-2">
                <FlaskConical
                  className="h-4 w-4 shrink-0 text-signal"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <h2 className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-ink">
                  {dictionary.labShell.experimentsTitle}
                </h2>
              </div>
              <ol className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-3">
                {lab.experiments[locale].map((experiment, idx) => (
                  <li
                    key={experiment}
                    className="flex items-start gap-2.5 border border-frame/30 bg-canvas p-3 text-xs leading-relaxed text-ink sm:text-sm"
                  >
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center border border-frame bg-signal font-mono text-[10px] font-bold text-on-accent tabular-nums">
                      {idx + 1}
                    </span>
                    <span>{experiment}</span>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          {renderDynamicStation(lab.stationId, isLabExplored)}
        </div>

        <section aria-labelledby="lab-block-03-heading" className="mt-4">
          <div className="mb-3">
            <span className="inline-flex items-center border-[1.5px] border-frame bg-surface px-3 py-1 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-ink shadow-tactile-sm">
              {dictionary.labShell.block03Tag}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7">
              <HardwareCard
                surface="terminal"
                shadow="sm"
                headerLabel={lab.productionBridge.codeTitle[locale]}
                headerRight={
                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      role="group"
                      aria-label="Language"
                      className="inline-flex border border-terminal-border bg-terminal"
                    >
                      {(["python", "typescript"] as const).map((lang) => {
                        const isActive = codeLanguage === lang;
                        return (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => setCodeLanguage(lang)}
                            aria-pressed={isActive}
                            className={cn(
                              "cursor-pointer px-2 py-0.5 font-mono text-[10px] font-bold uppercase transition-colors focus-visible:outline-2 focus-visible:outline-signal",
                              isActive
                                ? "bg-signal text-on-accent"
                                : "text-terminal-ink/70 hover:text-terminal-ink"
                            )}
                          >
                            {lang}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="inline-flex cursor-pointer items-center gap-1.5 border border-terminal-border bg-terminal px-2.5 py-1 font-mono text-[11px] font-semibold text-terminal-ink hover:border-signal hover:text-signal focus-visible:outline-2 focus-visible:outline-signal"
                    >
                      {copiedCode ? (
                        <Check
                          className="h-3.5 w-3.5 text-teal"
                          strokeWidth={1.75}
                        />
                      ) : (
                        <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                      )}
                      <span>
                        {copiedCode
                          ? dictionary.common.copiedLabel
                          : dictionary.common.copyLabel}
                      </span>
                    </button>
                  </div>
                }
                className="h-full"
              >
                <pre className="overflow-x-auto whitespace-pre font-mono text-xs leading-relaxed text-terminal-ink/95">
                  <code>
                    {highlightedTokens.map((token, idx) => (
                      <span
                        key={`${idx}-${token.kind}`}
                        className={CODE_TOKEN_CLASS[token.kind]}
                      >
                        {token.value}
                      </span>
                    ))}
                  </code>
                </pre>
              </HardwareCard>
            </div>

            <div className="min-w-0 lg:col-span-5">
              <HardwareCard
                surface="paper"
                shadow="sm"
                className="h-full"
              >
                <h2
                  id="lab-block-03-heading"
                  className="text-lg font-bold tracking-tight text-ink sm:text-xl"
                >
                  {dictionary.labShell.pitfallsTitle}
                </h2>
                <ul className="mt-4 space-y-3">
                  {lab.productionBridge.commonPitfalls[locale].map((pitfall) => (
                    <li
                      key={pitfall}
                      className="flex items-start gap-2.5 border border-frame/25 bg-canvas p-3 text-sm leading-relaxed text-ink"
                    >
                      <AlertTriangle
                        className="mt-0.5 h-4 w-4 shrink-0 text-amber"
                        strokeWidth={1.75}
                      />
                      <span>{pitfall}</span>
                    </li>
                  ))}
                </ul>
              </HardwareCard>
            </div>
          </div>
        </section>

        {lab.externalBridge ? (
          <section
            aria-labelledby="lab-external-bridge-heading"
            className="mt-8"
          >
            <HardwareCard
              surface="paper"
              shadow="sm"
              headerLabel={lab.externalBridge.eyebrow[locale]}
              headerRight={
                <Boxes
                  className="h-3.5 w-3.5 text-signal"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              }
              bodyClassName="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1.5">
                <h2
                  id="lab-external-bridge-heading"
                  className="text-base font-bold tracking-tight text-ink sm:text-lg"
                >
                  {lab.externalBridge.title[locale]}
                </h2>
                <p className="max-w-[68ch] text-xs leading-relaxed text-muted sm:text-sm">
                  {lab.externalBridge.description[locale]}
                </p>
              </div>

              <a
                href={lab.externalBridge.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent("click_operations_bridge", { source: lab.slug })
                }
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 border-[1.5px] border-frame bg-signal px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.06em] text-on-accent shadow-tactile transition-[transform,box-shadow,background-color] duration-100 hover:-translate-y-0.5 hover:bg-[#FF5E1A] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
              >
                <Boxes
                  className="h-4 w-4 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>{lab.externalBridge.ctaLabel[locale]}</span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </a>
            </HardwareCard>
          </section>
        ) : null}

        <section
          aria-labelledby="lab-completion-checkpoint"
          className="mt-8"
        >
          <HardwareCard
            surface="paper"
            shadow="sm"
            bodyClassName="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusLed
                  size="sm"
                  tone={isLabExplored ? "online" : "idle"}
                  pulse={isLabExplored}
                />
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-muted tabular-nums">
                  {`${dictionary.curriculum.stepPrefix} ${lab.index} // ${lab.shortTitle[locale]}`}
                </span>
                {isLabExplored ? (
                  <span className="border border-frame bg-teal px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-on-accent">
                    {dictionary.timeline.doneBadge}
                  </span>
                ) : (
                  <span className="border border-frame bg-inset px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-muted">
                    {dictionary.curriculum.pendingBadge}
                  </span>
                )}
              </div>

              <h2
                id="lab-completion-checkpoint"
                className="text-base font-bold tracking-tight text-ink sm:text-lg"
              >
                {dictionary.timeline.progressTitle}
              </h2>
              <p className="text-xs leading-relaxed text-muted sm:text-sm">
                {dictionary.curriculum.freeFlowHint}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                if (!isLabExplored) {
                  trackEvent("lab_completed", {
                    lab_slug: lab.slug,
                    lab_index: lab.index,
                    locale,
                  });
                }
                toggleExplored(lab.stationId);
              }}
              aria-pressed={isLabExplored}
              className={cn(
                "inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 border-[1.5px] border-frame px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.06em] transition-[transform,box-shadow,background-color,color] duration-100 hover:-translate-y-0.5 active:translate-x-[1px] active:translate-y-[1px] active:shadow-none motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
                isLabExplored
                  ? "bg-teal text-on-accent shadow-tactile-sm"
                  : "bg-signal text-on-accent shadow-tactile hover:bg-[#FF5E1A]"
              )}
            >
              {isLabExplored ? (
                <CheckSquare
                  className="h-4 w-4 shrink-0"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              ) : (
                <Square
                  className="h-4 w-4 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              )}
              <span>
                {isLabExplored
                  ? dictionary.timeline.markedDoneLabel
                  : dictionary.timeline.markDoneLabel}
              </span>
            </button>
          </HardwareCard>
        </section>

        <nav
          aria-label={dictionary.labShell.backToCurriculumLabel}
          className="mt-8 grid grid-cols-1 gap-4 border-t-[1.5px] border-frame/25 pt-8 sm:grid-cols-3"
        >
          <div className="min-w-0">
            {prev ? (
              <Link
                href={`/labs/${prev.slug}`}
                className="group flex h-full min-h-[68px] flex-col justify-center border-[1.5px] border-frame bg-surface p-3.5 shadow-tactile transition-[transform,box-shadow,background-color] duration-100 hover:-translate-y-0.5 hover:bg-canvas active:translate-x-[2px] active:translate-y-[2px] active:shadow-none motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-muted">
                  <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{dictionary.labShell.prevLabLabel}</span>
                </span>
                <span className="mt-1 truncate font-sans text-sm font-bold text-ink group-hover:text-signal">
                  {`${prev.index} // ${prev.shortTitle[locale]}`}
                </span>
              </Link>
            ) : (
              <div
                aria-hidden="true"
                className="hidden h-full min-h-[68px] border-[1.5px] border-dashed border-frame/25 bg-inset/40 sm:block"
              />
            )}
          </div>

          <div className="min-w-0">
            <Link
              href="/"
              className="flex h-full min-h-[68px] items-center justify-center gap-2 border-[1.5px] border-frame bg-inset p-3.5 font-mono text-xs font-bold uppercase tracking-[0.06em] text-ink shadow-tactile transition-[transform,box-shadow,background-color] duration-100 hover:-translate-y-0.5 hover:bg-surface active:translate-x-[2px] active:translate-y-[2px] active:shadow-none motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
            >
              <Layers className="h-4 w-4 shrink-0 text-signal" strokeWidth={1.75} />
              <span>{dictionary.labShell.backToCurriculumLabel}</span>
            </Link>
          </div>

          <div className="min-w-0">
            {next ? (
              <Link
                href={`/labs/${next.slug}`}
                className="group flex h-full min-h-[68px] flex-col items-end justify-center border-[1.5px] border-frame bg-surface p-3.5 text-right shadow-tactile transition-[transform,box-shadow,background-color] duration-100 hover:-translate-y-0.5 hover:bg-canvas active:translate-x-[2px] active:translate-y-[2px] active:shadow-none motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-muted">
                  <span>{dictionary.labShell.nextLabLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </span>
                <span className="mt-1 max-w-full truncate font-sans text-sm font-bold text-ink group-hover:text-signal">
                  {`${next.index} // ${next.shortTitle[locale]}`}
                </span>
              </Link>
            ) : (
              <div
                aria-hidden="true"
                className="hidden h-full min-h-[68px] border-[1.5px] border-dashed border-frame/25 bg-inset/40 sm:block"
              />
            )}
          </div>
        </nav>
      </main>

      <Footer />
    </div>
  );
}
