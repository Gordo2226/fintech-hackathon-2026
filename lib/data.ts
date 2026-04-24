import type { CountryData } from "./algorithm";

// ─────────────────────────────────────────────────────────────────────────────
// Seeded market data — April 2026
// US 10Y Treasury benchmark: 4.30%
// ─────────────────────────────────────────────────────────────────────────────

export const US_TREASURY_10Y = 4.30; // %

export const INITIAL_COUNTRIES: CountryData[] = [
  {
    slug: "australia",
    name: "Australia",
    flag: "🇦🇺",
    inflationRate: 3.5,
    inflationTrend: "rising",
    bondYield10Y: 4.95,
    spreadOverUSTreasury: 65,
    creditRating: "AAA",
    marketType: "developed",
    transactionCostBps: 8,
    currencyVolatility: 9.5,
  },
  {
    slug: "uk",
    name: "United Kingdom",
    flag: "🇬🇧",
    inflationRate: 3.0,
    inflationTrend: "stable",
    bondYield10Y: 4.85,
    spreadOverUSTreasury: 55,
    creditRating: "AA",
    marketType: "developed",
    transactionCostBps: 6,
    currencyVolatility: 8.2,
  },
  {
    slug: "india",
    name: "India",
    flag: "🇮🇳",
    inflationRate: 3.4,
    inflationTrend: "falling",
    bondYield10Y: 6.45,
    spreadOverUSTreasury: 215,
    creditRating: "BBB-",
    marketType: "emerging",
    transactionCostBps: 45,
    currencyVolatility: 5.1,
  },
  {
    slug: "singapore",
    name: "Singapore",
    flag: "🇸🇬",
    inflationRate: 1.2,
    inflationTrend: "stable",
    bondYield10Y: 3.10,
    spreadOverUSTreasury: -120,
    creditRating: "AAA",
    marketType: "developed",
    transactionCostBps: 7,
    currencyVolatility: 3.8,
  },
  {
    slug: "canada",
    name: "Canada",
    flag: "🇨🇦",
    inflationRate: 2.4,
    inflationTrend: "stable",
    bondYield10Y: 3.48,
    spreadOverUSTreasury: -82,
    creditRating: "AAA",
    marketType: "developed",
    transactionCostBps: 5,
    currencyVolatility: 7.1,
  },
];

export function getCountryBySlug(slug: string): CountryData | undefined {
  return INITIAL_COUNTRIES.find((c) => c.slug === slug);
}
