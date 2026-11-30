"use client";

import { createElement, type ComponentType, type ReactElement } from "react";
import dynamic from "next/dynamic";
import type { StationId } from "@/content/types";

export type StationComponentProps = {
  isExplored: boolean;
  markExplored: (id: StationId) => void;
  embedded?: boolean;
};

function renderStationLoadingPlaceholder(): ReactElement {
  return createElement(
    "div",
    {
      className:
        "border-[1.5px] border-frame bg-surface p-6 font-mono text-xs text-muted",
    },
    "LOADING STATION MODULE..."
  );
}

const STATION_REGISTRY: Record<string, ComponentType<StationComponentProps>> = {
  intro: dynamic(
    () =>
      import("@/components/stations/StationIntro").then(
        (mod) => mod.StationIntro
      ),
    { loading: renderStationLoadingPlaceholder }
  ),
  tokens: dynamic(
    () =>
      import("@/components/stations/StationTokens").then(
        (mod) => mod.StationTokens
      ),
    { loading: renderStationLoadingPlaceholder }
  ),
  temperature: dynamic(
    () =>
      import("@/components/stations/StationTemperature").then(
        (mod) => mod.StationTemperature
      ),
    { loading: renderStationLoadingPlaceholder }
  ),
  attention: dynamic(
    () =>
      import("@/components/stations/StationAttention").then(
        (mod) => mod.StationAttention
      ),
    { loading: renderStationLoadingPlaceholder }
  ),
  rag: dynamic(
    () =>
      import("@/components/stations/StationRag").then((mod) => mod.StationRag),
    { loading: renderStationLoadingPlaceholder }
  ),
  agent: dynamic(
    () =>
      import("@/components/stations/StationAgent").then(
        (mod) => mod.StationAgent
      ),
    { loading: renderStationLoadingPlaceholder }
  ),
  production: dynamic(
    () =>
      import("@/components/stations/StationProduction").then(
        (mod) => mod.StationProduction
      ),
    { loading: renderStationLoadingPlaceholder }
  ),
};

export function getStationComponent(
  stationId: StationId
): ComponentType<StationComponentProps> | null {
  return STATION_REGISTRY[stationId] ?? null;
}
