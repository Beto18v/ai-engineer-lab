"use client";

import {
  useState,
  useSyncExternalStore,
  type FormEvent,
  type ReactElement,
} from "react";
import Link from "next/link";
import { ArrowUpRight, Check, CheckCircle2, Mail } from "lucide-react";
import { HardwareCard } from "@/components/ui/HardwareCard";
import { StatusLed } from "@/components/ui/StatusLed";
import { TactileButton } from "@/components/ui/TactileButton";
import { useLanguage } from "@/context/LanguageContext";
import { trackEvent } from "@/lib/analytics";

const DISPATCH_STORAGE_KEY = "aienglab-dispatch-subscription";
const DISPATCH_CHANGE_EVENT = "aienglab-dispatch-subscription-change";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

let memoryFallbackEmail: string | null = null;
let memoryOnlyActive = false;

function subscribeToDispatch(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent): void => {
    if (event.key === null || event.key === DISPATCH_STORAGE_KEY) {
      if (event.newValue === null) {
        memoryFallbackEmail = null;
        memoryOnlyActive = false;
      }
      callback();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(DISPATCH_CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(DISPATCH_CHANGE_EVENT, callback);
  };
}

function getClientDispatchSnapshot(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(DISPATCH_STORAGE_KEY);
    if (raw !== null && raw.trim().length > 0) {
      const normalized = raw.trim();
      memoryFallbackEmail = normalized;
      memoryOnlyActive = false;
      return normalized;
    }

    if (raw === null) {
      return memoryOnlyActive ? memoryFallbackEmail : null;
    }
  } catch {
    return memoryFallbackEmail;
  }

  return null;
}

function getServerDispatchSnapshot(): string | null {
  return null;
}

function saveDispatchEmail(email: string): void {
  memoryFallbackEmail = email;

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(DISPATCH_STORAGE_KEY, email);
      memoryOnlyActive = false;
    } catch {
      // Preserve session state in memory when storage access is restricted.
      memoryOnlyActive = true;
    }
    window.dispatchEvent(new Event(DISPATCH_CHANGE_EVENT));
  }
}

function clearDispatchEmail(): void {
  memoryFallbackEmail = null;
  memoryOnlyActive = false;

  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(DISPATCH_STORAGE_KEY);
    } catch {
      // Ignore storage access errors in restricted browsing contexts.
    }
    window.dispatchEvent(new Event(DISPATCH_CHANGE_EVENT));
  }
}

type NewsletterErrorKind = "invalid_email" | "provider_error" | null;

interface SubscribeApiResponse {
  ok?: boolean;
  provider?: string;
}

/**
 * Laboratory footer split into two structured blocks:
 * 1) Newsletter lab-release dispatch card (#newsletter)
 * 2) Minimalist author attribution, quick navigation links, and colophon.
 */
export function Footer(): ReactElement {
  const { dictionary, locale } = useLanguage();
  const subscribedEmail = useSyncExternalStore(
    subscribeToDispatch,
    getClientDispatchSnapshot,
    getServerDispatchSnapshot
  );

  const [emailInput, setEmailInput] = useState("");
  const [errorKind, setErrorKind] = useState<NewsletterErrorKind>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subscriptionProvider, setSubscriptionProvider] = useState<
    string | null
  >(null);

  const isSubscribed = Boolean(subscribedEmail);
  const hasError = errorKind !== null;

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const trimmed = emailInput.trim();

    if (trimmed.length > 254 || !EMAIL_PATTERN.test(trimmed)) {
      setErrorKind("invalid_email");
      return;
    }

    setErrorKind(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: trimmed,
          locale,
        }),
      });

      const payload = (await response
        .json()
        .catch(() => null)) as SubscribeApiResponse | null;
      const provider = payload?.provider ?? "unknown";

      if (!response.ok) {
        setErrorKind("provider_error");
        trackEvent("newsletter_subscribe", {
          provider,
          locale,
          status: "error",
        });
        return;
      }

      setSubscriptionProvider(provider);
      saveDispatchEmail(trimmed);
      trackEvent("newsletter_subscribe", {
        provider,
        locale,
        status: "success",
      });
    } catch {
      setErrorKind("provider_error");
      trackEvent("newsletter_subscribe", {
        provider: "network",
        locale,
        status: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetEmail = (): void => {
    setEmailInput(subscribedEmail ?? "");
    setSubscriptionProvider(null);
    setErrorKind(null);
    clearDispatchEmail();
  };

  return (
    <footer className="mt-12 border-t-[1.5px] border-frame bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <section
          id="newsletter"
          aria-labelledby="newsletter-heading"
          className="scroll-mt-24"
        >
          <HardwareCard surface="paper" shadow="md">
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
              <div className="min-w-0 lg:col-span-6">
                <div className="flex items-center gap-2.5">
                  <StatusLed
                    tone={isSubscribed ? "online" : "signal"}
                    pulse={isSubscribed}
                    size="sm"
                  />
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-muted">
                    {dictionary.newsletter.eyebrow}
                  </span>
                </div>

                <h2
                  id="newsletter-heading"
                  className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl"
                >
                  {dictionary.newsletter.title}
                </h2>
                <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-muted sm:text-base">
                  {dictionary.newsletter.subtitle}
                </p>

                <ul className="mt-5 space-y-2.5">
                  {dictionary.newsletter.benefits.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-start gap-2.5 text-sm leading-snug text-ink"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-signal"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="min-w-0 border-t-[1.5px] border-frame/30 pt-5 lg:col-span-6 lg:border-t-0 lg:border-l-[1.5px] lg:pl-8 lg:pt-0">
                {isSubscribed ? (
                  <div className="border-[1.5px] border-frame bg-teal p-4 text-on-accent shadow-tactile-sm">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-xs font-bold uppercase tracking-[0.06em]">
                          {dictionary.newsletter.confirmedTitle}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-on-accent">
                          {dictionary.newsletter.confirmedDetail}
                        </p>
                        <p className="mt-2 truncate font-mono text-xs font-semibold text-on-accent">
                          {subscribedEmail}
                        </p>
                        {subscriptionProvider === "local-pending" ? (
                          <p className="mt-1.5 font-mono text-[11px] leading-snug text-on-accent/85">
                            {dictionary.newsletter.localPendingNote}
                          </p>
                        ) : null}
                        <button
                          type="button"
                          onClick={handleResetEmail}
                          className="mt-2.5 inline-flex font-mono text-[11px] font-semibold underline decoration-on-accent/70 underline-offset-4 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-on-accent"
                        >
                          {dictionary.newsletter.changeEmailLabel}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <form
                    noValidate
                    onSubmit={(event) => {
                      void handleSubmit(event);
                    }}
                    className="space-y-3"
                  >
                    <div className="flex flex-col gap-2.5 sm:flex-row">
                      <div className="min-w-0 flex-1">
                        <label htmlFor="dispatch-email" className="sr-only">
                          {dictionary.newsletter.emailAria}
                        </label>
                        <input
                          id="dispatch-email"
                          type="email"
                          autoComplete="email"
                          value={emailInput}
                          onChange={(event) => {
                            setEmailInput(event.target.value);
                            if (hasError) {
                              setErrorKind(null);
                            }
                          }}
                          placeholder={dictionary.newsletter.emailPlaceholder}
                          aria-invalid={hasError}
                          aria-describedby={
                            hasError ? "dispatch-email-error" : undefined
                          }
                          className="min-h-[44px] w-full border-[1.5px] border-frame bg-canvas px-3.5 py-2 font-mono text-xs text-ink placeholder:text-muted/80 focus-visible:outline-2 focus-visible:outline-signal sm:text-sm"
                        />
                      </div>

                      <TactileButton
                        type="submit"
                        variant="primary"
                        size="md"
                        disabled={isSubmitting}
                        className="w-full shrink-0 sm:w-auto"
                        icon={<Mail className="h-4 w-4" strokeWidth={1.75} />}
                      >
                        {isSubmitting
                          ? dictionary.newsletter.submittingLabel
                          : dictionary.newsletter.submitLabel}
                      </TactileButton>
                    </div>

                    {hasError ? (
                      <p
                        id="dispatch-email-error"
                        role="alert"
                        className="font-mono text-xs font-semibold text-red dark:text-[#F87171]"
                      >
                        {errorKind === "provider_error"
                          ? dictionary.newsletter.providerErrorLabel
                          : dictionary.newsletter.invalidEmailLabel}
                      </p>
                    ) : null}
                  </form>
                )}

                <p className="mt-3 font-mono text-xs text-muted">
                  {dictionary.newsletter.cadenceNote}
                </p>
              </div>
            </div>
          </HardwareCard>
        </section>

        <div className="mt-10 border-t-[1.5px] border-frame/25 pt-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="min-w-0 space-y-2 md:col-span-7">
              <p className="text-base font-medium text-ink">
                {dictionary.footer.authorLabel}{" "}
                <a
                  href={dictionary.footer.authorUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    trackEvent("click_portfolio", { location: "footer" });
                  }}
                  className="font-bold underline decoration-signal decoration-2 underline-offset-4 transition-colors hover:text-signal focus-visible:outline-2 focus-visible:outline-signal"
                >
                  {dictionary.footer.authorName}
                </a>
              </p>

              <p className="max-w-[56ch] text-sm leading-relaxed text-muted">
                {dictionary.footer.authorRole}
              </p>

              <a
                href={dictionary.footer.customAgentsHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackEvent("click_portfolio", { location: "footer" });
                }}
                className="inline-flex items-center gap-1 pt-1 font-mono text-xs font-semibold text-ink transition-colors hover:text-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
              >
                <span>{dictionary.footer.customAgentsCta}</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </a>
            </div>

            <div className="min-w-0 md:col-span-5">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-muted">
                {dictionary.footer.quickLinksTitle}
              </p>

              <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
                {dictionary.footer.quickLinks.map((item) => (
                  <li key={item.href} className="min-w-0">
                    <Link
                      href={item.href}
                      className="inline-flex font-mono text-xs leading-snug text-ink transition-colors hover:text-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li className="min-w-0">
                  <a
                    href={dictionary.footer.operationsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      trackEvent("click_operations_bridge", {
                        source: "footer",
                      });
                    }}
                    className="inline-flex items-center gap-1 font-mono text-xs leading-snug text-ink transition-colors hover:text-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
                  >
                    <span>{dictionary.footer.operationsLabel}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-frame/20 pt-4 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
            {dictionary.footer.colophon}
          </div>
        </div>
      </div>
    </footer>
  );
}
