"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";

export type ThemeMode = "light" | "dark";

const THEME_STORAGE_KEY = "aienglab-theme";
const THEME_CHANGE_EVENT = "aienglab-theme-change";
const COLOR_SCHEME_MEDIA_QUERY = "(prefers-color-scheme: dark)";
const DEFAULT_THEME: ThemeMode = "light";

let memoryFallbackTheme: ThemeMode | null = null;

export interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (nextTheme: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function isThemeMode(value: string | null): value is ThemeMode {
  return value === "light" || value === "dark";
}

function getPreferredOsTheme(): ThemeMode {
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(COLOR_SCHEME_MEDIA_QUERY).matches
  ) {
    return "dark";
  }
  return DEFAULT_THEME;
}

function subscribeToTheme(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent): void => {
    if (event.key === null || event.key === THEME_STORAGE_KEY) {
      if (event.newValue === null) {
        memoryFallbackTheme = null;
      }
      callback();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(THEME_CHANGE_EVENT, callback);

  const mediaQueryList =
    typeof window.matchMedia === "function"
      ? window.matchMedia(COLOR_SCHEME_MEDIA_QUERY)
      : null;

  if (mediaQueryList !== null && typeof mediaQueryList.addEventListener === "function") {
    mediaQueryList.addEventListener("change", callback);
  }

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
    if (
      mediaQueryList !== null &&
      typeof mediaQueryList.removeEventListener === "function"
    ) {
      mediaQueryList.removeEventListener("change", callback);
    }
  };
}

function getClientThemeSnapshot(): ThemeMode {
  if (typeof window === "undefined") {
    return DEFAULT_THEME;
  }

  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (isThemeMode(stored)) {
      memoryFallbackTheme = stored;
      return stored;
    }
  } catch {
    if (memoryFallbackTheme !== null) {
      return memoryFallbackTheme;
    }
    return getPreferredOsTheme();
  }

  if (memoryFallbackTheme !== null) {
    return memoryFallbackTheme;
  }

  return getPreferredOsTheme();
}

function getServerThemeSnapshot(): ThemeMode {
  return DEFAULT_THEME;
}

/**
 * Provides client-persisted light/dark Tactile Blueprint theme state
 * synced with `html.dark` and OS preference fallback.
 */
export function ThemeProvider({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): React.ReactElement {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getClientThemeSnapshot,
    getServerThemeSnapshot
  );

  const setTheme = useCallback((nextTheme: ThemeMode): void => {
    memoryFallbackTheme = nextTheme;
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      } catch {
        // Ignore storage errors in restricted environments; memory fallback holds active value.
      }
      window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
    }
  }, []);

  const toggleTheme = useCallback((): void => {
    const current = getClientThemeSnapshot();
    setTheme(current === "dark" ? "light" : "dark");
  }, [setTheme]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      setTheme,
      toggleTheme,
    }),
    [theme, setTheme, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

/**
 * Returns the active theme mode and setters from `ThemeProvider`.
 */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (context === null) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
