export type AttentionRole =
  | "noun"
  | "verb"
  | "pronoun"
  | "modifier"
  | "connector";

export type AttentionVector4 = readonly [number, number, number, number];

export interface AttentionTokenSpec {
  id: string;
  text: string;
  role: AttentionRole;
  queryVec: AttentionVector4;
  keyVec: AttentionVector4;
  valueSummary: string;
}

export interface AttentionScenarioDefinition {
  id: string;
  label: string;
  sentence: string;
  description: string;
  defaultQueryIndex: number;
  dimensionLabels: readonly [string, string, string, string];
  tokens: readonly AttentionTokenSpec[];
}

export interface AttentionCell {
  queryIndex: number;
  keyIndex: number;
  dotProduct: number;
  rawScore: number | null;
  weight: number;
  percentage: number;
  isMasked: boolean;
}

export interface AttentionTargetBreakdown {
  tokenIndex: number;
  tokenId: string;
  tokenText: string;
  role: AttentionRole;
  valueSummary: string;
  dotProduct: number;
  rawScore: number | null;
  weight: number;
  percentage: number;
  isMasked: boolean;
  queryVec: AttentionVector4;
  keyVec: AttentionVector4;
  elementwiseProducts: AttentionVector4;
}

export interface AttentionRowResult {
  queryIndex: number;
  queryToken: AttentionTokenSpec;
  cells: readonly AttentionCell[];
  entropyBits: number;
  rowWeightSum: number;
}

export interface AttentionMatrixResult {
  scenarioId: string;
  causalMask: boolean;
  dModel: number;
  scaleFactor: number;
  selectedQueryIndex: number;
  selectedQueryToken: AttentionTokenSpec | null;
  tokens: readonly AttentionTokenSpec[];
  rows: readonly AttentionRowResult[];
  focusedRow: readonly AttentionTargetBreakdown[];
  selectedEntropyBits: number;
  contextBlendSummary: string;
}

const KEY_DIMENSION = 4;
const ATTENTION_SCALE_FACTOR = Math.sqrt(KEY_DIMENSION);

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function clampQueryIndex(index: number, tokenCount: number): number {
  if (tokenCount <= 0) {
    return 0;
  }
  if (!Number.isFinite(index)) {
    return 0;
  }
  return Math.max(0, Math.min(tokenCount - 1, Math.floor(index)));
}

function computeDotProduct(a: AttentionVector4, b: AttentionVector4): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
}

function computeElementwiseProducts(
  a: AttentionVector4,
  b: AttentionVector4
): AttentionVector4 {
  return [
    roundTo(a[0] * b[0], 3),
    roundTo(a[1] * b[1], 3),
    roundTo(a[2] * b[2], 3),
    roundTo(a[3] * b[3], 3),
  ];
}

function computeRowEntropyBits(weights: readonly number[]): number {
  let entropy = 0;
  for (const weight of weights) {
    if (weight > 1e-12) {
      entropy -= weight * Math.log2(weight);
    }
  }
  return roundTo(Math.max(0, entropy), 3);
}

function computeAttentionRow(
  tokens: readonly AttentionTokenSpec[],
  queryIndex: number,
  causalMask: boolean
): AttentionRowResult {
  const queryToken = tokens[queryIndex];
  const rawDots: number[] = [];
  const scaledScores: number[] = [];
  const maskedFlags: boolean[] = [];
  let maxUnmaskedScore = -Infinity;

  for (let keyIndex = 0; keyIndex < tokens.length; keyIndex += 1) {
    const keyToken = tokens[keyIndex];
    const dot = computeDotProduct(queryToken.queryVec, keyToken.keyVec);
    const scaled = dot / ATTENTION_SCALE_FACTOR;
    const isMasked = causalMask && keyIndex > queryIndex;

    rawDots.push(dot);
    scaledScores.push(scaled);
    maskedFlags.push(isMasked);

    if (!isMasked && scaled > maxUnmaskedScore) {
      maxUnmaskedScore = scaled;
    }
  }

  const exponentials: number[] = [];
  let expSum = 0;

  for (let keyIndex = 0; keyIndex < tokens.length; keyIndex += 1) {
    if (maskedFlags[keyIndex]) {
      exponentials.push(0);
      continue;
    }
    const expValue = Math.exp(scaledScores[keyIndex] - maxUnmaskedScore);
    exponentials.push(expValue);
    expSum += expValue;
  }

  const safeExpSum = expSum > 0 ? expSum : 1;
  const exactWeights: number[] = [];
  const cells: AttentionCell[] = [];
  let weightSum = 0;

  for (let keyIndex = 0; keyIndex < tokens.length; keyIndex += 1) {
    const isMasked = maskedFlags[keyIndex];
    const exactWeight = isMasked ? 0 : exponentials[keyIndex] / safeExpSum;
    const weight = isMasked ? 0 : roundTo(exactWeight, 6);
    const percentage = isMasked ? 0 : roundTo(exactWeight * 100, 1);

    exactWeights.push(exactWeight);
    weightSum += weight;

    cells.push({
      queryIndex,
      keyIndex,
      dotProduct: roundTo(rawDots[keyIndex], 4),
      rawScore: isMasked ? null : roundTo(scaledScores[keyIndex], 4),
      weight,
      percentage,
      isMasked,
    });
  }

  return {
    queryIndex,
    queryToken,
    cells,
    entropyBits: computeRowEntropyBits(exactWeights),
    rowWeightSum: roundTo(weightSum, 3),
  };
}

function buildContextBlendSummary(
  selectedToken: AttentionTokenSpec,
  rankedTargets: readonly AttentionTargetBreakdown[]
): string {
  const activeTargets = rankedTargets.filter(
    (target) => !target.isMasked && target.weight > 0
  );
  const topTargets = activeTargets.slice(0, 3);

  if (topTargets.length === 0) {
    return selectedToken.text;
  }

  const terms = topTargets.map(
    (target) =>
      `${target.percentage.toFixed(1)}% ${target.tokenText} (${target.valueSummary})`
  );
  return `${selectedToken.text} <- ${terms.join(" + ")}`;
}

/**
 * Computes scaled dot-product self-attention `(Q * K^T) / sqrt(d_k)` with
 * optional causal masking and numerically stable row-wise Softmax normalization.
 */
export function computeSelfAttention(
  scenario: AttentionScenarioDefinition,
  selectedQueryIndex: number,
  causalMask: boolean
): AttentionMatrixResult {
  const { tokens } = scenario;

  if (tokens.length === 0) {
    return {
      scenarioId: scenario.id,
      causalMask,
      dModel: KEY_DIMENSION,
      scaleFactor: ATTENTION_SCALE_FACTOR,
      selectedQueryIndex: 0,
      selectedQueryToken: null,
      tokens: [],
      rows: [],
      focusedRow: [],
      selectedEntropyBits: 0,
      contextBlendSummary: "",
    };
  }

  const safeQueryIndex = clampQueryIndex(selectedQueryIndex, tokens.length);
  const rows: AttentionRowResult[] = tokens.map((_, rowIndex) =>
    computeAttentionRow(tokens, rowIndex, causalMask)
  );

  const selectedRow = rows[safeQueryIndex];
  const selectedToken = tokens[safeQueryIndex];

  const unsortedBreakdown: AttentionTargetBreakdown[] = selectedRow.cells.map(
    (cell) => {
      const targetToken = tokens[cell.keyIndex];
      return {
        tokenIndex: cell.keyIndex,
        tokenId: targetToken.id,
        tokenText: targetToken.text,
        role: targetToken.role,
        valueSummary: targetToken.valueSummary,
        dotProduct: cell.dotProduct,
        rawScore: cell.rawScore,
        weight: cell.weight,
        percentage: cell.percentage,
        isMasked: cell.isMasked,
        queryVec: selectedToken.queryVec,
        keyVec: targetToken.keyVec,
        elementwiseProducts: computeElementwiseProducts(
          selectedToken.queryVec,
          targetToken.keyVec
        ),
      };
    }
  );

  const focusedRow = [...unsortedBreakdown].sort((a, b) => {
    if (a.isMasked !== b.isMasked) {
      return a.isMasked ? 1 : -1;
    }
    if (!a.isMasked && b.weight !== a.weight) {
      return b.weight - a.weight;
    }
    if (!a.isMasked && (b.rawScore ?? -Infinity) !== (a.rawScore ?? -Infinity)) {
      return (b.rawScore ?? -Infinity) - (a.rawScore ?? -Infinity);
    }
    return a.tokenIndex - b.tokenIndex;
  });

  return {
    scenarioId: scenario.id,
    causalMask,
    dModel: KEY_DIMENSION,
    scaleFactor: ATTENTION_SCALE_FACTOR,
    selectedQueryIndex: safeQueryIndex,
    selectedQueryToken: selectedToken,
    tokens,
    rows,
    focusedRow,
    selectedEntropyBits: selectedRow.entropyBits,
    contextBlendSummary: buildContextBlendSummary(selectedToken, focusedRow),
  };
}
