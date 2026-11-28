"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { en } from "@/content/i18n/en";
import { es } from "@/content/i18n/es";
import type { Locale, UiDictionary } from "@/content/types";

const LOCALE_STORAGE_KEY = "aienglab-locale";
const LOCALE_CHANGE_EVENT = "aienglab-locale-change";
const DEFAULT_LOCALE: Locale = "es";

const TITLE_BY_LOCALE: Record<Locale, string> = {
  es: "Laboratorio Ingeniero de IA | AI Engineer Laboratory",
  en: "AI Engineer Laboratory | Laboratorio Ingeniero de IA",
};

const DICTIONARIES: Record<Locale, UiDictionary> = {
  es,
  en,
};

let memoryFallbackLocale: Locale = DEFAULT_LOCALE;

export interface LanguageContextValue {
  locale: Locale;
  setLocale: (nextLocale: Locale) => void;
  toggleLocale: () => void;
  dictionary: UiDictionary;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function isLocale(value: string | null): value is Locale {
  return value === "es" || value === "en";
}

function subscribeToLocale(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent): void => {
    if (event.key === null || event.key === LOCALE_STORAGE_KEY) {
      callback();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(LOCALE_CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(LOCALE_CHANGE_EVENT, callback);
  };
}

function getClientLocaleSnapshot(): Locale {
  if (typeof window === "undefined") {
    return DEFAULT_LOCALE;
  }

  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (isLocale(stored)) {
      memoryFallbackLocale = stored;
      return stored;
    }
  } catch {
    return memoryFallbackLocale;
  }

  return memoryFallbackLocale;
}

function getServerLocaleSnapshot(): Locale {
  return DEFAULT_LOCALE;
}

export function LanguageProvider({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): React.ReactElement {
  const locale = useSyncExternalStore(
    subscribeToLocale,
    getClientLocaleSnapshot,
    getServerLocaleSnapshot
  );

  const setLocale = useCallback((nextLocale: Locale): void => {
    memoryFallbackLocale = nextLocale;
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
      } catch {
        // Ignore storage errors in restricted environments; memory fallback holds active value.
      }
      window.dispatchEvent(new Event(LOCALE_CHANGE_EVENT));
    }
  }, []);

  const toggleLocale = useCallback((): void => {
    const current = getClientLocaleSnapshot();
    setLocale(current === "es" ? "en" : "es");
  }, [setLocale]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = TITLE_BY_LOCALE[locale];
  }, [locale]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      dictionary: DICTIONARIES[locale],
    }),
    [locale, setLocale, toggleLocale]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (context === null) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
