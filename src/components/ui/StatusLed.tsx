"use client";

import type { ReactElement } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";

export type StatusLedTone = "online" | "signal" | "amber" | "danger" | "idle";
export type StatusLedSize = "sm" | "md";

export interface StatusLedProps {
  tone?: StatusLedTone;
  pulse?: boolean;
  label?: string;
  size?: StatusLedSize;
  className?: string;
}

const TONE_BG_MAP: Record<StatusLedTone, string> = {
  online: "bg-teal",
  signal: "bg-signal",
  amber: "bg-amber",
  danger: "bg-red",
  idle: "bg-inset",
};

const SIZE_MAP: Record<StatusLedSize, { diode: string; label: string }> = {
  sm: {
    diode: "h-2.5 w-2.5",
    label: "text-[11px]",
  },
  md: {
    diode: "h-3 w-3",
    label: "text-xs",
  },
};

/**
 * Geometric industrial LED diode indicator with optional reduced-motion-safe pulse.
 */
export function StatusLed({
  tone = "idle",
  pulse = false,
  label,
  size = "md",
  className,
}: StatusLedProps): ReactElement {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const shouldPulse = pulse && !prefersReducedMotion && tone !== "idle";
  const sizeTokens = SIZE_MAP[size];

  return (
    <span className={cn("inline-flex items-center gap-2 select-none", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center border-[1.5px] border-frame",
          sizeTokens.diode,
          TONE_BG_MAP[tone]
        )}
      >
        {shouldPulse ? (
          <motion.span
            className="absolute inset-[1px] bg-terminal-ink/60"
            animate={{ opacity: [0.1, 0.8, 0.1] }}
            transition={{
              duration: 1.6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ) : null}
      </span>
      {label ? (
        <span
          className={cn(
            "font-mono font-medium uppercase tracking-[0.08em]",
            sizeTokens.label,
            tone === "idle" ? "text-muted" : "text-ink"
          )}
        >
          {label}
        </span>
      ) : null}
    </span>
  );
}
