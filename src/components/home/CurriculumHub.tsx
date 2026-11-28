"use client";

import { useEffect, type ReactElement } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Check,
  CheckSquare,
  Clock,
  Cloud,
  Lock,
  Mail,
  RotateCcw,
  Square,
} from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Hero } from "@/components/layout/Hero";
import { HardwareCard } from "@/components/ui/HardwareCard";
import {
  CURRICULUM_TRACKS,
  LIVE_LABS,
  ROADMAP_MODULES,
  getLabsByTrack,
} from "@/content/labs-registry";
import type {
  LabMetadata,
  Locale,
  RoadmapModuleItem,
  StationId,
  TrackDefinition,
  UiDictionary,
} from "@/content/types";
import { useLanguage } from "@/context/LanguageContext";
import { useStationProgress } from "@/hooks/useStationProgress";
import { cn } from "@/lib/cn";

interface StageHeaderProps {
  stageNumber: string;
  stageBadgeLabel: string;
  stageBadgeClassName: string;
  track: TrackDefinition;
  locale: Locale;
  dictionary: UiDictionary;
  isDashed?: boolean;
}

function StageHeader({
  stageNumber,
  stageBadgeLabel,
  stageBadgeClassName,
  track,
  locale,
  dictionary,
  isDashed = false,
}: StageHeaderProps): ReactElement {
  return (
    <div id={`track-${track.id}`} className="relative scroll-mt-24 pb-4">
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-1.5 left-[-29px] z-10 h-3.5 w-3.5 border-[1.5px] border-frame sm:left-[-46px] sm:h-4 sm:w-4",
          isDashed ? "border-dashed bg-canvas" : "bg-ink"
        )}
      />

      <div className="flex flex-wrap items-center gap-2">
        <span className="border-[1.5px] border-frame bg-surface px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-ink shadow-tactile-xs">
          {`${dictionary.timeline.stagePrefix} ${stageNumber}`}
        </span>
        <span
          className={cn(
            "border-[1.5px] border-frame px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em]",
            stageBadgeClassName
          )}
        >
          {stageBadgeLabel}
        </span>
      </div>

      <p className="mt-2.5 text-xl font-bold tracking-tight text-ink sm:text-2xl">
        {track.title[locale]}
      </p>
      <p className="mt-1 max-w-[66ch] text-sm leading-relaxed text-muted">
        {track.subtitle[locale]}
      </p>
    </div>
  );
}

interface LiveLabTimelineNodeProps {
  lab: LabMetadata;
  locale: Locale;
  dictionary: UiDictionary;
  isDone: boolean;
  isCurrent: boolean;
  prefersReducedMotion: boolean;
  onToggleDone: (stationId: StationId) => void;
}

function LiveLabTimelineNode({
  lab,
  locale,
  dictionary,
  isDone,
  isCurrent,
  prefersReducedMotion,
  onToggleDone,
}: LiveLabTimelineNodeProps): ReactElement {
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className={cn(
          "absolute top-4 -left-9 z-10 flex h-7 w-7 items-center justify-center border-[1.5px] border-frame font-mono text-[11px] font-bold tabular-nums shadow-tactile-xs sm:-left-14 sm:h-9 sm:w-9 sm:text-xs",
          isDone
            ? "bg-teal text-on-accent"
            : isCurrent
              ? "bg-signal text-on-accent ring-4 ring-signal/25"
              : "bg-surface text-ink"
        )}
      >
        {isCurrent && !prefersReducedMotion ? (
          <motion.span
            className="pointer-events-none absolute -inset-1.5 border border-signal"
            animate={{ opacity: [0.85, 0.2, 0.85] }}
            transition={{
              duration: 1.8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ) : null}

        {isDone ? (
          <Check className="h-4 w-4 shrink-0" strokeWidth={2.25} />
        ) : (
          <span>{lab.index}</span>
        )}
      </div>

      <HardwareCard
        id={`step-${lab.index}`}
        surface="paper"
        shadow={isCurrent ? "md" : "sm"}
        className="scroll-mt-24 min-w-0"
        bodyClassName="space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-semibold text-muted tabular-nums">
              {`${dictionary.curriculum.stepPrefix} ${lab.index} · ~${lab.estimatedMinutes} ${dictionary.curriculum.minutesSuffix} · ${dictionary.curriculum.levelLabels[lab.level]}`}
            </span>

            {isCurrent ? (
              <span className="border border-frame bg-signal px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-on-accent">
                {dictionary.timeline.youAreHereBadge}
              </span>
            ) : isDone ? (
              <span className="border border-frame bg-teal px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-on-accent">
                {dictionary.timeline.doneBadge}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => onToggleDone(lab.stationId)}
            aria-pressed={isDone}
            className={cn(
              "inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 border-[1.5px] border-frame px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.05em] transition-[transform,box-shadow,background-color,color] duration-100 hover:-translate-y-0.5 active:translate-x-[1px] active:translate-y-[1px] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
              isDone
                ? "bg-teal text-on-accent shadow-tactile-xs"
                : "bg-inset text-ink hover:bg-canvas"
            )}
          >
            {isDone ? (
              <CheckSquare
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={2}
                aria-hidden="true"
              />
            ) : (
              <Square
                className="h-3.5 w-3.5 shrink-0 text-muted"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            )}
            <span>
              {isDone
                ? dictionary.timeline.markedDoneLabel
                : dictionary.timeline.markDoneLabel}
            </span>
          </button>
        </div>

        <div className="min-w-0">
          <h3 className="text-lg font-bold leading-snug tracking-tight text-ink sm:text-xl">
            {lab.title[locale]}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            {lab.summary[locale]}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-frame/25 pt-3.5">
          <div className="flex min-w-0 flex-wrap gap-1.5">
            {lab.concepts[locale].slice(0, 3).map((concept) => (
              <span
                key={concept}
                className="border border-frame/40 bg-inset px-2 py-0.5 font-mono text-[10px] font-semibold text-ink"
              >
                {concept}
              </span>
            ))}
          </div>

          <Link
            href={`/labs/${lab.slug}`}
            className={cn(
              "inline-flex min-h-[40px] shrink-0 items-center justify-center gap-2 border-[1.5px] border-frame px-4 py-1.5 font-sans text-sm font-semibold shadow-tactile-sm transition-[transform,box-shadow,background-color,color] duration-100 hover:-translate-y-0.5 hover:shadow-tactile active:translate-x-[1px] active:translate-y-[1px] active:shadow-none motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
              isCurrent
                ? "bg-signal text-on-accent hover:bg-[#FF5E1A]"
                : "bg-surface text-ink hover:bg-signal hover:text-on-accent"
            )}
          >
            <span>
              {isDone
                ? dictionary.timeline.reviewLabLabel
                : dictionary.timeline.enterLabLabel}
            </span>
            <ArrowRight
              className="h-4 w-4 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Link>
        </div>
      </HardwareCard>
    </div>
  );
}

interface RoadmapTimelineNodeProps {
  stepNumber: string;
  moduleItem: RoadmapModuleItem;
  locale: Locale;
  dictionary: UiDictionary;
}

function RoadmapTimelineNode({
  stepNumber,
  moduleItem,
  locale,
  dictionary,
}: RoadmapTimelineNodeProps): ReactElement {
  const isCloud = moduleItem.tier === "cloud";

  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="absolute top-4 -left-9 z-10 flex h-7 w-7 items-center justify-center border-[1.5px] border-dashed border-frame bg-canvas font-mono text-[11px] font-bold text-ink tabular-nums sm:-left-14 sm:h-9 sm:w-9 sm:text-xs"
      >
        {stepNumber}
      </div>

      <HardwareCard
        id={`step-${stepNumber}`}
        surface="paper"
        shadow="sm"
        className="scroll-mt-24 min-w-0"
        bodyClassName="space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <span className="inline-flex flex-wrap items-center gap-1.5 font-mono text-[11px] font-semibold text-muted tabular-nums">
            <span>
              {`${dictionary.curriculum.stepPrefix} ${stepNumber} · ~${moduleItem.estimatedMinutes} ${dictionary.curriculum.minutesSuffix} · ${dictionary.curriculum.levelLabels[moduleItem.level]}`}
            </span>
          </span>

          <span
            className={cn(
              "inline-flex items-center gap-1.5 border border-frame px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em]",
              isCloud ? "bg-inset text-ink" : "bg-amber text-on-accent"
            )}
          >
            {isCloud ? (
              <Cloud
                className="h-3 w-3 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            ) : (
              <Lock
                className="h-3 w-3 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            )}
            <span>{moduleItem.targetRelease[locale]}</span>
          </span>
        </div>

        <div className="min-w-0">
          <h3 className="text-lg font-bold leading-snug tracking-tight text-ink sm:text-xl">
            {moduleItem.title[locale]}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            {moduleItem.description[locale]}
          </p>
        </div>

        <ul className="space-y-1.5 border-t border-frame/25 pt-3">
          {moduleItem.modules[locale].slice(0, 3).map((bullet) => (
            <li
              key={bullet}
              className="flex items-start gap-2 font-mono text-xs text-ink"
            >
              <Check
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal"
                strokeWidth={2}
                aria-hidden="true"
              />
              <span>{bullet}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-frame/25 pt-3.5">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted">
            <Clock
              className="h-3.5 w-3.5 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>{dictionary.curriculum.statusLabels[moduleItem.status]}</span>
          </span>

          <a
            href="#newsletter"
            className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-2 border-[1.5px] border-frame bg-surface px-3.5 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.06em] text-ink shadow-tactile-sm transition-[transform,box-shadow,background-color] duration-100 hover:-translate-y-0.5 hover:bg-canvas hover:shadow-tactile active:translate-x-[1px] active:translate-y-[1px] active:shadow-none motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
          >
            <Mail
              className="h-3.5 w-3.5 shrink-0 text-signal"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>{dictionary.footer.waitlistSubmitLabel}</span>
          </a>
        </div>
      </HardwareCard>
    </div>
  );
}

/**
 * Curriculum hub homepage assembling the editorial continuation hero,
 * interactive vertical learning timeline (01-11 across 4 stages), and footer.
 */
export function CurriculumHub(): ReactElement {
  const { locale, dictionary } = useLanguage();
  const {
    explored,
    exploredCount,
    totalStations,
    toggleExplored,
    resetProgress,
  } = useStationProgress();
  const prefersReducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    document.title = dictionary.meta.title;
  }, [dictionary.meta.title]);

  const currentLab =
    LIVE_LABS.find((lab) => !explored[lab.stationId]) ?? null;
  const allDone = currentLab === null;
  const progressPercentage =
    totalStations > 0 ? Math.round((exploredCount / totalStations) * 100) : 0;

  const stage1Track = CURRICULUM_TRACKS.find(
    (track) => track.id === "transformer"
  );
  const stage2Track = CURRICULUM_TRACKS.find(
    (track) => track.id === "search-agents"
  );
  const stage3Track = CURRICULUM_TRACKS.find(
    (track) => track.id === "production-pro"
  );
  const stage4Track = CURRICULUM_TRACKS.find(
    (track) => track.id === "cloud-infra"
  );

  const stage1Labs = getLabsByTrack("transformer");
  const stage2Labs = getLabsByTrack("search-agents");
  const proModules = ROADMAP_MODULES.filter(
    (moduleItem) => moduleItem.trackId === "production-pro"
  );
  const cloudModules = ROADMAP_MODULES.filter(
    (moduleItem) => moduleItem.trackId === "cloud-infra"
  );

  return (
    <div id="top" className="flex min-h-screen flex-col">
      <Header />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6">
        <Hero
          currentLab={currentLab ?? LIVE_LABS[0]}
          completedCount={exploredCount}
        />

        <section
          id="curriculum"
          aria-labelledby="curriculum-heading"
          className="scroll-mt-24 border-t-[1.5px] border-frame/30 py-12 dark:border-frame sm:py-16"
        >
          <div>
            <span className="inline-flex items-center border-[1.5px] border-frame bg-surface px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-ink shadow-tactile-sm">
              {dictionary.curriculum.eyebrow}
            </span>
            <h2
              id="curriculum-heading"
              className="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl"
            >
              {dictionary.curriculum.title}
            </h2>
            <p className="mt-2.5 max-w-[70ch] text-base leading-relaxed text-muted">
              {dictionary.curriculum.subtitle}
            </p>
            <p className="mt-2 font-mono text-xs text-muted">
              {dictionary.curriculum.freeFlowHint}
            </p>
          </div>

          <HardwareCard
            surface="paper"
            shadow="sm"
            className="mt-8"
            bodyClassName="space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <p className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-muted">
                  {dictionary.timeline.progressTitle}
                </p>
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="font-mono text-lg font-bold text-ink tabular-nums sm:text-xl">
                    {`${progressPercentage}%`}
                  </span>
                  <span className="font-mono text-xs text-muted tabular-nums">
                    {`${exploredCount}/${totalStations} · ${exploredCount} ${dictionary.timeline.completedOfLabel} ${totalStations}`}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!allDone && currentLab ? (
                  <a
                    href={`#step-${currentLab.index}`}
                    className="inline-flex min-h-[34px] items-center gap-1.5 border-[1.5px] border-frame bg-signal px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-on-accent shadow-tactile-xs transition-[transform,box-shadow] duration-100 hover:-translate-y-0.5 hover:shadow-tactile-sm motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
                  >
                    <span>
                      {`${dictionary.timeline.youAreHereBadge} -> Lab ${currentLab.index}`}
                    </span>
                  </a>
                ) : (
                  <span className="inline-flex min-h-[34px] items-center gap-1.5 border-[1.5px] border-frame bg-teal px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-on-accent">
                    <Check
                      className="h-3.5 w-3.5 shrink-0"
                      strokeWidth={2.25}
                      aria-hidden="true"
                    />
                    <span>{dictionary.timeline.allDoneLabel}</span>
                  </span>
                )}

                {exploredCount > 0 ? (
                  <button
                    type="button"
                    onClick={resetProgress}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 border-[1.5px] border-frame bg-inset px-2.5 py-1 font-mono text-[11px] font-semibold text-ink transition-colors hover:bg-canvas motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
                  >
                    <RotateCcw
                      className="h-3 w-3 shrink-0 text-muted"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{dictionary.timeline.resetProgressLabel}</span>
                  </button>
                ) : null}
              </div>
            </div>

            <div
              role="progressbar"
              aria-label={dictionary.timeline.progressTitle}
              aria-valuemin={0}
              aria-valuemax={totalStations}
              aria-valuenow={exploredCount}
              className="h-3 w-full overflow-hidden border-[1.5px] border-frame bg-inset"
            >
              <motion.div
                className={cn("h-full", allDone ? "bg-teal" : "bg-signal")}
                initial={false}
                animate={{ width: `${progressPercentage}%` }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 260, damping: 28 }
                }
              />
            </div>
          </HardwareCard>

          <div className="relative mt-10 pl-9 sm:pl-14">
            {stage1Track ? (
              <div id="stage-1" className="relative scroll-mt-24 pb-10">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 bottom-0 left-[-23px] border-l-2 border-frame sm:left-[-39px]"
                />

                <StageHeader
                  stageNumber="01"
                  stageBadgeLabel={dictionary.timeline.stageLiveLabel}
                  stageBadgeClassName="bg-teal text-on-accent"
                  track={stage1Track}
                  locale={locale}
                  dictionary={dictionary}
                />

                <div className="mt-4 space-y-5">
                  {stage1Labs.map((lab) => (
                    <LiveLabTimelineNode
                      key={lab.slug}
                      lab={lab}
                      locale={locale}
                      dictionary={dictionary}
                      isDone={Boolean(explored[lab.stationId])}
                      isCurrent={currentLab?.slug === lab.slug}
                      prefersReducedMotion={prefersReducedMotion}
                      onToggleDone={toggleExplored}
                    />
                  ))}
                </div>
              </div>
            ) : null}

            {stage2Track ? (
              <div id="stage-2" className="relative scroll-mt-24 pb-10">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 left-[-23px] border-l-2 border-frame sm:left-[-39px]"
                />

                <StageHeader
                  stageNumber="02"
                  stageBadgeLabel={dictionary.timeline.stageLiveLabel}
                  stageBadgeClassName="bg-teal text-on-accent"
                  track={stage2Track}
                  locale={locale}
                  dictionary={dictionary}
                />

                <div className="mt-4 space-y-5">
                  {stage2Labs.map((lab) => (
                    <LiveLabTimelineNode
                      key={lab.slug}
                      lab={lab}
                      locale={locale}
                      dictionary={dictionary}
                      isDone={Boolean(explored[lab.stationId])}
                      isCurrent={currentLab?.slug === lab.slug}
                      prefersReducedMotion={prefersReducedMotion}
                      onToggleDone={toggleExplored}
                    />
                  ))}
                </div>
              </div>
            ) : null}

            {stage3Track ? (
              <div id="stage-3" className="relative scroll-mt-24 pb-10">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 left-[-23px] border-l-2 border-dashed border-frame/60 sm:left-[-39px]"
                />

                <StageHeader
                  stageNumber="03"
                  stageBadgeLabel={dictionary.timeline.stageRoadmapLabel}
                  stageBadgeClassName="bg-amber text-on-accent"
                  track={stage3Track}
                  locale={locale}
                  dictionary={dictionary}
                  isDashed
                />

                <div className="mt-4 space-y-5">
                  {proModules.map((moduleItem, index) => (
                    <RoadmapTimelineNode
                      key={moduleItem.id}
                      stepNumber={String(LIVE_LABS.length + 1 + index).padStart(2, "0")}
                      moduleItem={moduleItem}
                      locale={locale}
                      dictionary={dictionary}
                    />
                  ))}
                </div>
              </div>
            ) : null}

            {stage4Track ? (
              <div id="cloud" className="relative scroll-mt-24">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-6 left-[-23px] border-l-2 border-dashed border-frame/60 sm:left-[-39px]"
                />

                <StageHeader
                  stageNumber="04"
                  stageBadgeLabel={dictionary.timeline.stageCloudLabel}
                  stageBadgeClassName="bg-inset text-ink"
                  track={stage4Track}
                  locale={locale}
                  dictionary={dictionary}
                  isDashed
                />

                <div className="mt-4 space-y-5">
                  {cloudModules.map((moduleItem, index) => (
                    <RoadmapTimelineNode
                      key={moduleItem.id}
                      stepNumber={String(
                        LIVE_LABS.length + proModules.length + 1 + index
                      ).padStart(2, "0")}
                      moduleItem={moduleItem}
                      locale={locale}
                      dictionary={dictionary}
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
