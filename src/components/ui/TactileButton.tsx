"use client";

import type { ButtonHTMLAttributes, ReactElement, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type TactileButtonVariant = "primary" | "secondary" | "dark" | "ghost";
export type TactileButtonSize = "sm" | "md" | "lg";

export interface TactileButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: TactileButtonVariant;
  size?: TactileButtonSize;
  active?: boolean;
  icon?: ReactNode;
}

const VARIANT_MAP: Record<TactileButtonVariant, string> = {
  primary: "bg-signal text-on-accent font-semibold hover:bg-[#FF5E1A]",
  secondary: "bg-surface text-ink font-medium hover:bg-canvas",
  dark: "bg-terminal text-terminal-ink font-medium hover:bg-[#262623]",
  ghost: "bg-inset text-ink font-medium hover:bg-surface",
};

const ACTIVE_VARIANT_MAP: Record<TactileButtonVariant, string> = {
  primary:
    "bg-signal text-on-accent font-semibold translate-x-[2px] translate-y-[2px] shadow-none",
  secondary:
    "bg-signal text-on-accent font-semibold translate-x-[2px] translate-y-[2px] shadow-none hover:bg-signal",
  dark: "bg-terminal text-terminal-ink font-semibold ring-2 ring-signal translate-x-[2px] translate-y-[2px] shadow-none",
  ghost:
    "bg-signal text-on-accent font-semibold translate-x-[2px] translate-y-[2px] shadow-none hover:bg-signal",
};

const SIZE_MAP: Record<TactileButtonSize, string> = {
  sm: "min-h-[36px] px-3 py-1.5 text-xs gap-1.5",
  md: "min-h-[44px] px-4 py-2 text-sm gap-2",
  lg: "min-h-[48px] px-5 py-2.5 text-base gap-2.5",
};

/**
 * Physical push-button with Tactile Blueprint borders, hard offset shadow,
 * and depressed mechanical latch state.
 */
export function TactileButton({
  variant = "secondary",
  size = "md",
  active,
  icon,
  type = "button",
  className,
  children,
  ...rest
}: TactileButtonProps): ReactElement {
  const isActive = Boolean(active);

  return (
    <button
      type={type}
      aria-pressed={active !== undefined ? isActive : undefined}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center border-[1.5px] border-frame font-sans tracking-tight select-none",
        "transition-[transform,box-shadow,background-color,color] duration-100 ease-out motion-reduce:transition-none",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
        isActive
          ? ACTIVE_VARIANT_MAP[variant]
          : cn(
              VARIANT_MAP[variant],
              "shadow-tactile hover:-translate-y-0.5 hover:shadow-tactile-md active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            ),
        "disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:translate-x-0 disabled:translate-y-0 disabled:hover:translate-y-0 disabled:hover:shadow-none",
        SIZE_MAP[size],
        className
      )}
      {...rest}
    >
      {icon ? (
        <span aria-hidden="true" className="inline-flex shrink-0 items-center">
          {icon}
        </span>
      ) : null}
      <span>{children}</span>
    </button>
  );
}
