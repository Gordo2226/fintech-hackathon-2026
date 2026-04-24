"use client";

import React from "react";
import Link from "next/link";
import type { CountryScore } from "@/lib/algorithm";
import { scoreToColor, scoreLabel, FACTOR_LABELS } from "@/lib/algorithm";
import type { CountryData } from "@/lib/algorithm";

interface Props {
  entry: CountryScore & { rank: number; data: CountryData };
}

function ScorePip({ score }: { score: number }) {
  const color = scoreToColor(score);
  const pct = ((score - 1) / 4) * 100;
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex-1 h-1 bg-surface-border rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      <span className="text-[11px] font-mono w-7 text-right" style={{ color }}>
        {score.toFixed(1)}
      </span>
    </div>
  );
}

export default function CountryCard({ entry }: Props) {
  const { rank, data, scores, weightedScore } = entry;
  const scoreColor = scoreToColor(weightedScore);
  const pct = ((weightedScore - 1) / 4) * 100;

  const factorKeys = Object.keys(scores) as (keyof typeof scores)[];

  return (
    <Link href={`/country/${data.slug}`}>
      <div className="bg-surface-card border border-surface-border rounded-lg p-4 hover:border-accent-blue/50 hover:bg-surface-hover transition-all duration-200 cursor-pointer animate-slide-in group">
        {/* Header row */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-accent-muted w-5">#{rank}</span>
            <span className="text-xl">{data.flag}</span>
            <div>
              <p className="text-sm font-semibold text-white group-hover:text-accent-blue transition-colors">
                {data.name}
              </p>
              <p className="text-[11px] text-accent-muted capitalize">
                {data.marketType} · {data.creditRating}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold font-mono" style={{ color: scoreColor }}>
              {weightedScore.toFixed(2)}
            </p>
            <p className="text-[11px]" style={{ color: scoreColor }}>
              {scoreLabel(weightedScore)}
            </p>
          </div>
        </div>

        {/* Composite score bar */}
        <div className="h-1.5 bg-surface-border rounded-full overflow-hidden mb-3">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${pct}%`, backgroundColor: scoreColor }}
          />
        </div>

        {/* Factor breakdown */}
        <div className="space-y-1.5">
          {factorKeys.map((k) => (
            <div key={k} className="flex items-center gap-2">
              <span className="text-[10px] text-accent-muted w-32 shrink-0 truncate">
                {FACTOR_LABELS[k]}
              </span>
              <ScorePip score={scores[k]} />
            </div>
          ))}
        </div>

        {/* Quick stats */}
        <div className="mt-3 pt-3 border-t border-surface-border flex gap-4 flex-wrap">
          <Stat label="Yield" value={`${data.bondYield10Y.toFixed(2)}%`} />
          <Stat
            label="Spread"
            value={`${data.spreadOverUSTreasury > 0 ? "+" : ""}${data.spreadOverUSTreasury}bps`}
            highlight={data.spreadOverUSTreasury > 0 ? "green" : "red"}
          />
          <Stat label="CPI" value={`${data.inflationRate}%`} />
          <Stat label="FX Vol" value={`${data.currencyVolatility}%`} />
        </div>
      </div>
    </Link>
  );
}

function Stat({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: "green" | "red";
}) {
  const color = highlight === "green" ? "#3fb950" : highlight === "red" ? "#f85149" : "#8b949e";
  return (
    <div>
      <p className="text-[10px] text-accent-muted">{label}</p>
      <p className="text-xs font-mono font-medium" style={{ color }}>
        {value}
      </p>
    </div>
  );
}
