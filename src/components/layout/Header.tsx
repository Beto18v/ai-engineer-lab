"use client";

import { useEffect, useRef, useState, type ReactElement } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronDown, Cpu, Moon, Sun } from "lucide-react";
import type { Locale } from "@/content/types";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { cn } from "@/lib/cn";

export interface HeaderProps {
  activeLabSlug?: string;
}

const LOCALE_KEYS: readonly Locale[] = ["es", "en"];

function FlagIcon({ locale }: { locale: Locale }): ReactElement {
  if (locale === "es") {
    return (
      <svg
        width={18}
        height={12}
        viewBox="0 0 18 12"
        aria-hidden="true"
        className="h-3 w-[18px] shrink-0 border border-frame/35"
      >
        <rect x="0" y="0" width="18" height="3" fill="#AA151B" />
        <rect x="0" y="3" width="18" height="6" fill="#F1BF00" />
        <rect x="0" y="9" width="18" height="3" fill="#AA151B" />
        <rect x="3.5" y="4.5" width="2.2" height="3" fill="#AA151B" />
      </svg>
    );
  }

  return (
    <svg
      width={18}
      height={12}
      viewBox="0 0 18 12"
      aria-hidden="true"
      className="h-3 w-[18px] shrink-0 border border-frame/35"
    >
      <rect x="0" y="0" width="18" height="12" fill="#FFFFFF" />
      <rect x="0" y="0" width="18" height="1.7" fill="#B22234" />
      <rect x="0" y="3.4" width="18" height="1.7" fill="#B22234" />
      <rect x="0" y="6.8" width="18" height="1.7" fill="#B22234" />
      <rect x="0" y="10.2" width="18" height="1.8" fill="#B22234" />
      <rect x="0" y="0" width="8" height="6.8" fill="#3C3B6E" />
    </svg>
  );
}

/**
 * Sticky Tactile Blueprint hardware control bar with brand link,
 * 3-destination curriculum navigation, icon-only theme toggle,
 * and flag-only ES/EN dropdown menu.
 */
export function Header({ activeLabSlug }: HeaderProps): ReactElement {
  const { locale, setLocale, dictionary } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [isLangOpen, setIsLangOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isLangOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent): void => {
      const target = event.target;
      if (
        langMenuRef.current &&
        target instanceof Node &&
        !langMenuRef.current.contains(target)
      ) {
        setIsLangOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setIsLangOpen(false);
      }
    };

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isLangOpen]);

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

          <div className="order-2 flex shrink-0 items-center gap-2 md:order-3">
            <button
              type="button"
              onClick={toggleTheme}
              suppressHydrationWarning
              aria-label={
                theme === "dark"
                  ? dictionary.header.themeToLightAria
                  : dictionary.header.themeToDarkAria
              }
              className="inline-flex h-[38px] w-[38px] cursor-pointer items-center justify-center border-[1.5px] border-frame bg-inset text-ink shadow-tactile-sm transition-[transform,box-shadow,background-color] duration-100 hover:-translate-y-0.5 hover:bg-surface active:translate-x-[1px] active:translate-y-[1px] active:shadow-none motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
            >
              <Moon
                className="h-4 w-4 dark:hidden"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <Sun
                className="hidden h-4 w-4 dark:block"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>

            <div ref={langMenuRef} className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={isLangOpen}
                aria-label={dictionary.header.localeMenuLabel}
                onClick={() => setIsLangOpen((prev) => !prev)}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 border-[1.5px] border-frame bg-inset px-2.5 font-mono text-xs font-bold tracking-[0.06em] text-ink shadow-tactile-sm transition-[transform,box-shadow,background-color] duration-100 hover:-translate-y-0.5 hover:bg-surface active:translate-x-[1px] active:translate-y-[1px] active:shadow-none motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
              >
                <FlagIcon locale={locale} />
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 text-muted transition-transform duration-150 motion-reduce:transition-none",
                    isLangOpen && "rotate-180"
                  )}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence>
                {isLangOpen ? (
                  <motion.div
                    role="menu"
                    aria-label={dictionary.header.localeMenuLabel}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: -4 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -4 }
                    }
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 500, damping: 32 }
                    }
                    className="absolute right-0 top-full z-50 mt-2 min-w-[84px] border-[1.5px] border-frame bg-surface p-1 shadow-tactile"
                  >
                    {LOCALE_KEYS.map((option) => {
                      const entry = dictionary.header.locales[option];
                      const isActive = locale === option;

                      return (
                        <button
                          key={option}
                          type="button"
                          role="menuitemradio"
                          aria-checked={isActive}
                          aria-label={`${entry.name} (${entry.code})`}
                          title={entry.name}
                          onClick={() => {
                            setLocale(option);
                            setIsLangOpen(false);
                          }}
                          className={cn(
                            "flex w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-2 text-left font-mono text-xs transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-signal",
                            isActive
                              ? "bg-inset font-bold text-ink"
                              : "text-ink hover:bg-canvas"
                          )}
                        >
                          <FlagIcon locale={option} />
                          {isActive ? (
                            <Check
                              className="h-3.5 w-3.5 shrink-0 text-signal"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                          ) : null}
                        </button>
                      );
                    })}
                  </motion.div>
                ) : null}
              </AnimatePresence>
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
