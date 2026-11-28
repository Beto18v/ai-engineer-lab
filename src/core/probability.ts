export interface LogitCandidate {
  token: string;
  logit: number;
}

export interface TokenProbability {
  token: string;
  logit: number;
  probability: number;
  percentage: number;
}

export type ProbabilityRegime =
  | "deterministic"
  | "balanced"
  | "creative"
  | "chaotic";

export interface TokenProbabilityResult {
  temperature: number;
  regime: ProbabilityRegime;
  probabilities: TokenProbability[];
  entropyBits: number;
  perplexity: number;
}

export interface SampledTokenResult {
  token: string;
  probability: number;
  percentage: number;
  cumulativeThreshold: number;
  roll: number;
}

function clampTemperature(temperature: number): number {
  if (!Number.isFinite(temperature)) {
    return 0;
  }
  return Number(Math.min(1.5, Math.max(0, temperature)).toFixed(2));
}

function classifyRegime(temperature: number): ProbabilityRegime {
  if (temperature <= 0.25) {
    return "deterministic";
  }
  if (temperature <= 0.75) {
    return "balanced";
  }
  if (temperature <= 1.15) {
    return "creative";
  }
  return "chaotic";
}

function sortProbabilitiesDesc(
  items: readonly TokenProbability[]
): TokenProbability[] {
  return [...items].sort((a, b) => {
    if (b.probability !== a.probability) {
      return b.probability - a.probability;
    }
    if (b.logit !== a.logit) {
      return b.logit - a.logit;
    }
    return a.token.localeCompare(b.token);
  });
}

function computeEntropyBits(items: readonly TokenProbability[]): number {
  let entropy = 0;
  for (const item of items) {
    if (item.probability > 1e-12) {
      entropy -= item.probability * Math.log2(item.probability);
    }
  }
  return Number(Math.max(0, entropy).toFixed(3));
}

export function computeSoftmaxProbabilities(
  candidates: readonly LogitCandidate[],
  temperature: number
): TokenProbabilityResult {
  const clampedTemp = clampTemperature(temperature);
  const regime = classifyRegime(clampedTemp);

  if (candidates.length === 0) {
    return {
      temperature: clampedTemp,
      regime,
      probabilities: [],
      entropyBits: 0,
      perplexity: 1,
    };
  }

  let maxLogit = -Infinity;
  let maxIndex = 0;
  for (let i = 0; i < candidates.length; i += 1) {
    if (candidates[i].logit > maxLogit) {
      maxLogit = candidates[i].logit;
      maxIndex = i;
    }
  }

  if (clampedTemp <= 0.02) {
    const greedy = candidates.map((candidate, index): TokenProbability => {
      const probability = index === maxIndex ? 1 : 0;
      return {
        token: candidate.token,
        logit: candidate.logit,
        probability,
        percentage: probability === 1 ? 100 : 0,
      };
    });

    return {
      temperature: clampedTemp,
      regime,
      probabilities: sortProbabilitiesDesc(greedy),
      entropyBits: 0,
      perplexity: 1,
    };
  }

  const expWeights = candidates.map((candidate) =>
    Math.exp((candidate.logit - maxLogit) / clampedTemp)
  );
  const sumExp = expWeights.reduce((acc, weight) => acc + weight, 0);

  const safeDenominator = sumExp > 0 ? sumExp : 1;
  const distribution: TokenProbability[] = candidates.map((candidate, index) => {
    const probability = expWeights[index] / safeDenominator;
    return {
      token: candidate.token,
      logit: candidate.logit,
      probability: Number(probability.toFixed(6)),
      percentage: Number((probability * 100).toFixed(2)),
    };
  });

  const sorted = sortProbabilitiesDesc(distribution);
  const entropyBits = computeEntropyBits(sorted);
  const perplexity = Number(Math.pow(2, entropyBits).toFixed(2));

  return {
    temperature: clampedTemp,
    regime,
    probabilities: sorted,
    entropyBits,
    perplexity,
  };
}

function normalizeSeed(randomSeed?: number): number {
  const raw = randomSeed !== undefined ? randomSeed : Math.random();
  if (!Number.isFinite(raw)) {
    return 0;
  }
  return Math.min(0.999999999, Math.max(0, raw));
}

export function sampleNextToken(
  probabilities: readonly TokenProbability[],
  randomSeed?: number
): SampledTokenResult {
  const roll = normalizeSeed(randomSeed);

  if (probabilities.length === 0) {
    return {
      token: "",
      probability: 0,
      percentage: 0,
      cumulativeThreshold: 0,
      roll: Number(roll.toFixed(4)),
    };
  }

  let totalMass = 0;
  for (const item of probabilities) {
    totalMass += Math.max(0, item.probability);
  }

  const scale = totalMass > 0 ? 1 / totalMass : 0;
  let cumulative = 0;

  for (const item of probabilities) {
    const normalizedProb = Math.max(0, item.probability) * scale;
    cumulative += normalizedProb;
    if (roll < cumulative && normalizedProb > 0) {
      return {
        token: item.token,
        probability: item.probability,
        percentage: item.percentage,
        cumulativeThreshold: Number(Math.min(1, cumulative).toFixed(4)),
        roll: Number(roll.toFixed(4)),
      };
    }
  }

  const fallback =
    [...probabilities].reverse().find((item) => item.probability > 0) ??
    probabilities[0];

  return {
    token: fallback.token,
    probability: fallback.probability,
    percentage: fallback.percentage,
    cumulativeThreshold: 1,
    roll: Number(roll.toFixed(4)),
  };
}
