"use client";

import { useMemo, useState, type ReactElement } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Crosshair, Lock, Unlock } from "lucide-react";
import { HardwareCard } from "@/components/ui/HardwareCard";
import { StationWrapper } from "@/components/ui/StationWrapper";
import { TactileButton } from "@/components/ui/TactileButton";
import { ToggleSwitch } from "@/components/ui/ToggleSwitch";
import {
  ATTENTION_SCENARIOS,
  getAttentionScenarios,
} from "@/content/scenarios";
import type { StationId } from "@/content/types";
import { useLanguage } from "@/context/LanguageContext";
import {
  computeSelfAttention,
  type AttentionRole,
  type AttentionScenarioDefinition,
  type AttentionTargetBreakdown,
} from "@/core/attention";
import { cn } from "@/lib/cn";

export interface StationAttentionProps {
  isExplored: boolean;
  markExplored: (id: StationId) => void;
  embedded?: boolean;
}

const ROLE_BADGE_MAP: Record<AttentionRole, string> = {
  noun: "bg-surface text-ink",
  verb: "bg-[#FCE7DC] dark:bg-[#4A2619] text-ink",
  pronoun: "bg-signal text-on-accent",
  modifier: "bg-[#DCF2EE] dark:bg-[#173D38] text-ink",
  connector: "bg-inset text-ink",
};

function getAttentionCellStyle(percentage: number, isMasked: boolean): string {
  if (isMasked) {
    return "bg-inset text-muted";
  }
  if (percentage >= 45) {
    return "bg-signal text-on-accent";
  }
  if (percentage >= 22) {
    return "bg-[#FFD7C2] dark:bg-[#6E2A10] text-ink";
  }
  if (percentage >= 8) {
    return "bg-[#FCE7DC] dark:bg-[#3A1D12] text-ink";
  }
  return "bg-surface text-ink";
}

function formatSignedVectorValue(value: number): string {
  return value >= 0 ? `+${value.toFixed(1)}` : value.toFixed(1);
}

/**
 * Station 02: Interactive scaled dot-product self-attention matrix (Q * K^T / sqrt(d_k)),
 * autoregressive causal masking toggle, and 4D Q/K vector breakdown.
 */
export function StationAttention({
  isExplored,
  markExplored,
  embedded = false,
}: StationAttentionProps): ReactElement {
  const { locale, dictionary } = useLanguage();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const scenarios = useMemo(() => getAttentionScenarios(locale), [locale]);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    ATTENTION_SCENARIOS[0].es.id
  );
  const [causalMask, setCausalMask] = useState<boolean>(false);
  const [selectedQueryIndex, setSelectedQueryIndex] = useState<number>(
    ATTENTION_SCENARIOS[0].es.defaultQueryIndex
  );
  const [inspectedKeyIndex, setInspectedKeyIndex] = useState<number | null>(
    null
  );

  const activeScenario =
    scenarios.find((scenario) => scenario.id === selectedScenarioId) ??
    scenarios[0];

  const safeQueryIndex = Math.min(
    selectedQueryIndex,
    Math.max(0, activeScenario.tokens.length - 1)
  );

  const attentionResult = useMemo(
    () => computeSelfAttention(activeScenario, safeQueryIndex, causalMask),
    [activeScenario, safeQueryIndex, causalMask]
  );

  const safeInspectedKeyIndex =
    inspectedKeyIndex !== null
      ? Math.min(
          inspectedKeyIndex,
          Math.max(0, activeScenario.tokens.length - 1)
        )
      : null;

  const inspectedTarget: AttentionTargetBreakdown | null =
    safeInspectedKeyIndex !== null
      ? (attentionResult.focusedRow.find(
          (item) => item.tokenIndex === safeInspectedKeyIndex
        ) ??
        attentionResult.focusedRow[0] ??
        null)
      : (attentionResult.focusedRow[0] ?? null);

  const handleScenarioSelect = (scenario: AttentionScenarioDefinition): void => {
    setSelectedScenarioId(scenario.id);
    setSelectedQueryIndex(scenario.defaultQueryIndex);
    setInspectedKeyIndex(null);
    markExplored("attention");
  };

  const handleToggleCausal = (nextChecked: boolean): void => {
    setCausalMask(nextChecked);
    markExplored("attention");
  };

  const handleSelectQuery = (queryIndex: number): void => {
    setSelectedQueryIndex(queryIndex);
    setInspectedKeyIndex(null);
    markExplored("attention");
  };

  const handleSelectPair = (queryIndex: number, keyIndex: number): void => {
    setSelectedQueryIndex(queryIndex);
    setInspectedKeyIndex(keyIndex);
    markExplored("attention");
  };

  const selectedQueryToken = attentionResult.selectedQueryToken;

  return (
    <StationWrapper
      id="attention"
      indexTag={dictionary.stationAttention.tag}
      title={dictionary.stationAttention.title}
      subtitle={dictionary.stationAttention.subtitle}
      explanation={dictionary.stationAttention.explanation}
      isExplored={isExplored}
      exploredLabel={dictionary.common.exploredLabel}
      pendingLabel={dictionary.common.pendingLabel}
      embedded={embedded}
      onVisible={markExplored}
    >
      <div className="space-y-6">
        <HardwareCard
          surface="paper"
          shadow="sm"
          headerLabel={dictionary.stationAttention.scenarioLabel}
          headerRight={
            <ToggleSwitch
              checked={causalMask}
              onChange={handleToggleCausal}
              label={dictionary.stationAttention.causalToggleLabel}
              onLabel={dictionary.stationAttention.causalOnLabel}
              offLabel={dictionary.stationAttention.causalOffLabel}
              ariaLabel={dictionary.stationAttention.causalToggleAria}
            />
          }
        >
          <div className="flex flex-wrap gap-2">
            {scenarios.map((scenario) => (
              <TactileButton
                key={scenario.id}
                size="sm"
                variant="secondary"
                active={scenario.id === activeScenario.id}
                onClick={() => handleScenarioSelect(scenario)}
              >
                {scenario.label}
              </TactileButton>
            ))}
          </div>

          <p className="mt-3 text-sm leading-relaxed text-muted">
            {activeScenario.description}
          </p>

          <div className="mt-4 border-t-[1.5px] border-frame/20 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                {dictionary.stationAttention.querySelectorLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-ink">
                {causalMask ? (
                  <Lock className="h-3.5 w-3.5 text-signal" strokeWidth={1.75} />
                ) : (
                  <Unlock className="h-3.5 w-3.5 text-teal" strokeWidth={1.75} />
                )}
                <span>
                  {causalMask
                    ? dictionary.stationAttention.causalOnLabel
                    : dictionary.stationAttention.causalOffLabel}
                </span>
              </span>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-2">
              {activeScenario.tokens.map((token, idx) => {
                const isSelected = idx === attentionResult.selectedQueryIndex;
                return (
                  <button
                    key={token.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectQuery(idx)}
                    className={cn(
                      "inline-flex min-h-[44px] cursor-pointer items-center gap-2 border-[1.5px] border-frame px-3 py-1.5 text-left transition-[transform,box-shadow,background-color] duration-100 motion-reduce:transition-none",
                      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
                      isSelected
                        ? "translate-x-[2px] translate-y-[2px] bg-signal text-on-accent shadow-none"
                        : "bg-surface text-ink shadow-tactile-sm hover:-translate-y-0.5 hover:bg-canvas"
                    )}
                  >
                    <span
                      className={cn(
                        "font-mono text-[10px] font-bold tabular-nums",
                        isSelected ? "text-on-accent/80" : "text-ink/75"
                      )}
                    >
                      Q{idx}
                    </span>
                    <span
                      className={cn(
                        "font-mono text-sm font-bold",
                        isSelected ? "text-on-accent" : "text-ink"
                      )}
                    >
                      {token.text}
                    </span>
                    <span
                      className={cn(
                        "border border-frame px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase",
                        isSelected
                          ? "bg-surface text-ink"
                          : ROLE_BADGE_MAP[token.role]
                      )}
                    >
                      {dictionary.stationAttention.roleLabels[token.role]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </HardwareCard>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <HardwareCard
              surface="paper"
              shadow="sm"
              headerLabel={dictionary.stationAttention.matrixTitle}
              headerRight={
                <span className="border border-frame bg-inset px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-ink">
                  {dictionary.stationAttention.qkFormulaLabel}
                </span>
              }
            >
              <p className="font-mono text-xs text-muted">
                {dictionary.stationAttention.matrixSubtitle}
              </p>

              <div className="mt-4 overflow-x-auto border-[1.5px] border-frame bg-canvas">
                <table className="w-full min-w-[520px] border-collapse text-left">
                  <thead>
                    <tr className="border-b-[1.5px] border-frame bg-inset">
                      <th
                        scope="col"
                        className="sticky left-0 z-10 border-r-[1.5px] border-frame bg-inset px-2.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-muted"
                      >
                        Q \ K
                      </th>
                      {activeScenario.tokens.map((keyToken, keyIdx) => {
                        const isInspectedCol =
                          inspectedTarget?.tokenIndex === keyIdx;
                        return (
                          <th
                            key={keyToken.id}
                            scope="col"
                            className={cn(
                              "min-w-[64px] border-r border-frame/25 px-2 py-2 text-center font-mono text-[11px] last:border-r-0",
                              isInspectedCol
                                ? "bg-[#FCE7DC] dark:bg-[#3A1D12] text-ink"
                                : "text-ink"
                            )}
                          >
                            <span className="block text-[9px] font-semibold uppercase text-muted tabular-nums">
                              K{keyIdx}
                            </span>
                            <span className="block truncate font-bold">
                              {keyToken.text}
                            </span>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {attentionResult.rows.map((row) => {
                      const isActiveRow =
                        row.queryIndex === attentionResult.selectedQueryIndex;
                      return (
                        <tr
                          key={row.queryToken.id}
                          className={cn(
                            "border-b border-frame/25 last:border-b-0",
                            isActiveRow ? "bg-surface" : ""
                          )}
                        >
                          <th
                            scope="row"
                            className={cn(
                              "sticky left-0 z-10 border-r-[1.5px] border-frame p-0 text-left",
                              isActiveRow ? "bg-signal text-on-accent" : "bg-surface text-ink"
                            )}
                          >
                            <button
                              type="button"
                              onClick={() => handleSelectQuery(row.queryIndex)}
                              className={cn(
                                "flex min-h-[44px] w-full cursor-pointer items-center gap-1.5 px-2.5 py-1.5 font-mono text-xs font-bold focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-ink",
                                isActiveRow ? "text-on-accent" : "text-ink"
                              )}
                            >
                              <span
                                className={cn(
                                  "text-[10px] tabular-nums",
                                  isActiveRow ? "text-on-accent/80" : "text-ink/75"
                                )}
                              >
                                Q{row.queryIndex}
                              </span>
                              <span className="truncate">
                                {row.queryToken.text}
                              </span>
                            </button>
                          </th>
                          {row.cells.map((cell) => {
                            const targetToken =
                              activeScenario.tokens[cell.keyIndex];
                            const isInspectedCell =
                              isActiveRow &&
                              inspectedTarget?.tokenIndex === cell.keyIndex;
                            return (
                              <td
                                key={`${row.queryToken.id}-${targetToken.id}`}
                                className="border-r border-frame/20 p-0 last:border-r-0"
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleSelectPair(row.queryIndex, cell.keyIndex)
                                  }
                                  aria-label={
                                    cell.isMasked
                                      ? `Q${row.queryIndex} ${row.queryToken.text} to K${cell.keyIndex} ${targetToken.text}: ${dictionary.stationAttention.maskedLabel}`
                                      : `Q${row.queryIndex} ${row.queryToken.text} to K${cell.keyIndex} ${targetToken.text}: ${cell.percentage.toFixed(1)}%`
                                  }
                                  className={cn(
                                    "flex min-h-[44px] w-full cursor-pointer items-center justify-center px-1.5 py-1 font-mono text-xs font-bold tabular-nums transition-colors duration-100 motion-reduce:transition-none",
                                    "focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-ink",
                                    getAttentionCellStyle(
                                      cell.percentage,
                                      cell.isMasked
                                    ),
                                    isActiveRow && !cell.isMasked
                                      ? "font-extrabold"
                                      : "",
                                    isInspectedCell
                                      ? "ring-2 ring-inset ring-ink"
                                      : ""
                                  )}
                                >
                                  {cell.isMasked
                                    ? "--"
                                    : `${Math.round(cell.percentage)}%`}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 border-[1.5px] border-frame bg-inset px-3.5 py-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="font-bold uppercase tracking-[0.06em] text-ink">
                    {selectedQueryToken
                      ? `Q${attentionResult.selectedQueryIndex} "${selectedQueryToken.text}"`
                      : ""}
                  </span>
                  <span className="text-muted tabular-nums">
                    {dictionary.stationAttention.entropyLabel}:{" "}
                    <strong className="text-ink">
                      {attentionResult.selectedEntropyBits.toFixed(3)} bits
                    </strong>
                  </span>
                </div>
                <p className="mt-1.5 break-words font-mono text-xs leading-relaxed text-ink">
                  {attentionResult.contextBlendSummary}
                </p>
              </div>
            </HardwareCard>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <HardwareCard
              surface="paper"
              shadow="sm"
              headerLabel={dictionary.stationAttention.vectorBreakdownTitle}
              headerRight={
                <span className="font-mono text-[11px] font-bold text-ink tabular-nums">
                  {attentionResult.selectedEntropyBits.toFixed(3)} bits
                </span>
              }
            >
              {inspectedTarget && selectedQueryToken ? (
                <div className="border-[1.5px] border-frame bg-canvas p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs font-bold text-ink">
                      <Crosshair
                        className="h-3.5 w-3.5 text-signal"
                        strokeWidth={1.75}
                      />
                      <span>
                        Q{attentionResult.selectedQueryIndex} &ldquo;
                        {selectedQueryToken.text}&rdquo;
                      </span>
                      <span className="text-muted">x</span>
                      <span>
                        K{inspectedTarget.tokenIndex} &ldquo;
                        {inspectedTarget.tokenText}&rdquo;
                      </span>
                    </div>

                    <span
                      className={cn(
                        "border border-frame px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums",
                        inspectedTarget.isMasked
                          ? "bg-inset text-ink"
                          : "bg-teal text-on-accent"
                      )}
                    >
                      {inspectedTarget.isMasked
                        ? dictionary.stationAttention.maskedLabel
                        : `${inspectedTarget.percentage.toFixed(1)}%`}
                    </span>
                  </div>

                  <div className="mt-2.5 border border-frame bg-terminal px-3 py-2 font-mono text-[11px] text-terminal-ink tabular-nums">
                    <div className="overflow-x-auto whitespace-nowrap">
                      Q_i · K_j / sqrt(4) = (
                      {inspectedTarget.dotProduct.toFixed(2)}) / 2.0 ={" "}
                      {inspectedTarget.rawScore !== null
                        ? inspectedTarget.rawScore.toFixed(2)
                        : "-Infinity"}{" "}
                      -&gt; {inspectedTarget.percentage.toFixed(1)}%
                    </div>
                  </div>

                  <div className="mt-3 overflow-x-auto border border-frame bg-surface">
                    <table className="w-full min-w-[290px] border-collapse font-mono text-[11px] tabular-nums">
                      <thead>
                        <tr className="border-b border-frame bg-inset text-muted">
                          <th
                            scope="col"
                            className="px-2.5 py-1.5 text-left font-semibold uppercase"
                          >
                            Dim
                          </th>
                          <th
                            scope="col"
                            className="px-2 py-1.5 text-right font-semibold"
                          >
                            Q
                          </th>
                          <th
                            scope="col"
                            className="px-2 py-1.5 text-right font-semibold"
                          >
                            K
                          </th>
                          <th
                            scope="col"
                            className="px-2.5 py-1.5 text-right font-semibold"
                          >
                            Q*K
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeScenario.dimensionLabels.map((dimLabel, dIdx) => {
                          const qVal = inspectedTarget.queryVec[dIdx] ?? 0;
                          const kVal = inspectedTarget.keyVec[dIdx] ?? 0;
                          const prod =
                            inspectedTarget.elementwiseProducts[dIdx] ?? 0;
                          return (
                            <tr
                              key={dimLabel}
                              className="border-b border-frame/20 last:border-b-0"
                            >
                              <td className="px-2.5 py-1.5 font-semibold text-ink">
                                {dimLabel}
                              </td>
                              <td className="px-2 py-1.5 text-right text-ink">
                                {formatSignedVectorValue(qVal)}
                              </td>
                              <td className="px-2 py-1.5 text-right text-ink">
                                {formatSignedVectorValue(kVal)}
                              </td>
                              <td
                                className={cn(
                                  "px-2.5 py-1.5 text-right font-bold",
                                  prod >= 1.5
                                    ? "text-signal"
                                    : prod > 0
                                      ? "text-teal"
                                      : "text-muted"
                                )}
                              >
                                {formatSignedVectorValue(prod)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}

              <div className="mt-4 space-y-2.5">
                {attentionResult.focusedRow.map((target) => {
                  const isInspected =
                    inspectedTarget?.tokenIndex === target.tokenIndex;
                  const barWidth = target.isMasked
                    ? 0
                    : target.percentage > 0
                      ? Math.max(target.percentage, 2)
                      : 0;

                  return (
                    <button
                      key={target.tokenId}
                      type="button"
                      onClick={() =>
                        handleSelectPair(
                          attentionResult.selectedQueryIndex,
                          target.tokenIndex
                        )
                      }
                      aria-pressed={isInspected}
                      className={cn(
                        "block w-full cursor-pointer border-[1.5px] border-frame p-2.5 text-left transition-colors motion-reduce:transition-none",
                        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
                        isInspected
                          ? "bg-surface ring-2 ring-signal shadow-tactile-sm"
                          : target.isMasked
                            ? "bg-inset/75 opacity-80 hover:opacity-100"
                            : "bg-canvas hover:bg-surface"
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[10px] font-bold tabular-nums text-muted">
                            K{target.tokenIndex}
                          </span>
                          <span className="font-mono text-xs font-bold text-ink">
                            {target.tokenText}
                          </span>
                          <span
                            className={cn(
                              "border border-frame px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase",
                              ROLE_BADGE_MAP[target.role]
                            )}
                          >
                            {dictionary.stationAttention.roleLabels[target.role]}
                          </span>
                        </div>

                        <span className="font-mono text-xs font-bold text-ink tabular-nums">
                          {target.isMasked
                            ? "--"
                            : `${target.percentage.toFixed(1)}%`}
                        </span>
                      </div>

                      <div className="mt-1.5 h-2 w-full overflow-hidden border border-frame bg-inset">
                        <motion.div
                          initial={false}
                          animate={{ width: `${barWidth}%` }}
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 280, damping: 28 }
                          }
                          className={cn(
                            "h-full",
                            target.isMasked
                              ? "bg-muted"
                              : isInspected
                                ? "bg-signal"
                                : "bg-teal"
                          )}
                        />
                      </div>

                      <div className="mt-1.5 flex items-center justify-between gap-2 font-mono text-[10px] text-muted tabular-nums">
                        <span className="truncate">{target.valueSummary}</span>
                        <span className="shrink-0">
                          dot={target.dotProduct.toFixed(2)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </HardwareCard>
          </div>
        </div>
      </div>
    </StationWrapper>
  );
}
