"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type ReactElement,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";

export interface TermTooltipProps {
  term: string;
  definition: string;
  example?: string;
  exampleLabel?: string;
  className?: string;
}

/**
 * Accessible inline glossary term explainer with Tactile Blueprint popover.
 * Opens on click/tap, hover, or keyboard focus and closes on Escape or outside pointerdown.
 */
export function TermTooltip({
  term,
  definition,
  example,
  exampleLabel,
  className,
}: TermTooltipProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const openedOnPointerDownRef = useRef(false);
  const popoverId = useId();
  const prefersReducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setIsOpen(false);
        setIsPinned(false);
        buttonRef.current?.focus();
      }
    };

    const handlePointerDown = (event: PointerEvent): void => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setIsPinned(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen]);

  const handleMouseEnter = (): void => {
    setIsOpen(true);
  };

  const handleMouseLeave = (): void => {
    if (!isPinned) {
      setIsOpen(false);
    }
  };

  const handleFocus = (): void => {
    if (!isOpen) {
      openedOnPointerDownRef.current = true;
      setIsOpen(true);
    }
  };

  const handleBlur = (event: FocusEvent<HTMLSpanElement>): void => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsOpen(false);
      setIsPinned(false);
      openedOnPointerDownRef.current = false;
    }
  };

  const handleClick = (): void => {
    if (openedOnPointerDownRef.current) {
      openedOnPointerDownRef.current = false;
      setIsOpen(true);
      setIsPinned(true);
      return;
    }

    if (isOpen && isPinned) {
      setIsOpen(false);
      setIsPinned(false);
      return;
    }

    setIsOpen(true);
    setIsPinned(true);
  };

  return (
    <span
      ref={containerRef}
      className={cn("relative inline-flex items-center", className)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onBlur={handleBlur}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? popoverId : undefined}
        onFocus={handleFocus}
        onClick={handleClick}
        className="cursor-pointer border-b border-dashed border-signal font-semibold text-ink transition-colors duration-100 hover:text-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
      >
        {term}
      </button>

      <AnimatePresence>
        {isOpen ? (
          <motion.div
            id={popoverId}
            role="region"
            aria-label={term}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 360, damping: 28 }
            }
            className="absolute left-0 top-full z-30 mt-2 w-64 max-w-[calc(100vw-2rem)] border-[1.5px] border-frame bg-surface p-3 text-left shadow-tactile sm:w-72"
          >
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-signal">
              {term}
            </p>
            <p className="mt-1 font-sans text-xs font-normal leading-relaxed text-ink">
              {definition}
            </p>
            {example ? (
              <div className="mt-2 border border-frame/30 bg-canvas px-2.5 py-1.5 font-sans text-[11px] leading-snug text-muted">
                {exampleLabel ? (
                  <span className="mr-1 font-mono font-semibold text-ink">
                    {exampleLabel}
                  </span>
                ) : null}
                <span>{example}</span>
              </div>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </span>
  );
}
