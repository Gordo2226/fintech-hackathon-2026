"use client";

import React from "react";
import { useStore } from "@/lib/store";
import { scoreToColor, scoreLabel, FACTOR_LABELS, FACTOR_DESCRIPTIONS } from "@/lib/algorithm";
import type { FactorScores } from "@/lib/algorithm";
import RadarChart from "@/components/RadarChart";
import Link from "next/link";
import { US_TREASURY_10Y } from "@/lib/data";

interface Props {
  params: { slug: string };
}

function ScoreBar({ score, label }: { score: number; label: string }) {
  const color = scoreToColor(score);
  const pct = ((score - 1) / 4) * 100;
  return (
    <div>
      <div className="flex justify-between mb-1.5">
        <span className="text-xs text-accent-muted">{label}</span>
        <span className="text-xs font-mono font-semibold" style={{ color }}>
          {score.toFixed(2)} — {scoreLabel(score)}
        </span>
      </div>
      <div className="h-2 bg-surface-border rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

export default function CountryDetailPage({ params }: Props) {
  const { ranked } = useStore();
  const entry = ranked.find((r) => r.slug === params.slug);

  if (!entry) {
    return (
      <div className="text-center py-20">
        <p className="text-accent-muted">Country not found.</p>
        <Link href="/" className="text-accent-blue text-sm mt-4 inline-block hover:underline">
          Back to dashboard
        </Link>
      </div>
    );
  }

  const { data, scores, weights, weightedScore, rank } = entry;
  const factorKeys = Object.keys(scores) as (keyof FactorScores)[];

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Back */}
      <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-accent-muted hover:text-white transition-colors">
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        All Countries
      </Link>

      {/* Hero */}
      <div className="bg-surface-card border border-surface-border rounded-lg p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="text-5xl">{data.flag}</span>
            <div>
              <h1 className="text-2xl font-bold text-white">{data.name}</h1>
              <div className="flex items-center gap-3 mt-1 flex-wrap">
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                  data.marketType === "developed"
                    ? "bg-accent-blue/10 text-accent-blue"
                    : "bg-accent-yellow/10 text-accent-yellow"
                }`}>
                  {data.marketType}
                </span>
                <span className="text-sm text-accent-muted">Rating: <span className="text-white font-mono">{data.creditRating}</span></span>
                <span className="text-sm text-accent-muted">Rank: <span className="text-white font-mono">#{rank}</span></span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-4xl font-bold font-mono" style={{ color: scoreToColor(weightedScore) }}>
              {weightedScore.toFixed(2)}
            </p>
            <p className="text-sm mt-0.5" style={{ color: scoreToColor(weightedScore) }}>
              {scoreLabel(weightedScore)}
            </p>
            <p className="text-xs text-accent-muted mt-1">Composite Score (1–5)</p>
          </div>
        </div>
      </div>

      {/* Two-column: factor breakdown + radar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Factor scores */}
        <div className="bg-surface-card border border-surface-border rounded-lg p-5 space-y-4">
          <h2 className="text-sm font-semibold text-white">Factor Breakdown</h2>
          {factorKeys.map((k) => (
            <div key={k} className="space-y-2">
              <ScoreBar score={scores[k]} label={FACTOR_LABELS[k]} />
              <p className="text-[11px] text-accent-muted leading-relaxed">
                {FACTOR_DESCRIPTIONS[k]}
              </p>
            </div>
          ))}
        </div>

        {/* Radar */}
        <div className="bg-surface-card border border-surface-border rounded-lg p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Factor Profile</h2>
          <RadarChart scores={scores} name={data.name} flag={data.flag} />
        </div>
      </div>

      {/* Raw market data */}
      <div className="bg-surface-card border border-surface-border rounded-lg p-5">
        <h2 className="text-sm font-semibold text-white mb-4">Market Data Inputs</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          <Stat label="CPI Rate" value={`${data.inflationRate}%`} sub={data.inflationTrend} />
          <Stat label="10Y Bond Yield" value={`${data.bondYield10Y}%`} />
          <Stat label="US 10Y Benchmark" value={`${US_TREASURY_10Y}%`} />
          <Stat
            label="Spread vs UST"
            value={`${data.spreadOverUSTreasury > 0 ? "+" : ""}${data.spreadOverUSTreasury} bps`}
            highlight={data.spreadOverUSTreasury > 0 ? "green" : "red"}
          />
          <Stat label="FX Volatility" value={`${data.currencyVolatility}%`} sub="annualised vs USD" />
          <Stat label="Tx Cost" value={`${data.transactionCostBps} bps`} sub="round-trip" />
          <Stat label="Credit Rating" value={data.creditRating} />
          <Stat label="Market Type" value={data.marketType} />
        </div>
      </div>

      {/* Active weights */}
      <div className="bg-surface-card border border-surface-border rounded-lg p-5">
        <h2 className="text-sm font-semibold text-white mb-4">Active Weights (from Risk Slider)</h2>
        <div className="space-y-2.5">
          {factorKeys.map((k) => {
            const w = weights[k];
            return (
              <div key={k} className="flex items-center gap-3">
                <span className="text-xs text-accent-muted w-44 shrink-0">{FACTOR_LABELS[k]}</span>
                <div className="flex-1 h-1.5 bg-surface-border rounded-full overflow-hidden">
                  <div
                    className="h-full bg-accent-blue/70 rounded-full"
                    style={{ width: `${w * 100 * (100 / 60)}%` }}
                  />
                </div>
                <span className="text-xs font-mono text-white w-10 text-right">{(w * 100).toFixed(1)}%</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Score explanation */}
      <div className="bg-surface-card border border-surface-border rounded-lg p-5">
        <h2 className="text-sm font-semibold text-white mb-3">Score Explanation</h2>
        <p className="text-sm text-accent-muted leading-relaxed">
          The composite score is a weighted average of the five factor scores above.
          Each factor is scored 1–5 where <span className="text-white">5 is best for a USD investor</span>.
          The current risk appetite setting shifts weight toward{" "}
          <span className="text-white">yield-seeking factors</span> at high values and toward{" "}
          <span className="text-white">stability factors</span> at low values.
        </p>
        <div className="mt-3 p-3 bg-surface rounded border border-surface-border font-mono text-xs text-accent-muted">
          {factorKeys
            .map(
              (k) =>
                `(${scores[k].toFixed(2)} × ${(weights[k] * 100).toFixed(1)}%)`
            )
            .join(" + ")}{" "}
          = <span className="text-white">{weightedScore.toFixed(4)}</span>
        </div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  sub,
  highlight,
}: {
  label: string;
  value: string;
  sub?: string;
  highlight?: "green" | "red";
}) {
  const color = highlight === "green" ? "#3fb950" : highlight === "red" ? "#f85149" : "#e6edf3";
  return (
    <div className="bg-surface rounded border border-surface-border/50 p-3">
      <p className="text-[10px] text-accent-muted uppercase tracking-widest mb-1">{label}</p>
      <p className="text-sm font-mono font-semibold" style={{ color }}>
        {value}
      </p>
      {sub && <p className="text-[10px] text-accent-muted mt-0.5 capitalize">{sub}</p>}
    </div>
  );
}
