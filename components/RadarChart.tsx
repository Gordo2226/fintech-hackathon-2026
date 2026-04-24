"use client";

import React from "react";
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from "chart.js";
import { Radar } from "react-chartjs-2";
import type { FactorScores } from "@/lib/algorithm";
import { FACTOR_LABELS } from "@/lib/algorithm";

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

interface Props {
  scores: FactorScores;
  name: string;
  flag: string;
}

export default function RadarChart({ scores, name, flag }: Props) {
  const factors = Object.keys(scores) as (keyof FactorScores)[];

  const data = {
    labels: factors.map((f) => FACTOR_LABELS[f]),
    datasets: [
      {
        label: `${flag} ${name}`,
        data: factors.map((f) => scores[f]),
        backgroundColor: "rgba(88, 166, 255, 0.15)",
        borderColor: "#58a6ff",
        borderWidth: 2,
        pointBackgroundColor: "#58a6ff",
        pointBorderColor: "#0f1117",
        pointBorderWidth: 2,
        pointRadius: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: "#8b949e",
          font: { size: 11 },
        },
      },
      tooltip: {
        backgroundColor: "#161b22",
        borderColor: "#21262d",
        borderWidth: 1,
        titleColor: "#fff",
        bodyColor: "#8b949e",
      },
    },
    scales: {
      r: {
        min: 0,
        max: 5,
        ticks: {
          color: "#8b949e",
          backdropColor: "transparent",
          stepSize: 1,
          font: { size: 9 },
        },
        grid: { color: "#21262d" },
        angleLines: { color: "#21262d" },
        pointLabels: {
          color: "#8b949e",
          font: { size: 10 },
        },
      },
    },
  };

  return (
    <div style={{ height: 320 }}>
      <Radar data={data} options={options} />
    </div>
  );
}
