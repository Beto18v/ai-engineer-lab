import type { AgentStepId, AgentTaskDefinition } from "@/core/agent-machine";
import type {
  AttentionRole,
  AttentionScenarioDefinition,
} from "@/core/attention";
import type {
  GuardrailDecision,
  GuardrailScenarioType,
} from "@/core/guardrails";
import type { LogitCandidate, ProbabilityRegime } from "@/core/probability";
import type { KnowledgeChunk, RetrievalMode } from "@/core/rag-engine";
import type { SemanticClusterId } from "@/core/tokenizer";

export type Locale = "es" | "en";

export type StationId = string;

export type StationIndex = string;

export type LabSlug = string;

export type TrackId =
  | "transformer"
  | "search-agents"
  | "production-pro"
  | "cloud-infra"
  | (string & {});

export type LabTier = "free" | "pro" | "cloud";

export type LabStatus = "live" | "soon" | "roadmap";

export type LabLevel = "foundations" | "intermediate" | "advanced";

export type LocalizedText = Record<Locale, string>;

export interface StationNavItem {
  id: StationId;
  index: StationIndex;
  shortLabel: string;
  title: string;
}

export interface HeaderNavItem {
  label: string;
  href: string;
}

export interface HeroFlowStep {
  step: string;
  title: string;
  detail: string;
  href: string;
  badge: string;
}

export interface HeroSchematicNode {
  index: StationIndex;
  id: StationId;
  label: string;
  spec: string;
}

export interface HeroMetricItem {
  label: string;
  value: string;
}

export interface LabGlossaryItem {
  term: string;
  simpleMeaning: string;
  example: string;
}

export interface LabMechanismBlock {
  simpleTitle: LocalizedText;
  simpleBody: LocalizedText;
  glossary: Record<Locale, readonly LabGlossaryItem[]>;
  problemTitle: LocalizedText;
  problemBody: LocalizedText;
  formulaLabel: LocalizedText;
  formulaText: string;
  keyTakeaways: Record<Locale, readonly string[]>;
}

export type ProductionCodeLanguage = "python" | "typescript";

export interface LabProductionBridgeBlock {
  codeTitle: LocalizedText;
  snippets: Record<ProductionCodeLanguage, string>;
  commonPitfalls: Record<Locale, readonly string[]>;
}

export interface LabExternalBridge {
  eyebrow: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  ctaLabel: LocalizedText;
  href: string;
}

export interface LabMetadata {
  slug: LabSlug;
  stationId: StationId;
  trackId: TrackId;
  index: StationIndex;
  codeTag: string;
  title: LocalizedText;
  shortTitle: LocalizedText;
  subtitle: LocalizedText;
  summary: LocalizedText;
  level: LabLevel;
  estimatedMinutes: number;
  concepts: Record<Locale, readonly string[]>;
  tier: LabTier;
  status: LabStatus;
  experiments?: Record<Locale, readonly string[]>;
  mechanism: LabMechanismBlock;
  productionBridge: LabProductionBridgeBlock;
  externalBridge?: LabExternalBridge;
}

export interface TrackDefinition {
  id: TrackId;
  code: string;
  order: number;
  tier: LabTier;
  status: LabStatus;
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  targetRelease: LocalizedText;
}

export interface RoadmapModuleItem {
  id: string;
  trackId: TrackId;
  code: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  level: LabLevel;
  estimatedMinutes: number;
  concepts: Record<Locale, readonly string[]>;
  tier: LabTier;
  status: Exclude<LabStatus, "live">;
  targetRelease: LocalizedText;
  modules: Record<Locale, readonly string[]>;
}

export interface UiDictionary {
  meta: {
    title: string;
    description: string;
  };
  header: {
    brandName: string;
    brandSubtitle: string;
    statusLabel: string;
    progressLabel: string;
    localeToggleAria: string;
    localeMenuLabel: string;
    locales: Record<Locale, { code: string; name: string }>;
    mobileNavLabel: string;
    themeToDarkAria: string;
    themeToLightAria: string;
    themeDarkLabel: string;
    themeLightLabel: string;
    navItems: readonly HeaderNavItem[];
    stations: readonly StationNavItem[];
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    continueCtaPrefix: string;
    secondaryHint: string;
    sequenceLabel: string;
    sequenceNodes: readonly string[];
    flowTitle: string;
    flowSteps: readonly HeroFlowStep[];
    schematicTitle: string;
    schematicSubtitle: string;
    schematicNodes: readonly HeroSchematicNode[];
    metricsStrip: readonly HeroMetricItem[];
  };
  common: {
    exploredLabel: string;
    pendingLabel: string;
    resetLabel: string;
    copyLabel: string;
    copiedLabel: string;
    presetsLabel: string;
    liveOutputLabel: string;
    telemetryLabel: string;
  };
  curriculum: {
    eyebrow: string;
    title: string;
    subtitle: string;
    openLabCta: string;
    exploredBadge: string;
    pendingBadge: string;
    visitedBadge: string;
    stepPrefix: string;
    freeFlowHint: string;
    minutesSuffix: string;
    tierLabels: Record<LabTier, string>;
    statusLabels: Record<LabStatus, string>;
    levelLabels: Record<LabLevel, string>;
    trackStatusLive: string;
    trackStatusRoadmap: string;
    proSectionTitle: string;
    proSectionSubtitle: string;
    cloudSectionEyebrow: string;
    cloudSectionTitle: string;
    cloudSectionSubtitle: string;
    cloudCtaLabel: string;
    roadmapModulesLabel: string;
  };
  timeline: {
    progressTitle: string;
    completedOfLabel: string;
    allDoneLabel: string;
    resetProgressLabel: string;
    youAreHereBadge: string;
    nextUpBadge: string;
    doneBadge: string;
    markDoneLabel: string;
    markedDoneLabel: string;
    enterLabLabel: string;
    reviewLabLabel: string;
    stagePrefix: string;
    stageLiveLabel: string;
    stageRoadmapLabel: string;
    stageCloudLabel: string;
  };
  labShell: {
    backToAllLabs: string;
    block01Tag: string;
    block02Tag: string;
    block03Tag: string;
    labCountOf: string;
    pitfallsTitle: string;
    prevLabLabel: string;
    nextLabLabel: string;
    backToCurriculumLabel: string;
    keyTakeawaysTitle: string;
    trackPrefix: string;
    simpleWordsTag: string;
    glossaryTitle: string;
    glossaryExamplePrefix: string;
    technicalDetailTag: string;
    experimentsTitle: string;
    routeProgressLabel: string;
    completedCountLabel: string;
  };
  newsletter: {
    eyebrow: string;
    title: string;
    subtitle: string;
    benefits: readonly string[];
    cadenceNote: string;
    emailPlaceholder: string;
    emailAria: string;
    submitLabel: string;
    submittingLabel: string;
    confirmedTitle: string;
    confirmedDetail: string;
    invalidEmailLabel: string;
    providerErrorLabel: string;
    localPendingNote: string;
    changeEmailLabel: string;
  };
  stationIntro: {
    index: StationIndex;
    tag: string;
    title: string;
    subtitle: string;
    explanation: string;
    promptLabel: string;
    samplePrompt: string;
    steps: readonly {
      id: string;
      badge: string;
      title: string;
      myth: string;
      reality: string;
      visualOutput: string;
    }[];
    stackTitle: string;
    stackItems: readonly {
      step: string;
      label: string;
      detail: string;
    }[];
  };
  station01: {
    index: StationIndex;
    tag: string;
    title: string;
    subtitle: string;
    explanation: string;
    inputLabel: string;
    inputPlaceholder: string;
    stats: {
      tokens: string;
      characters: string;
      bytes: string;
      ratio: string;
    };
    tokenBreakdownTitle: string;
    emptyTokensHint: string;
    legendLabel: string;
    categories: {
      word: string;
      subword: string;
      number: string;
      punctuation: string;
    };
    semanticMapTitle: string;
    semanticMapSubtitle: string;
    queryNodeLabel: string;
    nearestNeighborsTitle: string;
    clusters: Record<SemanticClusterId, string>;
  };
  stationAttention: {
    index: StationIndex;
    tag: string;
    title: string;
    subtitle: string;
    explanation: string;
    scenarioLabel: string;
    causalToggleLabel: string;
    causalOnLabel: string;
    causalOffLabel: string;
    causalToggleAria: string;
    querySelectorLabel: string;
    matrixTitle: string;
    matrixSubtitle: string;
    vectorBreakdownTitle: string;
    qkFormulaLabel: string;
    entropyLabel: string;
    maskedLabel: string;
    roleLabels: Record<AttentionRole, string>;
  };
  station02: {
    index: StationIndex;
    tag: string;
    title: string;
    subtitle: string;
    explanation: string;
    scenarioLabel: string;
    promptPrefixLabel: string;
    temperatureLabel: string;
    temperatureAria: string;
    scaleLabels: {
      deterministic: string;
      balanced: string;
      creative: string;
      chaotic: string;
    };
    regimes: Record<ProbabilityRegime, string>;
    sampleButtonLabel: string;
    autoStreamLabel: string;
    stopStreamLabel: string;
    resetStreamLabel: string;
    metrics: {
      entropy: string;
      perplexity: string;
      topProb: string;
    };
    chartTitle: string;
    generatedStreamTitle: string;
    lastSampledLabel: string;
    emptyStreamHint: string;
  };
  station03: {
    index: StationIndex;
    tag: string;
    title: string;
    subtitle: string;
    explanation: string;
    kbToggleLabel: string;
    kbOnLabel: string;
    kbOffLabel: string;
    kbToggleAria: string;
    searchModeLabel: string;
    searchModes: Record<RetrievalMode, { label: string; hint: string }>;
    lexicalLabel: string;
    vectorLabel: string;
    queryLabel: string;
    pipelineTitle: string;
    pipelineSteps: {
      embed: string;
      vectorSearch: string;
      topMatch: string;
      inject: string;
    };
    offWarningBadge: string;
    offExplanation: string;
    onVerifiedBadge: string;
    onExplanation: string;
    similarityLabel: string;
    matchedTermsLabel: string;
    chunkInspectorTitle: string;
    promptInspectorTitle: string;
    kbCorpusTitle: string;
    noContextNotice: string;
  };
  station04: {
    index: StationIndex;
    tag: string;
    title: string;
    subtitle: string;
    explanation: string;
    taskSelectorLabel: string;
    userGoalLabel: string;
    controls: {
      stepForward: string;
      autoRun: string;
      pause: string;
      reset: string;
    };
    statusLabels: {
      pending: string;
      active: string;
      completed: string;
    };
    elapsedLabel: string;
    stepCounterLabel: string;
    jsonInspectorTitle: string;
    finalOutputTitle: string;
    finalOutputPending: string;
    nodeNames: Record<AgentStepId, string>;
  };
  station05: {
    index: StationIndex;
    tag: string;
    title: string;
    subtitle: string;
    explanation: string;
    presetSelectorLabel: string;
    inputLabel: string;
    inputPlaceholder: string;
    evaluateButtonLabel: string;
    splitViews: {
      userChatTitle: string;
      engineeringPanelTitle: string;
    };
    decisions: Record<GuardrailDecision, string>;
    metrics: {
      decision: string;
      latency: string;
      riskScore: string;
      schemaStatus: string;
      schemaValid: string;
      schemaInvalid: string;
    };
    checksTitle: string;
    jsonPayloadTitle: string;
  };
  footer: {
    tracksEyebrow: string;
    tracksTitle: string;
    tracksSubtitle: string;
    waitlistSubmitLabel: string;
    quickLinksTitle: string;
    quickLinks: readonly { label: string; href: string }[];
    authorEyebrow: string;
    authorLabel: string;
    authorName: string;
    authorUrl: string;
    authorRole: string;
    customAgentsCta: string;
    customAgentsHref: string;
    operationsLabel: string;
    operationsHref: string;
    colophon: string;
  };
}

export interface TokenPreset {
  id: string;
  label: LocalizedText;
  text: LocalizedText;
}

export type AttentionScenarioItem = Record<Locale, AttentionScenarioDefinition>;

export interface TemperatureScenario {
  id: string;
  label: LocalizedText;
  promptPrefix: LocalizedText;
  candidates: Record<Locale, readonly LogitCandidate[]>;
}

export interface LocalizedKnowledgeChunk {
  id: string;
  title: LocalizedText;
  source: string;
  category: LocalizedText;
  content: LocalizedText;
  keywords: Record<Locale, readonly string[]>;
}

export interface RagQueryScenario {
  id: string;
  label: LocalizedText;
  query: LocalizedText;
  hallucinatedAnswer: LocalizedText;
  groundedAnswer: LocalizedText;
}

export type AgentScenarioItem = Record<Locale, AgentTaskDefinition>;

export interface GuardrailPresetItem {
  id: string;
  scenarioType: GuardrailScenarioType;
  label: LocalizedText;
  prompt: LocalizedText;
}

export interface UpcomingTrackItem {
  id: string;
  code: string;
  title: LocalizedText;
  description: LocalizedText;
  modules: Record<Locale, readonly string[]>;
  targetRelease: LocalizedText;
}

export type LocalizedKnowledgeBase = readonly KnowledgeChunk[];
