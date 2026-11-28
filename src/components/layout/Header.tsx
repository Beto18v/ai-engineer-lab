"use client";

import type { ReactElement } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Cpu, Moon, Sun } from "lucide-react";
import type { Locale } from "@/content/types";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { cn } from "@/lib/cn";

export interface HeaderProps {
  activeLabSlug?: string;
}

const LOCALE_OPTIONS: readonly { id: Locale; label: string }[] = [
  { id: "es", label: "ES" },
  { id: "en", label: "EN" },
];

/**
 * Sticky Tactile Blueprint hardware control bar with brand link,
 * 4-destination curriculum navigation, theme switch, and ES/EN switch.
 */
export function Header({ activeLabSlug }: HeaderProps): ReactElement {
  const { locale, setLocale, dictionary } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <header
      data-active-lab={activeLabSlug}
      className="sticky top-0 z-40 border-b-[1.5px] border-frame bg-surface"
    >
      <div className="mx-auto max-w-6xl px-4 py-2.5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 md:flex-nowrap">
          <Link
            href="/"
            className="group order-1 inline-flex min-w-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
          >
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center border-[1.5px] border-frame bg-signal text-on-accent shadow-tactile-sm transition-transform duration-100 group-hover:-translate-y-0.5 motion-reduce:transition-none"
            >
              <Cpu className="h-4 w-4" strokeWidth={1.75} />
            </span>

            <span className="min-w-0 truncate text-sm font-bold tracking-tight text-ink sm:text-base">
              {dictionary.header.brandName}
            </span>
          </Link>

          <div className="order-2 flex shrink-0 items-center gap-2 md:order-3 sm:gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              suppressHydrationWarning
              aria-label={
                theme === "dark"
                  ? dictionary.header.themeToLightAria
                  : dictionary.header.themeToDarkAria
              }
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 border-[1.5px] border-frame bg-inset p-0.5 pr-2 font-mono text-xs font-bold tracking-[0.06em] text-ink shadow-tactile-sm transition-[transform,box-shadow,background-color] duration-100 hover:-translate-y-0.5 hover:bg-surface active:translate-x-[1px] active:translate-y-[1px] active:shadow-none motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
            >
              <span
                aria-hidden="true"
                className="flex h-[30px] w-[30px] shrink-0 items-center justify-center border border-frame bg-signal text-on-accent"
              >
                <Moon
                  className="h-3.5 w-3.5 dark:hidden"
                  strokeWidth={1.75}
                />
                <Sun
                  className="hidden h-3.5 w-3.5 dark:block"
                  strokeWidth={1.75}
                />
              </span>

              <span className="hidden sm:inline">
                <span className="dark:hidden">
                  {dictionary.header.themeDarkLabel}
                </span>
                <span className="hidden dark:inline">
                  {dictionary.header.themeLightLabel}
                </span>
              </span>
            </button>

            <div
              role="group"
              aria-label={dictionary.header.localeToggleAria}
              className="inline-flex min-h-[38px] items-center border-[1.5px] border-frame bg-inset p-0.5 shadow-tactile-sm"
            >
              {LOCALE_OPTIONS.map((option) => {
                const isActive = locale === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setLocale(option.id)}
                    className={cn(
                      "relative min-h-[30px] min-w-[36px] cursor-pointer px-2.5 py-1 font-mono text-xs font-bold tracking-[0.08em] transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-signal",
                      isActive ? "text-on-accent" : "text-muted hover:text-ink"
                    )}
                  >
                    {isActive ? (
                      <motion.span
                        layoutId="header-locale-pill"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 520, damping: 34 }
                        }
                        aria-hidden="true"
                        className="absolute inset-0 border border-frame bg-signal"
                      />
                    ) : null}
                    <span className="relative z-10">{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <nav
            aria-label={dictionary.header.mobileNavLabel}
            className="order-3 flex w-full items-center gap-1.5 overflow-x-auto border-t border-frame/25 pt-2 md:order-2 md:w-auto md:overflow-visible md:border-t-0 md:pt-0 lg:gap-2"
          >
            {dictionary.header.navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-[34px] shrink-0 items-center border-[1.5px] border-frame bg-canvas px-2.5 py-1 font-mono text-[11px] font-semibold text-ink shadow-tactile-xs transition-[transform,box-shadow,background-color] duration-100 hover:-translate-y-0.5 hover:bg-inset active:translate-x-[1px] active:translate-y-[1px] active:shadow-none md:min-h-[36px] md:border-transparent md:bg-transparent md:text-xs md:shadow-none md:hover:translate-y-0 md:hover:border-frame md:hover:bg-canvas motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
