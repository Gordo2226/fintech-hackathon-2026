"use client";

import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import type { CountryScore } from "@/lib/algorithm";
import { FACTOR_LABELS } from "@/lib/algorithm";
import type { CountryData } from "@/lib/algorithm";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

interface Props {
  ranked: (CountryScore & { rank: number; data: CountryData })[];
}

const COLORS = [
  "rgba(88, 166, 255, 0.85)",
  "rgba(63, 185, 80, 0.85)",
  "rgba(210, 153, 34, 0.85)",
  "rgba(248, 81, 73, 0.85)",
  "rgba(139, 148, 158, 0.85)",
];

export default function BarChart({ ranked }: Props) {
  const factors = Object.keys(ranked[0]?.scores ?? {}) as (keyof typeof ranked[0]["scores"])[];

  const datasets = ranked.map((entry, i) => ({
    label: `${entry.data.flag} ${entry.data.name}`,
    data: factors.map((f) => entry.scores[f]),
    backgroundColor: COLORS[i % COLORS.length],
    borderRadius: 3,
    borderSkipped: false,
  }));

  const data = {
    labels: factors.map((f) => FACTOR_LABELS[f]),
    datasets,
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom" as const,
        labels: {
          color: "#8b949e",
          font: { size: 11 },
          padding: 16,
          boxWidth: 12,
          boxHeight: 12,
        },
      },
      tooltip: {
        backgroundColor: "#161b22",
        borderColor: "#21262d",
        borderWidth: 1,
        titleColor: "#fff",
        bodyColor: "#8b949e",
        callbacks: {
          label: (ctx: import("chart.js").TooltipItem<"bar">) =>
            ` ${ctx.dataset.label ?? ""}: ${(ctx.parsed.y ?? 0).toFixed(2)}`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: "#21262d" },
        ticks: {
          color: "#8b949e",
          font: { size: 10 },
          maxRotation: 20,
        },
      },
      y: {
        min: 0,
        max: 5,
        grid: { color: "#21262d" },
        ticks: {
          color: "#8b949e",
          font: { size: 10 },
          stepSize: 1,
        },
      },
    },
  };

  return (
    <div className="bg-surface-card border border-surface-border rounded-lg p-5">
      <h2 className="text-sm font-semibold text-white mb-4">Factor Score Comparison</h2>
      <div style={{ height: 280 }}>
        <Bar data={data} options={options} />
      </div>
    </div>
  );
}
