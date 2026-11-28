"use client";

import { useId, type ReactElement } from "react";
import { cn } from "@/lib/cn";

export interface TactileSliderProps {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  label: string;
  ariaLabel: string;
  valueDisplay?: string;
  minLabel?: string;
  maxLabel?: string;
  ticks?: readonly number[];
  className?: string;
}

/**
 * Industrial precision fader slider built atop a native accessible range input
 * with calibrated tick marks, #FF4D00 active fill, and tactile thumb cap.
 */
export function TactileSlider({
  value,
  min,
  max,
  step,
  onChange,
  label,
  ariaLabel,
  valueDisplay,
  minLabel,
  maxLabel,
  ticks,
  className,
}: TactileSliderProps): ReactElement {
  const inputId = useId();
  const range = max - min;
  const clampedValue = Math.min(max, Math.max(min, value));
  const percent = range > 0 ? ((clampedValue - min) / range) * 100 : 0;

  return (
    <div className={cn("w-full", className)}>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <label
          htmlFor={inputId}
          className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink"
        >
          {label}
        </label>
        <span className="inline-flex items-center border-[1.5px] border-frame bg-terminal px-2.5 py-0.5 font-mono text-xs font-semibold text-terminal-ink tabular-nums shadow-tactile-sm">
          {valueDisplay ?? String(clampedValue)}
        </span>
      </div>

      <div className="relative flex min-h-[44px] w-full items-center">
        <input
          id={inputId}
          type="range"
          min={min}
          max={max}
          step={step}
          value={clampedValue}
          aria-label={ariaLabel}
          onChange={(event) => {
            const parsed = Number(event.target.value);
            if (!Number.isNaN(parsed)) {
              onChange(parsed);
            }
          }}
          className="peer relative z-10 m-0 h-[44px] w-full cursor-pointer opacity-0"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 overflow-hidden border-[1.5px] border-frame bg-inset"
        >
          <div
            className="h-full bg-signal transition-[width] duration-75 motion-reduce:transition-none"
            style={{ width: `${percent}%` }}
          />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 flex h-7 w-5 -translate-y-1/2 items-center justify-center border-[1.5px] border-frame bg-surface shadow-tactile-sm peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-signal"
          style={{
            left: `calc(${percent}% - ${(percent / 100) * 20}px)`,
          }}
        >
          <span className="h-3.5 w-[2px] bg-signal" />
        </div>
      </div>

      {ticks && ticks.length > 0 ? (
        <div
          aria-hidden="true"
          className="relative mx-[10px] mt-0.5 h-5 select-none"
        >
          {ticks.map((tick) => {
            const tickPercent =
              range > 0
                ? Math.min(100, Math.max(0, ((tick - min) / range) * 100))
                : 0;
            const isNearCurrent = Math.abs(clampedValue - tick) < step * 0.5;

            return (
              <div
                key={tick}
                className="absolute top-0 flex -translate-x-1/2 flex-col items-center"
                style={{ left: `${tickPercent}%` }}
              >
                <span
                  className={cn(
                    "h-1.5 w-[1.5px]",
                    isNearCurrent ? "bg-signal" : "bg-ink"
                  )}
                />
                <span
                  className={cn(
                    "mt-0.5 font-mono text-[10px] tabular-nums",
                    isNearCurrent ? "font-bold text-ink" : "text-muted"
                  )}
                >
                  {Number.isInteger(tick) ? tick.toFixed(1) : String(tick)}
                </span>
              </div>
            );
          })}
        </div>
      ) : null}

      {minLabel || maxLabel ? (
        <div className="mt-1.5 flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-muted">
          <span>{minLabel ?? ""}</span>
          <span>{maxLabel ?? ""}</span>
        </div>
      ) : null}
    </div>
  );
}
