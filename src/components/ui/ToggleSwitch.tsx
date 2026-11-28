"use client";

import type { ReactElement } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";

export interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  onLabel?: string;
  offLabel?: string;
  ariaLabel: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Tactile hardware rocker/toggle switch with Framer Motion spring physics
 * and a >=44px accessible touch target.
 */
export function ToggleSwitch({
  checked,
  onChange,
  label,
  onLabel = "ON",
  offLabel = "OFF",
  ariaLabel,
  disabled = false,
  className,
}: ToggleSwitchProps): ReactElement {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const handleToggle = (): void => {
    if (disabled) {
      return;
    }
    onChange(!checked);
  };

  return (
    <div className={cn("inline-flex flex-wrap items-center gap-3", className)}>
      <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink">
        {label}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={handleToggle}
        className={cn(
          "inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 border-[1.5px] border-frame bg-surface px-3 py-1.5 select-none",
          "shadow-tactile-sm transition-[transform,box-shadow,background-color] duration-100 ease-out motion-reduce:transition-none",
          "active:translate-x-[1px] active:translate-y-[1px] active:shadow-none",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
          "disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:translate-x-0 disabled:translate-y-0"
        )}
      >
        <span
          className={cn(
            "font-mono text-[11px] uppercase tracking-[0.08em] transition-colors motion-reduce:transition-none",
            !checked ? "font-bold text-ink" : "font-medium text-muted"
          )}
        >
          {offLabel}
        </span>

        <span
          aria-hidden="true"
          className={cn(
            "relative inline-flex h-7 w-14 shrink-0 items-center border-[1.5px] border-frame p-0.5 transition-colors duration-150 motion-reduce:transition-none",
            checked ? "bg-teal" : "bg-inset"
          )}
        >
          <motion.span
            initial={false}
            animate={{ x: checked ? 25 : 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 520, damping: 32 }
            }
            className="flex h-5 w-6 items-center justify-center border-[1.5px] border-frame bg-surface shadow-tactile-xs"
          >
            <span className="h-2.5 w-[1.5px] bg-ink/45" />
          </motion.span>
        </span>

        <span
          className={cn(
            "inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors motion-reduce:transition-none",
            checked ? "font-bold text-ink" : "font-medium text-muted"
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "inline-block h-2 w-2 border border-frame",
              checked ? "bg-teal" : "bg-inset"
            )}
          />
          <span>{onLabel}</span>
        </span>
      </button>
    </div>
  );
}
