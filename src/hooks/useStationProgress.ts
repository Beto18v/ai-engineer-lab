"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { StationId } from "@/content/types";

const STATION_IDS: readonly StationId[] = [
  "intro",
  "tokens",
  "attention",
  "temperature",
  "rag",
  "agent",
  "production",
];

const PROGRESS_STORAGE_KEY = "aienglab-station-progress";
const PROGRESS_CHANGE_EVENT = "aienglab-station-progress-change";

const DEFAULT_PROGRESS: Record<StationId, boolean> = {
  intro: false,
  tokens: false,
  attention: false,
  temperature: false,
  rag: false,
  agent: false,
  production: false,
};

let cachedRawProgress: string | null = null;
let cachedProgressSnapshot: Record<StationId, boolean> = DEFAULT_PROGRESS;
let memoryFallbackProgress: Record<StationId, boolean> = DEFAULT_PROGRESS;

function isStationId(value: unknown): value is StationId {
  return (
    value === "intro" ||
    value === "tokens" ||
    value === "attention" ||
    value === "temperature" ||
    value === "rag" ||
    value === "agent" ||
    value === "production"
  );
}

function createProgressRecord(
  partial?: Partial<Record<StationId, boolean>>
): Record<StationId, boolean> {
  return {
    intro: Boolean(partial?.intro),
    tokens: Boolean(partial?.tokens),
    attention: Boolean(partial?.attention),
    temperature: Boolean(partial?.temperature),
    rag: Boolean(partial?.rag),
    agent: Boolean(partial?.agent),
    production: Boolean(partial?.production),
  };
}

function serializeProgress(progress: Record<StationId, boolean>): string {
  const exploredIds = STATION_IDS.filter((id) => progress[id]);
  return JSON.stringify(exploredIds);
}

function parseProgress(raw: string): Record<StationId, boolean> {
  try {
    const parsed: unknown = JSON.parse(raw);

    if (Array.isArray(parsed)) {
      const next = createProgressRecord();
      for (const item of parsed) {
        if (isStationId(item)) {
          next[item] = true;
        }
      }
      return next;
    }

    if (typeof parsed === "object" && parsed !== null) {
      const record = parsed as Record<string, unknown>;
      return {
        intro: record.intro === true,
        tokens: record.tokens === true,
        attention: record.attention === true,
        temperature: record.temperature === true,
        rag: record.rag === true,
        agent: record.agent === true,
        production: record.production === true,
      };
    }
  } catch {
    return DEFAULT_PROGRESS;
  }

  return DEFAULT_PROGRESS;
}

function subscribeToProgress(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent): void => {
    if (event.key === null || event.key === PROGRESS_STORAGE_KEY) {
      if (event.newValue === null) {
        cachedRawProgress = null;
        cachedProgressSnapshot = DEFAULT_PROGRESS;
        memoryFallbackProgress = DEFAULT_PROGRESS;
      }
      callback();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(PROGRESS_CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(PROGRESS_CHANGE_EVENT, callback);
  };
}

function getClientProgressSnapshot(): Record<StationId, boolean> {
  if (typeof window === "undefined") {
    return DEFAULT_PROGRESS;
  }

  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (raw === null) {
      if (cachedRawProgress !== null) {
        cachedRawProgress = null;
        cachedProgressSnapshot = DEFAULT_PROGRESS;
        memoryFallbackProgress = DEFAULT_PROGRESS;
      }
      return memoryFallbackProgress;
    }

    if (raw === cachedRawProgress) {
      return cachedProgressSnapshot;
    }

    const parsed = parseProgress(raw);
    cachedRawProgress = raw;
    cachedProgressSnapshot = parsed;
    memoryFallbackProgress = parsed;
    return cachedProgressSnapshot;
  } catch {
    return memoryFallbackProgress;
  }
}

function getServerProgressSnapshot(): Record<StationId, boolean> {
  return DEFAULT_PROGRESS;
}

function persistProgress(next: Record<StationId, boolean>): void {
  const serialized = serializeProgress(next);

  memoryFallbackProgress = next;

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, serialized);
      cachedRawProgress = serialized;
      cachedProgressSnapshot = next;
    } catch {
      // Ignore storage errors in restricted environments; memory fallback preserves state.
    }
    window.dispatchEvent(new Event(PROGRESS_CHANGE_EVENT));
  }
}

export interface UseStationProgressResult {
  explored: Record<StationId, boolean>;
  exploredCount: number;
  totalStations: number;
  markExplored: (id: StationId) => void;
  setExplored: (id: StationId, value: boolean) => void;
  toggleExplored: (id: StationId) => void;
  resetProgress: () => void;
  observeStation: (id: StationId, element: HTMLElement | null) => () => void;
}

/**
 * Tracks explored laboratory stations in localStorage with hydration-safe reads
 * and an IntersectionObserver helper for scroll-driven discovery.
 */
export function useStationProgress(): UseStationProgressResult {
  const explored = useSyncExternalStore(
    subscribeToProgress,
    getClientProgressSnapshot,
    getServerProgressSnapshot
  );

  const setExplored = useCallback((id: StationId, value: boolean): void => {
    const current = getClientProgressSnapshot();
    if (current[id] === value) {
      return;
    }

    const next: Record<StationId, boolean> = {
      ...current,
      [id]: value,
    };
    persistProgress(next);
  }, []);

  const markExplored = useCallback(
    (id: StationId): void => {
      setExplored(id, true);
    },
    [setExplored]
  );

  const toggleExplored = useCallback(
    (id: StationId): void => {
      const current = getClientProgressSnapshot();
      setExplored(id, !current[id]);
    },
    [setExplored]
  );

  const resetProgress = useCallback((): void => {
    memoryFallbackProgress = DEFAULT_PROGRESS;
    cachedRawProgress = null;
    cachedProgressSnapshot = DEFAULT_PROGRESS;

    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
      } catch {
        // Ignore storage errors in restricted environments.
      }
      window.dispatchEvent(new Event(PROGRESS_CHANGE_EVENT));
    }
  }, []);

  const observeStation = useCallback(
    (id: StationId, element: HTMLElement | null): (() => void) => {
      if (!element || typeof IntersectionObserver === "undefined") {
        return () => {};
      }

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              markExplored(id);
            }
          }
        },
        { threshold: 0.25 }
      );

      observer.observe(element);

      return () => {
        observer.disconnect();
      };
    },
    [markExplored]
  );

  const exploredCount = useMemo(
    () =>
      STATION_IDS.reduce(
        (count, stationId) => (explored[stationId] ? count + 1 : count),
        0
      ),
    [explored]
  );

  return {
    explored,
    exploredCount,
    totalStations: STATION_IDS.length,
    markExplored,
    setExplored,
    toggleExplored,
    resetProgress,
    observeStation,
  };
}
