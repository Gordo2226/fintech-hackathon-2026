"use client";

import React from "react";
import { useStore } from "@/lib/store";
import RiskSlider from "@/components/RiskSlider";
import CountryCard from "@/components/CountryCard";
import BarChart from "@/components/BarChart";
import DataTable from "@/components/DataTable";
import ExportButton from "@/components/ExportButton";
import { US_TREASURY_10Y } from "@/lib/data";

export default function DashboardPage() {
  const { ranked, riskAppetite } = useStore();

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">Country Rankings</h1>
          <p className="text-sm text-accent-muted mt-1">
            US 10Y Treasury benchmark:{" "}
            <span className="font-mono text-white">{US_TREASURY_10Y}%</span>
            <span className="mx-2 text-surface-border">·</span>
            April 2026
          </p>
        </div>
        <ExportButton />
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6">
        {/* Sidebar — Risk slider */}
        <div className="space-y-4">
          <RiskSlider />
          <div className="bg-surface-card border border-surface-border rounded-lg p-4">
            <p className="text-xs text-accent-muted uppercase tracking-widest mb-3">Legend</p>
            <div className="space-y-2">
              {[
                { color: "#3fb950", label: "Score ≥ 4.0 — Excellent / Good" },
                { color: "#d29922", label: "Score 3.0–3.9 — Fair" },
                { color: "#f85149", label: "Score < 3.0 — Weak / Poor" },
              ].map(({ color, label }) => (
                <div key={label} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                  <span className="text-xs text-accent-muted">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Cards grid */}
        <div className="space-y-3">
          {ranked.map((entry) => (
            <CountryCard key={entry.slug} entry={entry} />
          ))}
        </div>
      </div>

      {/* Chart */}
      {ranked.length > 0 && <BarChart ranked={ranked} />}

      {/* Data table */}
      <DataTable />

      {/* Footer note */}
      <p className="text-[11px] text-accent-muted text-center pb-4">
        Scores are computed client-side. Not financial advice. Data seeded April 2026 — use the table above to update live market inputs.
      </p>
    </div>
  );
}
