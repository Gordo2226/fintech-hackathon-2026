"use client";

import React from "react";
import { useStore } from "@/lib/store";
import { deriveWeights, FACTOR_LABELS } from "@/lib/algorithm";
import type { WeightSet } from "@/lib/algorithm";

export default function RiskSlider() {
  const { riskAppetite, setRiskAppetite, weights, setWeightOverride, weightOverrides } =
    useStore();

  const label =
    riskAppetite <= 20
      ? "Conservative"
      : riskAppetite <= 40
      ? "Moderate"
      : riskAppetite <= 65
      ? "Balanced"
      : riskAppetite <= 80
      ? "Growth"
      : "Aggressive";

  const labelColor =
    riskAppetite <= 20
      ? "text-accent-blue"
      : riskAppetite <= 40
      ? "text-accent-green"
      : riskAppetite <= 65
      ? "text-accent-yellow"
      : "text-accent-red";

  const factorKeys = Object.keys(weights) as (keyof WeightSet)[];

  return (
    <div className="bg-surface-card border border-surface-border rounded-lg p-5 space-y-5">
      {/* Risk Appetite */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-white">Risk Appetite</span>
          <span className={`text-sm font-semibold ${labelColor}`}>
            {riskAppetite} — {label}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={riskAppetite}
          onChange={(e) => setRiskAppetite(Number(e.target.value))}
          className="w-full h-2 rounded-full appearance-none bg-surface-border cursor-pointer
            [&::-webkit-slider-thumb]:appearance-none
            [&::-webkit-slider-thumb]:w-4
            [&::-webkit-slider-thumb]:h-4
            [&::-webkit-slider-thumb]:rounded-full
            [&::-webkit-slider-thumb]:bg-accent-blue
            [&::-webkit-slider-thumb]:cursor-pointer
            [&::-webkit-slider-thumb]:shadow-lg"
          style={{
            background: `linear-gradient(to right, #58a6ff ${riskAppetite}%, #21262d ${riskAppetite}%)`,
          }}
        />
        <div className="flex justify-between mt-1">
          <span className="text-[10px] text-accent-muted">Safety</span>
          <span className="text-[10px] text-accent-muted">Yield</span>
        </div>
      </div>

      {/* Per-factor weight sliders */}
      <div>
        <p className="text-xs text-accent-muted uppercase tracking-widest mb-3">
          Factor Weights
        </p>
        <div className="space-y-3">
          {factorKeys.map((key) => {
            const pct = Math.round(weights[key] * 100);
            return (
              <div key={key}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-accent-muted">{FACTOR_LABELS[key as keyof typeof FACTOR_LABELS]}</span>
                  <span className="text-xs text-white font-mono">{pct}%</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={60}
                  step={1}
                  value={Math.round(weights[key] * 100)}
                  onChange={(e) => setWeightOverride(key, Number(e.target.value) / 100)}
                  className="w-full h-1.5 rounded-full appearance-none bg-surface-border cursor-pointer
                    [&::-webkit-slider-thumb]:appearance-none
                    [&::-webkit-slider-thumb]:w-3
                    [&::-webkit-slider-thumb]:h-3
                    [&::-webkit-slider-thumb]:rounded-full
                    [&::-webkit-slider-thumb]:bg-accent-muted
                    [&::-webkit-slider-thumb]:cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #8b949e ${pct * (100 / 60)}%, #21262d ${pct * (100 / 60)}%)`,
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
