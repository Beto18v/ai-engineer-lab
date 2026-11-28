"use client";

import { useId, useMemo, useState, type ReactElement } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Crosshair, RotateCcw, Sparkles } from "lucide-react";
import { HardwareCard } from "@/components/ui/HardwareCard";
import { StationWrapper } from "@/components/ui/StationWrapper";
import { TactileButton } from "@/components/ui/TactileButton";
import { TOKEN_PRESETS } from "@/content/scenarios";
import type { StationId } from "@/content/types";
import { useLanguage } from "@/context/LanguageContext";
import {
  getSemanticSpace,
  tokenizeText,
  type SemanticClusterId,
  type TokenCategory,
  type TokenColorSlot,
  type TokenUnit,
} from "@/core/tokenizer";
import { cn } from "@/lib/cn";

export interface StationTokensProps {
  isExplored: boolean;
  markExplored: (id: StationId) => void;
  embedded?: boolean;
}

const TOKEN_SLOT_STYLES: Record<TokenColorSlot, string> = {
  0: "bg-[#FCE7DC] dark:bg-[#4A2619]",
  1: "bg-[#DCF2EE] dark:bg-[#173D38]",
  2: "bg-[#FEF3D1] dark:bg-[#423415]",
  3: "bg-[#E2E8F5] dark:bg-[#222B3F]",
  4: "bg-[#EAE6F3] dark:bg-[#2E2640]",
  5: "bg-[#E5EDD8] dark:bg-[#28351C]",
};

const CLUSTER_DOT_FILL: Record<SemanticClusterId, string> = {
  ai_core: "#FF4D00",
  language_context: "#0D9488",
  tools_infra: "#D97706",
  business_policy: "var(--ink)",
};

const CATEGORY_BADGE_MAP: Record<TokenCategory, string> = {
  word: "bg-surface text-ink",
  subword: "bg-signal text-on-accent",
  number: "bg-teal text-on-accent",
  punctuation: "bg-inset text-ink",
};

function toSvgX(coordX: number): number {
  return 28 + (coordX / 100) * 364;
}

function toSvgY(coordY: number): number {
  return 22 + (coordY / 100) * 236;
}

/**
 * Station 01: Interactive subword tokenizer and 2D semantic vector projection.
 */
export function StationTokens({
  isExplored,
  markExplored,
  embedded = false,
}: StationTokensProps): ReactElement {
  const { locale, dictionary } = useLanguage();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const textareaId = useId();

  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    TOKEN_PRESETS[0].id
  );
  const [customText, setCustomText] = useState<string | null>(null);
  const [activeTokenIndex, setActiveTokenIndex] = useState<number | null>(null);
  const [selectedAnchorId, setSelectedAnchorId] = useState<string | null>(null);

  const activePreset =
    TOKEN_PRESETS.find((preset) => preset.id === selectedPresetId) ??
    TOKEN_PRESETS[0];

  const inputValue = customText !== null ? customText : activePreset.text[locale];

  const tokenResult = useMemo(() => tokenizeText(inputValue), [inputValue]);
  const semanticSpace = useMemo(
    () => getSemanticSpace(tokenResult.tokens, locale),
    [tokenResult.tokens, locale]
  );

  const neighborIds = useMemo(
    () => new Set(semanticSpace.nearestNeighbors.map((n) => n.point.id)),
    [semanticSpace.nearestNeighbors]
  );

  const inspectedToken: TokenUnit | null =
    activeTokenIndex !== null && tokenResult.tokens[activeTokenIndex]
      ? tokenResult.tokens[activeTokenIndex]
      : null;

  const selectedAnchor =
    semanticSpace.anchors.find((anchor) => anchor.id === selectedAnchorId) ??
    null;

  const selectedAnchorDistance = selectedAnchor
    ? Math.hypot(
        selectedAnchor.x - semanticSpace.queryPoint.x,
        selectedAnchor.y - semanticSpace.queryPoint.y
      )
    : null;

  const handlePresetClick = (presetId: string): void => {
    setSelectedPresetId(presetId);
    setCustomText(null);
    setActiveTokenIndex(null);
    markExplored("tokens");
  };

  const handleTextChange = (nextValue: string): void => {
    setCustomText(nextValue);
    setActiveTokenIndex(null);
    markExplored("tokens");
  };

  const handleReset = (): void => {
    setCustomText(null);
    setActiveTokenIndex(null);
    setSelectedAnchorId(null);
  };

  const querySvgX = toSvgX(semanticSpace.queryPoint.x);
  const querySvgY = toSvgY(semanticSpace.queryPoint.y);

  const statsItems = [
    {
      label: dictionary.station01.stats.tokens,
      value: String(tokenResult.tokenCount),
    },
    {
      label: dictionary.station01.stats.characters,
      value: String(tokenResult.characterCount),
    },
    {
      label: dictionary.station01.stats.bytes,
      value: String(tokenResult.byteCount),
    },
    {
      label: dictionary.station01.stats.ratio,
      value: tokenResult.avgCharsPerToken.toFixed(2),
    },
  ];

  return (
    <StationWrapper
      id="tokens"
      indexTag={dictionary.station01.tag}
      title={dictionary.station01.title}
      subtitle={dictionary.station01.subtitle}
      explanation={dictionary.station01.explanation}
      isExplored={isExplored}
      exploredLabel={dictionary.common.exploredLabel}
      pendingLabel={dictionary.common.pendingLabel}
      embedded={embedded}
      onVisible={markExplored}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-5 lg:col-span-6">
          <HardwareCard
            surface="paper"
            shadow="sm"
            headerLabel={dictionary.station01.inputLabel}
            headerRight={
              customText !== null ? (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-ink hover:text-signal focus-visible:outline-2 focus-visible:outline-signal"
                >
                  <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
                  <span>{dictionary.common.resetLabel}</span>
                </button>
              ) : null
            }
          >
            <div>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                {dictionary.common.presetsLabel}
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {TOKEN_PRESETS.map((preset) => {
                  const isActive =
                    customText === null && preset.id === activePreset.id;
                  return (
                    <TactileButton
                      key={preset.id}
                      size="sm"
                      variant="secondary"
                      active={isActive}
                      onClick={() => handlePresetClick(preset.id)}
                    >
                      {preset.label[locale]}
                    </TactileButton>
                  );
                })}
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor={textareaId} className="sr-only">
                {dictionary.station01.inputLabel}
              </label>
              <textarea
                id={textareaId}
                rows={3}
                value={inputValue}
                onChange={(event) => handleTextChange(event.target.value)}
                placeholder={dictionary.station01.inputPlaceholder}
                className="w-full resize-y border-[1.5px] border-frame bg-canvas px-3.5 py-2.5 font-mono text-sm leading-relaxed text-ink placeholder:text-muted/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
              />
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {statsItems.map((item) => (
                <div
                  key={item.label}
                  className="border-[1.5px] border-frame bg-inset px-3 py-2"
                >
                  <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
                    {item.label}
                  </dt>
                  <dd className="mt-1 font-mono text-base font-bold text-ink tabular-nums">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </HardwareCard>

          <HardwareCard
            surface="paper"
            shadow="sm"
            headerLabel={dictionary.station01.tokenBreakdownTitle}
            headerRight={
              <span className="font-mono text-[11px] font-semibold text-ink tabular-nums">
                {tokenResult.tokenCount} {dictionary.station01.stats.tokens}
              </span>
            }
          >
            <div className="min-h-[108px]">
              {tokenResult.tokens.length === 0 ? (
                <p className="border-[1.5px] border-dashed border-frame/40 bg-canvas px-3 py-6 text-center font-mono text-xs text-muted">
                  {dictionary.station01.emptyTokensHint}
                </p>
              ) : (
                <motion.div
                  layout={!prefersReducedMotion}
                  className="flex flex-wrap gap-2"
                >
                  {tokenResult.tokens.map((token, index) => {
                    const isInspected = activeTokenIndex === index;
                    return (
                      <motion.button
                        key={`${index}-${token.id}-${token.displayText}`}
                        layout={!prefersReducedMotion}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 420, damping: 30 }
                        }
                        type="button"
                        onMouseEnter={() => setActiveTokenIndex(index)}
                        onFocus={() => setActiveTokenIndex(index)}
                        onClick={() =>
                          setActiveTokenIndex((prev) =>
                            prev === index ? null : index
                          )
                        }
                        className={cn(
                          "group inline-flex cursor-pointer items-center gap-1.5 border-[1.5px] border-frame px-2 py-1 text-left text-ink transition-[transform,box-shadow] duration-100 motion-reduce:transition-none",
                          TOKEN_SLOT_STYLES[token.colorSlot],
                          isInspected
                            ? "ring-2 ring-signal shadow-none translate-x-[1px] translate-y-[1px]"
                            : "shadow-tactile-sm hover:-translate-y-0.5"
                        )}
                      >
                        <span className="font-mono text-xs font-bold">
                          {token.displayText}
                        </span>
                        <span className="border-l border-frame/40 pl-1.5 font-mono text-[10px] font-medium text-ink/80 tabular-nums">
                          #{token.id}
                        </span>
                        <AnimatePresence initial={false}>
                          {isInspected ? (
                            <motion.span
                              initial={
                                prefersReducedMotion
                                  ? false
                                  : { opacity: 0, scale: 0.9 }
                              }
                              animate={{ opacity: 1, scale: 1 }}
                              exit={
                                prefersReducedMotion
                                  ? undefined
                                  : { opacity: 0, scale: 0.9 }
                              }
                              transition={{ duration: 0.12 }}
                              className={cn(
                                "border border-frame px-1 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.06em]",
                                CATEGORY_BADGE_MAP[token.category]
                              )}
                            >
                              {dictionary.station01.categories[token.category]}
                            </motion.span>
                          ) : null}
                        </AnimatePresence>
                      </motion.button>
                    );
                  })}
                </motion.div>
              )}
            </div>

            <div className="mt-4 border-t-[1.5px] border-frame/20 pt-3">
              {inspectedToken ? (
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-[1.5px] border-frame bg-inset px-3 py-2 font-mono text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-ink">
                      {inspectedToken.displayText}
                    </span>
                    <span className="border border-frame bg-surface px-1.5 py-0.5 text-[10px] font-semibold uppercase text-ink">
                      {dictionary.station01.categories[inspectedToken.category]}
                    </span>
                  </div>
                  <span className="text-[11px] text-muted tabular-nums">
                    ID #{inspectedToken.id} | {inspectedToken.byteLength}B | (
                    {inspectedToken.x.toFixed(1)}, {inspectedToken.y.toFixed(1)}
                    )
                  </span>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
                  {dictionary.station01.legendLabel}:
                </span>
                {(
                  ["word", "subword", "number", "punctuation"] as TokenCategory[]
                ).map((category) => (
                  <span
                    key={category}
                    className={cn(
                      "border border-frame px-2 py-0.5 font-mono text-[10px] font-semibold",
                      CATEGORY_BADGE_MAP[category]
                    )}
                  >
                    {dictionary.station01.categories[category]}
                  </span>
                ))}
              </div>
            </div>
          </HardwareCard>
        </div>

        <div className="min-w-0 lg:col-span-6">
          <HardwareCard
            surface="paper"
            shadow="sm"
            headerLabel={dictionary.station01.semanticMapTitle}
            headerRight={
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-ink tabular-nums">
                <Crosshair
                  className="h-3.5 w-3.5 text-signal"
                  strokeWidth={1.75}
                />
                ({semanticSpace.queryPoint.x.toFixed(1)},{" "}
                {semanticSpace.queryPoint.y.toFixed(1)})
              </span>
            }
          >
            <p className="text-xs leading-relaxed text-muted">
              {dictionary.station01.semanticMapSubtitle}
            </p>

            <div className="mt-3 overflow-hidden border-[1.5px] border-frame bg-canvas">
              <svg
                viewBox="0 0 420 280"
                role="img"
                aria-label={dictionary.station01.semanticMapTitle}
                className="block h-auto w-full select-none"
              >
                <defs>
                  <pattern
                    id="semantic-grid-pattern"
                    width="20"
                    height="20"
                    patternUnits="userSpaceOnUse"
                  >
                    <circle cx="1" cy="1" r="1" fill="var(--grid-dot)" />
                  </pattern>
                </defs>

                <rect
                  x="0"
                  y="0"
                  width="420"
                  height="280"
                  fill="url(#semantic-grid-pattern)"
                />

                <line
                  x1="210"
                  y1="12"
                  x2="210"
                  y2="268"
                  stroke="var(--ink)"
                  strokeWidth="1"
                  strokeOpacity="0.2"
                  strokeDasharray="3 3"
                />
                <line
                  x1="12"
                  y1="140"
                  x2="408"
                  y2="140"
                  stroke="var(--ink)"
                  strokeWidth="1"
                  strokeOpacity="0.2"
                  strokeDasharray="3 3"
                />

                <text
                  x="14"
                  y="18"
                  fill="var(--muted)"
                  fontSize="8.5"
                  fontFamily="var(--font-jetbrains-mono), monospace"
                  fontWeight="700"
                >
                  {dictionary.station01.clusters.ai_core.toUpperCase()}
                </text>
                <text
                  x="406"
                  y="18"
                  textAnchor="end"
                  fill="var(--muted)"
                  fontSize="8.5"
                  fontFamily="var(--font-jetbrains-mono), monospace"
                  fontWeight="700"
                >
                  {dictionary.station01.clusters.language_context.toUpperCase()}
                </text>
                <text
                  x="14"
                  y="270"
                  fill="var(--muted)"
                  fontSize="8.5"
                  fontFamily="var(--font-jetbrains-mono), monospace"
                  fontWeight="700"
                >
                  {dictionary.station01.clusters.tools_infra.toUpperCase()}
                </text>
                <text
                  x="406"
                  y="270"
                  textAnchor="end"
                  fill="var(--muted)"
                  fontSize="8.5"
                  fontFamily="var(--font-jetbrains-mono), monospace"
                  fontWeight="700"
                >
                  {dictionary.station01.clusters.business_policy.toUpperCase()}
                </text>

                {semanticSpace.nearestNeighbors.map((neighbor) => {
                  const nx = toSvgX(neighbor.point.x);
                  const ny = toSvgY(neighbor.point.y);
                  return (
                    <line
                      key={neighbor.point.id}
                      x1={querySvgX}
                      y1={querySvgY}
                      x2={nx}
                      y2={ny}
                      stroke="var(--signal)"
                      strokeWidth="1.5"
                      strokeDasharray="4 3"
                      strokeOpacity="0.85"
                    />
                  );
                })}

                {semanticSpace.anchors.map((anchor) => {
                  const cx = toSvgX(anchor.x);
                  const cy = toSvgY(anchor.y);
                  const isNeighbor = neighborIds.has(anchor.id);
                  const isSelected = selectedAnchorId === anchor.id;

                  return (
                    <g
                      key={anchor.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`${anchor.label} (${dictionary.station01.clusters[anchor.cluster]})`}
                      onClick={() =>
                        setSelectedAnchorId((prev) =>
                          prev === anchor.id ? null : anchor.id
                        )
                      }
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setSelectedAnchorId((prev) =>
                            prev === anchor.id ? null : anchor.id
                          );
                        }
                      }}
                      className="cursor-pointer focus:outline-none"
                    >
                      <circle cx={cx} cy={cy} r={12} fill="transparent" />
                      {isSelected || isNeighbor ? (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={8}
                          fill="none"
                          stroke={isSelected ? "var(--ink)" : "var(--signal)"}
                          strokeWidth="1.5"
                        />
                      ) : null}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isNeighbor || isSelected ? 4.8 : 3.8}
                        fill={CLUSTER_DOT_FILL[anchor.cluster]}
                        stroke="var(--frame)"
                        strokeWidth="1.2"
                      />
                      <text
                        x={cx}
                        y={cy + 13}
                        textAnchor="middle"
                        fill="var(--ink)"
                        fontSize="8.5"
                        fontWeight={isNeighbor || isSelected ? "700" : "500"}
                        fontFamily="var(--font-jetbrains-mono), monospace"
                      >
                        {anchor.label}
                      </text>
                    </g>
                  );
                })}

                <motion.g
                  initial={false}
                  animate={{ x: querySvgX, y: querySvgY }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 280, damping: 24 }
                  }
                >
                  <line
                    x1="-10"
                    y1="0"
                    x2="10"
                    y2="0"
                    stroke="var(--signal)"
                    strokeWidth="2"
                  />
                  <line
                    x1="0"
                    y1="-10"
                    x2="0"
                    y2="10"
                    stroke="var(--signal)"
                    strokeWidth="2"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r="5.5"
                    fill="var(--signal)"
                    stroke="var(--ink)"
                    strokeWidth="1.5"
                  />
                  <rect
                    x="-44"
                    y="-24"
                    width="88"
                    height="14"
                    fill="var(--terminal)"
                    stroke="var(--frame)"
                    strokeWidth="1"
                  />
                  <text
                    x="0"
                    y="-14.5"
                    textAnchor="middle"
                    fill="var(--terminal-ink)"
                    fontSize="7.5"
                    fontWeight="700"
                    fontFamily="var(--font-jetbrains-mono), monospace"
                  >
                    QUERY VECTOR
                  </text>
                </motion.g>
              </svg>
            </div>

            <div className="mt-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-mono text-xs font-bold uppercase tracking-[0.08em] text-ink">
                  {dictionary.station01.nearestNeighborsTitle}
                </h3>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted">
                  <Sparkles className="h-3 w-3 text-signal" strokeWidth={1.75} />
                  {dictionary.station01.clusters[semanticSpace.queryPoint.cluster]}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {semanticSpace.nearestNeighbors.map((neighbor, idx) => (
                  <button
                    key={neighbor.point.id}
                    type="button"
                    onClick={() => setSelectedAnchorId(neighbor.point.id)}
                    className={cn(
                      "cursor-pointer border-[1.5px] border-frame bg-inset p-2.5 text-left transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-signal",
                      selectedAnchorId === neighbor.point.id &&
                        "border-signal bg-surface"
                    )}
                  >
                    <div className="flex items-center justify-between gap-1 font-mono text-[10px] font-semibold uppercase text-muted">
                      <span>#{idx + 1}</span>
                      <span className="tabular-nums text-ink">
                        {(neighbor.similarity * 100).toFixed(1)}%
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs font-bold text-ink">
                      {neighbor.point.label}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-[10px] text-muted">
                      {dictionary.station01.clusters[neighbor.point.cluster]}
                    </p>
                  </button>
                ))}
              </div>

              {selectedAnchor && selectedAnchorDistance !== null ? (
                <div className="flex flex-wrap items-center justify-between gap-2 border-[1.5px] border-frame bg-terminal px-3 py-2 font-mono text-xs text-terminal-ink">
                  <span>
                    {selectedAnchor.label}
                    {" // "}
                    {dictionary.station01.clusters[selectedAnchor.cluster]}
                  </span>
                  <span className="tabular-nums text-signal">
                    ({selectedAnchor.x.toFixed(1)}, {selectedAnchor.y.toFixed(1)})
                    | d={selectedAnchorDistance.toFixed(2)}
                  </span>
                </div>
              ) : null}
            </div>
          </HardwareCard>
        </div>
      </div>
    </StationWrapper>
  );
}
