import React from "react";
import Link from "next/link";
import { FACTOR_DESCRIPTIONS, FACTOR_LABELS } from "@/lib/algorithm";
import type { FactorScores } from "@/lib/algorithm";

export const metadata = { title: "Methodology — USD Investment Ranker" };

const factors = Object.keys(FACTOR_LABELS) as (keyof FactorScores)[];

const SCORING_TABLES: Record<keyof FactorScores, { condition: string; score: string }[]> = {
  inflationStability: [
    { condition: "CPI ≤ 1.5%", score: "5.0" },
    { condition: "CPI ≤ 2.5%", score: "4.5" },
    { condition: "CPI ≤ 3.5%", score: "3.5" },
    { condition: "CPI ≤ 5.0%", score: "2.5" },
    { condition: "CPI ≤ 7.0%", score: "1.5" },
    { condition: "CPI > 7.0%", score: "1.0" },
  ],
  fxVolatility: [
    { condition: "Ann. vol ≤ 2%", score: "5.0" },
    { condition: "Ann. vol ≤ 4%", score: "4.0" },
    { condition: "Ann. vol ≤ 7%", score: "3.0" },
    { condition: "Ann. vol ≤ 11%", score: "2.0" },
    { condition: "Ann. vol > 11%", score: "1.0" },
  ],
  bondYieldSpread: [
    { condition: "Spread ≥ +200 bps", score: "5.0" },
    { condition: "Spread ≥ +100 bps", score: "4.0" },
    { condition: "Spread ≥ +20 bps", score: "3.0" },
    { condition: "Spread ≥ −50 bps", score: "2.5" },
    { condition: "Spread ≥ −150 bps", score: "2.0" },
    { condition: "Spread < −150 bps", score: "1.5" },
  ],
  creditRisk: [
    { condition: "AAA", score: "5.0" },
    { condition: "AA", score: "4.5" },
    { condition: "A", score: "4.0" },
    { condition: "BBB+", score: "3.5" },
    { condition: "BBB", score: "3.0" },
    { condition: "BBB−", score: "2.5" },
    { condition: "BB", score: "2.0" },
    { condition: "B", score: "1.5" },
    { condition: "CCC", score: "1.0" },
  ],
  transactionCost: [
    { condition: "≤ 10 bps (developed)", score: "5.0" },
    { condition: "≤ 20 bps (developed)", score: "4.0" },
    { condition: "≤ 40 bps (developed)", score: "3.0" },
    { condition: "≤ 70 bps (developed)", score: "2.0" },
    { condition: "Emerging market adj.", score: "−0.5" },
    { condition: "Frontier market adj.", score: "−1.0" },
  ],
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="text-base font-semibold text-white border-b border-surface-border pb-2">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function MethodologyPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-10">
      {/* Back */}
      <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-accent-muted hover:text-white transition-colors">
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Dashboard
      </Link>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Methodology</h1>
        <p className="text-sm text-accent-muted mt-2 leading-relaxed">
          How USD Investment Ranker scores and ranks sovereign markets for a USD-denominated investor.
        </p>
      </div>

      {/* Overview */}
      <Section title="Overview">
        <p className="text-sm text-accent-muted leading-relaxed">
          Each country receives a <span className="text-white">composite score between 1 and 5</span>{" "}
          computed as a weighted average of five independent factor scores. All scoring logic runs
          entirely client-side — no server calls are made when adjusting sliders or editing data.
        </p>
        <div className="bg-surface-card border border-surface-border rounded-lg p-4 font-mono text-xs text-accent-muted">
          <p className="text-white mb-2">Composite Score =</p>
          {factors.map((k, i) => (
            <p key={k}>
              &nbsp;&nbsp;{i === 0 ? " " : "+ "}{FACTOR_LABELS[k]} × w<sub>{i + 1}</sub>
            </p>
          ))}
          <p className="mt-2 text-accent-muted">where Σ w<sub>i</sub> = 1.0</p>
        </div>
      </Section>

      {/* Risk Appetite */}
      <Section title="Risk Appetite Slider">
        <p className="text-sm text-accent-muted leading-relaxed">
          The Risk Appetite slider (0–100) continuously shifts the base weight profile between two poles:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-surface-card border border-surface-border rounded-lg p-4">
            <p className="text-xs font-semibold text-accent-blue mb-2">Conservative (0)</p>
            <ul className="text-xs text-accent-muted space-y-1">
              <li>Inflation Stability: <span className="text-white">30%</span></li>
              <li>FX Volatility: <span className="text-white">25%</span></li>
              <li>Bond Yield Spread: <span className="text-white">15%</span></li>
              <li>Credit Risk: <span className="text-white">20%</span></li>
              <li>Transaction Cost: <span className="text-white">10%</span></li>
            </ul>
          </div>
          <div className="bg-surface-card border border-surface-border rounded-lg p-4">
            <p className="text-xs font-semibold text-accent-red mb-2">Aggressive (100)</p>
            <ul className="text-xs text-accent-muted space-y-1">
              <li>Inflation Stability: <span className="text-white">10%</span></li>
              <li>FX Volatility: <span className="text-white">8%</span></li>
              <li>Bond Yield Spread: <span className="text-white">45%</span></li>
              <li>Credit Risk: <span className="text-white">25%</span></li>
              <li>Transaction Cost: <span className="text-white">12%</span></li>
            </ul>
          </div>
        </div>
        <p className="text-sm text-accent-muted leading-relaxed">
          Intermediate values interpolate linearly. Each individual factor weight can also be
          overridden via the per-factor sliders; overrides are normalised so weights always sum to 100%.
        </p>
      </Section>

      {/* Factor scoring */}
      <Section title="Factor Scoring Tables">
        <p className="text-sm text-accent-muted">
          Each factor is scored independently on a 1–5 scale as follows. Trend adjustments (+/−0.25)
          apply where noted and the result is clamped to [1, 5].
        </p>
        <div className="space-y-6">
          {factors.map((k) => (
            <div key={k} className="bg-surface-card border border-surface-border rounded-lg p-4">
              <h3 className="text-sm font-semibold text-white mb-1">{FACTOR_LABELS[k]}</h3>
              <p className="text-xs text-accent-muted mb-3">{FACTOR_DESCRIPTIONS[k]}</p>
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-surface-border">
                    <th className="text-left text-[10px] uppercase tracking-widest text-accent-muted py-1.5 pr-4">Condition</th>
                    <th className="text-right text-[10px] uppercase tracking-widest text-accent-muted py-1.5">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {SCORING_TABLES[k].map((row) => (
                    <tr key={row.condition} className="border-b border-surface-border/30">
                      <td className="text-accent-muted py-1.5 pr-4">{row.condition}</td>
                      <td className="text-right font-mono text-white py-1.5">{row.score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {k === "inflationStability" && (
                <p className="text-[11px] text-accent-muted mt-2">
                  Trend adjustment: falling = +0.25, rising = −0.25
                </p>
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* Data sources */}
      <Section title="Data Sources">
        <div className="bg-surface-card border border-surface-border rounded-lg p-4 space-y-3">
          {[
            { label: "Inflation / CPI", source: "National statistical agencies (ABS, ONS, MoSPI, SingStat, Statistics Canada)" },
            { label: "10Y Bond Yields", source: "Bloomberg, Refinitiv — local-currency 10-year sovereign bond generic yields" },
            { label: "US 10Y Treasury", source: "US Treasury Daily Yield Curve — benchmark 4.30% (April 2026)" },
            { label: "Credit Ratings", source: "S&P sovereign foreign-currency long-term rating (consensus tier)" },
            { label: "FX Volatility", source: "1-year realised volatility vs USD computed from daily FX returns" },
            { label: "Transaction Costs", source: "Estimated round-trip bid/ask + market impact from broker surveys" },
          ].map(({ label, source }) => (
            <div key={label} className="flex flex-col sm:flex-row sm:gap-4">
              <span className="text-xs text-white font-medium w-44 shrink-0">{label}</span>
              <span className="text-xs text-accent-muted">{source}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-accent-muted">
          Data is seeded for April 2026 and is semi-static. Use the editable data table on the
          dashboard to override any value with fresh market data. All recalculations happen
          instantly in-browser.
        </p>
      </Section>

      {/* Disclaimer */}
      <div className="border border-surface-border rounded-lg p-4">
        <p className="text-xs text-accent-muted leading-relaxed">
          <span className="text-white font-medium">Disclaimer:</span> This tool is for educational
          and illustrative purposes only. Scores are based on a simplified quantitative model and
          do not constitute investment advice. Past performance and current market conditions are
          not indicative of future results. Always consult a qualified financial advisor before
          making investment decisions.
        </p>
      </div>
    </div>
  );
}
