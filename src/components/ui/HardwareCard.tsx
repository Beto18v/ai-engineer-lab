import type { HTMLAttributes, ReactElement, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type HardwareCardSurface = "paper" | "inset" | "terminal";
export type HardwareCardShadow = "sm" | "md" | "none";

export interface HardwareCardProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  surface?: HardwareCardSurface;
  shadow?: HardwareCardShadow;
  headerLabel?: string;
  headerRight?: ReactNode;
  bodyClassName?: string;
  children: ReactNode;
}

const SURFACE_MAP: Record<HardwareCardSurface, string> = {
  paper: "bg-surface text-ink",
  inset: "bg-inset text-ink",
  terminal: "bg-terminal text-terminal-ink",
};

const SHADOW_MAP: Record<HardwareCardShadow, string> = {
  sm: "shadow-tactile",
  md: "shadow-tactile-md",
  none: "shadow-none",
};

/**
 * Modular Tactile Blueprint container card with crisp borders, architectural
 * offset shadow, and an optional hardware header bar.
 */
export function HardwareCard({
  surface = "paper",
  shadow = "sm",
  headerLabel,
  headerRight,
  bodyClassName,
  className,
  children,
  ...rest
}: HardwareCardProps): ReactElement {
  const hasHeader = headerLabel !== undefined || headerRight !== undefined;
  const isTerminal = surface === "terminal";

  return (
    <div
      className={cn(
        "border-[1.5px] border-frame",
        SURFACE_MAP[surface],
        SHADOW_MAP[shadow],
        className
      )}
      {...rest}
    >
      {hasHeader ? (
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-2 border-b-[1.5px] px-4 py-2.5",
            isTerminal ? "border-terminal-border" : "border-frame"
          )}
        >
          {headerLabel !== undefined ? (
            <span
              className={cn(
                "font-mono text-[11px] font-semibold uppercase tracking-[0.1em]",
                isTerminal ? "text-terminal-ink/80" : "text-muted"
              )}
            >
              {headerLabel}
            </span>
          ) : (
            <span />
          )}
          {headerRight !== undefined ? (
            <div className="flex items-center gap-2">{headerRight}</div>
          ) : null}
        </div>
      ) : null}
      <div className={cn("p-4 sm:p-5", bodyClassName)}>{children}</div>
    </div>
  );
}
