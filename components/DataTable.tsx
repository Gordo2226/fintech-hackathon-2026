"use client";

import React, { useState } from "react";
import { useStore } from "@/lib/store";
import type { CountryData, RatingTier, TrendDirection } from "@/lib/algorithm";

const RATINGS: RatingTier[] = ["AAA", "AA", "A", "BBB+", "BBB", "BBB-", "BB", "B", "CCC"];
const TRENDS: TrendDirection[] = ["falling", "stable", "rising"];

function EditableCell({
  value,
  onChange,
  type = "number",
}: {
  value: string | number;
  onChange: (v: string) => void;
  type?: "number" | "text";
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));

  const commit = () => {
    setEditing(false);
    onChange(draft);
  };

  if (!editing) {
    return (
      <button
        onClick={() => { setDraft(String(value)); setEditing(true); }}
        className="font-mono text-xs text-white hover:text-accent-blue focus:outline-none border-b border-dashed border-transparent hover:border-accent-blue/50 transition-colors"
      >
        {value}
      </button>
    );
  }

  return (
    <input
      type={type}
      value={draft}
      autoFocus
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === "Enter" && commit()}
      className="font-mono text-xs w-20 bg-surface border border-accent-blue/50 rounded px-1.5 py-0.5 text-white focus:outline-none"
    />
  );
}

function SelectCell<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: T[];
  onChange: (v: T) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
      className="font-mono text-xs bg-surface-card border border-surface-border rounded px-1 py-0.5 text-white focus:outline-none focus:border-accent-blue/50"
    >
      {options.map((o) => (
        <option key={o} value={o}>{o}</option>
      ))}
    </select>
  );
}

export default function DataTable() {
  const { countries, updateCountry, ranked } = useStore();

  // Use ranked order for table display
  const ordered = ranked.map((r) => r.data);

  return (
    <div className="bg-surface-card border border-surface-border rounded-lg overflow-hidden">
      <div className="px-5 py-4 border-b border-surface-border">
        <h2 className="text-sm font-semibold text-white">Live Market Data</h2>
        <p className="text-xs text-accent-muted mt-0.5">Click any cell to edit — scores recalculate instantly</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-surface-border">
              {[
                "Country", "CPI %", "Trend", "10Y Yield", "Spread (bps)",
                "Rating", "FX Vol %", "Tx Cost (bps)", "Market"
              ].map((h) => (
                <th key={h} className="text-left text-[10px] uppercase tracking-widest text-accent-muted px-4 py-3 font-medium whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ordered.map((c) => (
              <tr key={c.slug} className="border-b border-surface-border/50 hover:bg-surface-hover transition-colors">
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className="mr-2">{c.flag}</span>
                  <span className="text-white font-medium">{c.name}</span>
                </td>
                <td className="px-4 py-3">
                  <EditableCell
                    value={c.inflationRate}
                    onChange={(v) => updateCountry(c.slug, { inflationRate: parseFloat(v) || 0 })}
                  />
                </td>
                <td className="px-4 py-3">
                  <SelectCell
                    value={c.inflationTrend}
                    options={TRENDS}
                    onChange={(v) => updateCountry(c.slug, { inflationTrend: v })}
                  />
                </td>
                <td className="px-4 py-3">
                  <EditableCell
                    value={c.bondYield10Y}
                    onChange={(v) => updateCountry(c.slug, { bondYield10Y: parseFloat(v) || 0 })}
                  />
                </td>
                <td className="px-4 py-3">
                  <EditableCell
                    value={c.spreadOverUSTreasury}
                    onChange={(v) => updateCountry(c.slug, { spreadOverUSTreasury: parseFloat(v) || 0 })}
                  />
                </td>
                <td className="px-4 py-3">
                  <SelectCell
                    value={c.creditRating}
                    options={RATINGS}
                    onChange={(v) => updateCountry(c.slug, { creditRating: v })}
                  />
                </td>
                <td className="px-4 py-3">
                  <EditableCell
                    value={c.currencyVolatility}
                    onChange={(v) => updateCountry(c.slug, { currencyVolatility: parseFloat(v) || 0 })}
                  />
                </td>
                <td className="px-4 py-3">
                  <EditableCell
                    value={c.transactionCostBps}
                    onChange={(v) => updateCountry(c.slug, { transactionCostBps: parseFloat(v) || 0 })}
                  />
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                    c.marketType === "developed"
                      ? "bg-accent-blue/10 text-accent-blue"
                      : c.marketType === "emerging"
                      ? "bg-accent-yellow/10 text-accent-yellow"
                      : "bg-accent-red/10 text-accent-red"
                  }`}>
                    {c.marketType}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
