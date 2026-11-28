"use client";

import { useCallback, useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

export interface UseSimulatedStreamOptions {
  enabled?: boolean;
  charIntervalMs?: number;
  chunkSize?: number;
  streamKey?: string | number;
}

export interface UseSimulatedStreamResult {
  displayedText: string;
  isStreaming: boolean;
  progress: number;
  skip: () => void;
  replay: () => void;
}

interface StreamState {
  targetKey: string;
  cursor: number;
}

/**
 * Deterministic character/chunk streaming hook for simulated model outputs.
 * Reveals the full text immediately when prefers-reduced-motion is active.
 */
export function useSimulatedStream(
  text: string,
  options: UseSimulatedStreamOptions = {}
): UseSimulatedStreamResult {
  const {
    enabled = true,
    charIntervalMs = 16,
    chunkSize = 2,
    streamKey = "",
  } = options;

  const prefersReducedMotion = Boolean(useReducedMotion());
  const [replayCount, setReplayCount] = useState<number>(0);

  const activeKey = `${enabled ? "1" : "0"}::${String(streamKey)}::${replayCount}::${text}`;

  const [streamState, setStreamState] = useState<StreamState>(() => ({
    targetKey: activeKey,
    cursor: 0,
  }));

  const currentCursor =
    streamState.targetKey === activeKey ? streamState.cursor : 0;

  const stepSize = Math.max(1, Math.floor(chunkSize));
  const safeIntervalMs = Math.max(8, Math.floor(charIntervalMs));

  const isCompleted =
    !enabled ||
    prefersReducedMotion ||
    text.length === 0 ||
    currentCursor >= text.length;

  useEffect(() => {
    if (isCompleted) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setStreamState((prev) => {
        const baseCursor = prev.targetKey === activeKey ? prev.cursor : 0;
        const nextCursor = Math.min(text.length, baseCursor + stepSize);
        return {
          targetKey: activeKey,
          cursor: nextCursor,
        };
      });
    }, safeIntervalMs);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [activeKey, isCompleted, safeIntervalMs, stepSize, text.length]);

  const skip = useCallback((): void => {
    setStreamState({
      targetKey: activeKey,
      cursor: text.length,
    });
  }, [activeKey, text.length]);

  const replay = useCallback((): void => {
    setReplayCount((prev) => prev + 1);
  }, []);

  if (!enabled || text.length === 0) {
    return {
      displayedText: "",
      isStreaming: false,
      progress: 0,
      skip,
      replay,
    };
  }

  if (prefersReducedMotion) {
    return {
      displayedText: text,
      isStreaming: false,
      progress: 1,
      skip,
      replay,
    };
  }

  const boundedCursor = Math.min(text.length, currentCursor);

  return {
    displayedText: text.slice(0, boundedCursor),
    isStreaming: boundedCursor < text.length,
    progress: boundedCursor / text.length,
    skip,
    replay,
  };
}
