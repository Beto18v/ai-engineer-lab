import type { LabMetadata, TrackId } from "@/content/types";
import { lab01WhatIsAi } from "./01-what-is-ai";
import { lab02TokensEmbeddings } from "./02-tokens-embeddings";
import { lab03TemperatureSoftmax } from "./03-temperature-softmax";
import { lab04TransformerAttention } from "./04-transformer-attention";
import { lab05SearchAndRag } from "./05-search-and-rag";
import { lab06AgentToolLoops } from "./06-agent-tool-loops";
import { lab07ProductionGuardrails } from "./07-production-guardrails";

export { CURRICULUM_TRACKS, ROADMAP_MODULES } from "./tracks-and-roadmap";

export const ALL_LABS: readonly LabMetadata[] = [
  lab01WhatIsAi,
  lab02TokensEmbeddings,
  lab03TemperatureSoftmax,
  lab04TransformerAttention,
  lab05SearchAndRag,
  lab06AgentToolLoops,
  lab07ProductionGuardrails,
];

export const LIVE_LABS: readonly LabMetadata[] = ALL_LABS.filter(
  (lab) => lab.status === "live"
);

export function getLabBySlug(slug: string): LabMetadata | undefined {
  return LIVE_LABS.find((lab) => lab.slug === slug);
}

export function getAdjacentLabs(slug: string): {
  prev: LabMetadata | null;
  next: LabMetadata | null;
} {
  const index = LIVE_LABS.findIndex((lab) => lab.slug === slug);
  if (index === -1) {
    return { prev: null, next: null };
  }

  return {
    prev: index > 0 ? LIVE_LABS[index - 1] : null,
    next: index < LIVE_LABS.length - 1 ? LIVE_LABS[index + 1] : null,
  };
}

export function getLabsByTrack(trackId: TrackId): LabMetadata[] {
  return LIVE_LABS.filter((lab) => lab.trackId === trackId);
}
