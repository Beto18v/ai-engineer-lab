"use client";

import { useEffect, useRef, type ReactElement, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { StatusLed } from "@/components/ui/StatusLed";
import type { StationId } from "@/content/types";
import { cn } from "@/lib/cn";

export interface StationWrapperProps {
  id: StationId;
  indexTag: string;
  title: string;
  subtitle: string;
  explanation: string;
  isExplored: boolean;
  exploredLabel: string;
  pendingLabel: string;
  embedded?: boolean;
  onVisible?: (id: StationId) => void;
  className?: string;
  children: ReactNode;
}

/**
 * Semantic section wrapper for interactive laboratory stations.
 * Supports embedded mode inside dedicated lab workspaces and standalone mode
 * with hardware indexing, status diode, and motion-safe reveal.
 */
export function StationWrapper({
  id,
  indexTag,
  title,
  subtitle,
  explanation,
  isExplored,
  exploredLabel,
  pendingLabel,
  embedded = false,
  onVisible,
  className,
  children,
}: StationWrapperProps): ReactElement {
  const sectionRef = useRef<HTMLElement | null>(null);
  const onVisibleRef = useRef(onVisible);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const hasOnVisible = Boolean(onVisible);

  useEffect(() => {
    onVisibleRef.current = onVisible;
  }, [onVisible]);

  useEffect(() => {
    const element = sectionRef.current;
    if (!element || !hasOnVisible || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            onVisibleRef.current?.(id);
          }
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [id, hasOnVisible]);

  if (embedded) {
    return (
      <section ref={sectionRef} id={id} className={cn("scroll-mt-24", className)}>
        <p className="mb-4 border-l-2 border-signal pl-3 text-sm leading-relaxed text-muted">
          {explanation}
        </p>
        {children}
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id={id}
      aria-labelledby={`${id}-heading`}
      className={cn(
        "scroll-mt-24 border-t-[1.5px] border-frame/30 dark:border-frame py-12 sm:py-16",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center border-[1.5px] border-frame bg-surface px-3 py-1 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-ink shadow-tactile-sm">
          {indexTag}
        </span>

        <div className="inline-flex items-center border-[1.5px] border-frame bg-surface px-3 py-1 shadow-tactile-sm">
          <StatusLed
            size="sm"
            tone={isExplored ? "online" : "idle"}
            pulse={isExplored}
            label={isExplored ? exploredLabel : pendingLabel}
          />
        </div>
      </div>

      <div className="mt-5">
        <h2
          id={`${id}-heading`}
          className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
        >
          {title}
        </h2>

        <p className="mt-2 flex items-center gap-2 font-mono text-sm font-semibold text-ink">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 shrink-0 border border-frame bg-signal"
          />
          <span>{subtitle}</span>
        </p>

        <p className="mt-3 max-w-[70ch] text-base leading-relaxed text-muted">
          {explanation}
        </p>
      </div>

      <motion.div
        initial={false}
        whileInView={prefersReducedMotion ? undefined : { y: [8, 0] }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
        className="mt-6"
      >
        {children}
      </motion.div>
    </section>
  );
}
