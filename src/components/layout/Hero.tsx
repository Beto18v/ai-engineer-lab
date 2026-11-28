"use client";

import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, Layers } from "lucide-react";
import { LIVE_LABS } from "@/content/labs-registry";
import type { LabMetadata } from "@/content/types";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/cn";

export interface HeroProps {
  currentLab?: LabMetadata;
  completedCount?: number;
}

/**
 * Editorial Tactile Blueprint hero with smart continuation CTA and
 * lightweight inline lab sequence strip bridging into the curriculum timeline.
 */
export function Hero({
  currentLab = LIVE_LABS[0],
  completedCount = 0,
}: HeroProps): ReactElement {
  const { locale, dictionary } = useLanguage();

  const primaryCtaLabel =
    completedCount > 0
      ? `${dictionary.hero.continueCtaPrefix} ${currentLab.index}: ${currentLab.shortTitle[locale]}`
      : dictionary.hero.primaryCta;

  return (
    <section
      aria-labelledby="hero-heading"
      className="max-w-4xl py-10 sm:py-14 lg:py-16"
    >
      <div className="inline-flex max-w-full items-center gap-2 border-[1.5px] border-frame bg-surface px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-ink shadow-tactile-sm">
        <Layers
          className="h-3.5 w-3.5 shrink-0 text-signal"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span className="truncate">{dictionary.hero.badge}</span>
      </div>

      <h1
        id="hero-heading"
        className="mt-5 text-3xl font-bold leading-[1.08] tracking-tight text-ink sm:text-4xl lg:text-5xl"
      >
        {dictionary.hero.title}
      </h1>

      <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-muted sm:text-lg">
        {dictionary.hero.subtitle}
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link
          href={`/labs/${currentLab.slug}`}
          className="inline-flex min-h-[48px] max-w-full items-center justify-center gap-2.5 border-[1.5px] border-frame bg-signal px-5 py-2.5 font-sans text-base font-semibold tracking-tight text-on-accent shadow-tactile transition-[transform,box-shadow,background-color] duration-100 ease-out hover:-translate-y-0.5 hover:bg-[#FF5E1A] hover:shadow-tactile-md active:translate-x-[2px] active:translate-y-[2px] active:shadow-none motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
        >
          <span className="truncate">{primaryCtaLabel}</span>
          <ArrowRight
            className="h-5 w-5 shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </Link>

        <a
          href="#curriculum"
          className="inline-flex min-h-[48px] max-w-full items-center justify-center gap-2 border-[1.5px] border-frame bg-surface px-4 py-2.5 font-sans text-sm font-semibold tracking-tight text-ink shadow-tactile transition-[transform,box-shadow,background-color] duration-100 ease-out hover:-translate-y-0.5 hover:bg-canvas hover:shadow-tactile-md active:translate-x-[2px] active:translate-y-[2px] active:shadow-none motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
        >
          <span>{dictionary.curriculum.title}</span>
          <ArrowDown
            className="h-4 w-4 shrink-0 text-muted"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </a>
      </div>

      <p className="mt-3 font-mono text-xs text-muted">
        {dictionary.hero.secondaryHint}
      </p>

      <div className="mt-8 border-t border-frame/25 pt-5">
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-muted">
          {dictionary.hero.sequenceLabel}
        </p>

        <ol className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 font-mono text-xs">
          {dictionary.hero.sequenceNodes.map((nodeLabel, index) => {
            const targetLab = LIVE_LABS[index];
            const isCurrentNode = targetLab?.slug === currentLab.slug;
            const stepHref = targetLab ? `#step-${targetLab.index}` : "#curriculum";

            return (
              <li key={nodeLabel} className="inline-flex items-center gap-2">
                {index > 0 ? (
                  <ArrowRight
                    className="h-3 w-3 shrink-0 text-muted"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                ) : null}
                <a
                  href={stepHref}
                  className={cn(
                    "transition-colors hover:text-signal motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
                    isCurrentNode
                      ? "font-bold text-ink underline decoration-signal decoration-2 underline-offset-4"
                      : "font-medium text-muted"
                  )}
                >
                  {nodeLabel}
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
