// ─────────────────────────────────────────────────────────────────────────────
// USD Investment Ranker — Core Scoring Algorithm
// Pure TypeScript utility; no React or Next.js dependencies.
// ─────────────────────────────────────────────────────────────────────────────

export type RatingTier = "AAA" | "AA" | "A" | "BBB+" | "BBB" | "BBB-" | "BB" | "B" | "CCC";
export type MarketType = "developed" | "emerging" | "frontier";
export type TrendDirection = "rising" | "stable" | "falling";

/** Raw market data for a single country. All fields are editable by the user. */
export interface CountryData {
  slug: string;
  name: string;
  flag: string;

  // Inflation
  inflationRate: number;         // %
  inflationTrend: TrendDirection;

  // Bond / yield
  bondYield10Y: number;          // %
  spreadOverUSTreasury: number;  // basis points (+/- vs US 10Y)

  // Credit
  creditRating: RatingTier;

  // Market
  marketType: MarketType;
  transactionCostBps: number;    // round-trip cost in basis points
  currencyVolatility: number;    // annualised vs USD, %
}

/** Per-factor scores 1–5 */
export interface FactorScores {
  inflationStability: number;
  fxVolatility: number;
  bondYieldSpread: number;
  creditRisk: number;
  transactionCost: number;
}

/** Final result for one country */
export interface CountryScore {
  slug: string;
  scores: FactorScores;
  weights: WeightSet;
  weightedScore: number;  // 1–5
}

/** Five weights that sum to 1.0 */
export interface WeightSet {
  inflationStability: number;
  fxVolatility: number;
  bondYieldSpread: number;
  creditRisk: number;
  transactionCost: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// 1.  Scoring functions  (1 = worst, 5 = best for a USD investor)
// ─────────────────────────────────────────────────────────────────────────────

function scoreInflationStability(rate: number, trend: TrendDirection): number {
  // Lower inflation + falling trend = better
  let base: number;
  if (rate <= 1.5) base = 5;
  else if (rate <= 2.5) base = 4.5;
  else if (rate <= 3.5) base = 3.5;
  else if (rate <= 5.0) base = 2.5;
  else if (rate <= 7.0) base = 1.5;
  else base = 1;

  const trendAdj = trend === "falling" ? 0.25 : trend === "rising" ? -0.25 : 0;
  return Math.min(5, Math.max(1, base + trendAdj));
}

function scoreFxVolatility(annualisedVolPct: number): number {
  // Lower vol = better (stability for USD investor)
  if (annualisedVolPct <= 2) return 5;
  if (annualisedVolPct <= 4) return 4;
  if (annualisedVolPct <= 7) return 3;
  if (annualisedVolPct <= 11) return 2;
  return 1;
}

function scoreBondYieldSpread(spreadBps: number): number {
  // Positive spread = extra yield vs UST = better for yield-seekers
  // Score is symmetric: very negative spread hurts, very positive helps
  if (spreadBps >= 200) return 5;
  if (spreadBps >= 100) return 4;
  if (spreadBps >= 20) return 3;
  if (spreadBps >= -50) return 2.5;
  if (spreadBps >= -150) return 2;
  return 1.5;
}

const RATING_SCORES: Record<RatingTier, number> = {
  AAA: 5,
  AA: 4.5,
  A: 4,
  "BBB+": 3.5,
  BBB: 3,
  "BBB-": 2.5,
  BB: 2,
  B: 1.5,
  CCC: 1,
};

function scoreCreditRisk(rating: RatingTier): number {
  return RATING_SCORES[rating] ?? 1;
}

function scoreTransactionCost(costBps: number, market: MarketType): number {
  // Lower cost = better
  const marketAdj = market === "developed" ? 0 : market === "emerging" ? -0.5 : -1;
  let base: number;
  if (costBps <= 10) base = 5;
  else if (costBps <= 20) base = 4;
  else if (costBps <= 40) base = 3;
  else if (costBps <= 70) base = 2;
  else base = 1;
  return Math.min(5, Math.max(1, base + marketAdj));
}

export function computeFactorScores(c: CountryData): FactorScores {
  return {
    inflationStability: scoreInflationStability(c.inflationRate, c.inflationTrend),
    fxVolatility: scoreFxVolatility(c.currencyVolatility),
    bondYieldSpread: scoreBondYieldSpread(c.spreadOverUSTreasury),
    creditRisk: scoreCreditRisk(c.creditRating),
    transactionCost: scoreTransactionCost(c.transactionCostBps, c.marketType),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 2.  Weight derivation from Risk Appetite (0–100)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Risk Appetite = 0  → prioritise safety (inflation, fx, credit)
 * Risk Appetite = 100 → prioritise yield (spread, credit loosened, cost ignored)
 *
 * Base weights shift linearly across the 0–100 range.
 */
export function deriveWeights(riskAppetite: number, overrides?: Partial<WeightSet>): WeightSet {
  const r = Math.max(0, Math.min(100, riskAppetite)) / 100; // 0–1

  // Raw un-normalised weights that shift with r
  const raw = {
    inflationStability: lerp(0.30, 0.10, r),
    fxVolatility:       lerp(0.25, 0.08, r),
    bondYieldSpread:    lerp(0.15, 0.45, r),
    creditRisk:         lerp(0.20, 0.25, r),
    transactionCost:    lerp(0.10, 0.12, r),
  };

  // Apply slider overrides before normalising
  const merged = overrides ? { ...raw, ...overrides } : raw;

  // Normalise to sum = 1
  const total = Object.values(merged).reduce((s, v) => s + v, 0);
  return {
    inflationStability: merged.inflationStability / total,
    fxVolatility:       merged.fxVolatility / total,
    bondYieldSpread:    merged.bondYieldSpread / total,
    creditRisk:         merged.creditRisk / total,
    transactionCost:    merged.transactionCost / total,
  };
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

// ─────────────────────────────────────────────────────────────────────────────
// 3.  Composite scorer
// ─────────────────────────────────────────────────────────────────────────────

export function scoreCountry(c: CountryData, weights: WeightSet): CountryScore {
  const scores = computeFactorScores(c);
  const weightedScore =
    scores.inflationStability * weights.inflationStability +
    scores.fxVolatility       * weights.fxVolatility +
    scores.bondYieldSpread    * weights.bondYieldSpread +
    scores.creditRisk         * weights.creditRisk +
    scores.transactionCost    * weights.transactionCost;

  return { slug: c.slug, scores, weights, weightedScore };
}

export function rankCountries(
  countries: CountryData[],
  riskAppetite: number,
  weightOverrides?: Partial<WeightSet>,
): (CountryScore & { rank: number; data: CountryData })[] {
  const weights = deriveWeights(riskAppetite, weightOverrides);
  return countries
    .map((c) => ({ ...scoreCountry(c, weights), data: c }))
    .sort((a, b) => b.weightedScore - a.weightedScore)
    .map((s, i) => ({ ...s, rank: i + 1 }));
}

// ─────────────────────────────────────────────────────────────────────────────
// 4.  Helpers
// ─────────────────────────────────────────────────────────────────────────────

export function scoreToColor(score: number): string {
  if (score >= 4.0) return "#3fb950";  // green
  if (score >= 3.0) return "#d29922";  // yellow
  return "#f85149";                    // red
}

export function scoreLabel(score: number): string {
  if (score >= 4.5) return "Excellent";
  if (score >= 3.5) return "Good";
  if (score >= 2.5) return "Fair";
  if (score >= 1.5) return "Weak";
  return "Poor";
}

export const FACTOR_LABELS: Record<keyof FactorScores, string> = {
  inflationStability: "Inflation Stability",
  fxVolatility:       "FX Volatility",
  bondYieldSpread:    "Bond Yield Spread",
  creditRisk:         "Credit Risk",
  transactionCost:    "Transaction Cost",
};

export const FACTOR_DESCRIPTIONS: Record<keyof FactorScores, string> = {
  inflationStability: "CPI stability and trend vs target. Lower inflation and falling trend score higher.",
  fxVolatility:       "Annualised currency volatility vs USD. Lower vol = less currency risk for USD investors.",
  bondYieldSpread:    "10Y sovereign yield spread over US Treasury. Positive spread = extra yield pickup.",
  creditRisk:         "Sovereign credit rating tier from major agencies. Investment-grade bias.",
  transactionCost:    "Estimated round-trip transaction cost (bid/ask + market impact) in basis points.",
};
