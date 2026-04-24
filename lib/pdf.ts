import type { CountryScore, FactorScores, WeightSet } from "./algorithm";
import { FACTOR_LABELS, scoreLabel } from "./algorithm";
import type { CountryData } from "./algorithm";
import { US_TREASURY_10Y } from "./data";

type RankedEntry = CountryScore & { rank: number; data: CountryData };

export async function exportRankingPDF(
  ranked: RankedEntry[],
  riskAppetite: number,
  weights: WeightSet
) {
  // Dynamically import jspdf to keep bundle lean
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  const pageW = 210;
  const margin = 16;
  let y = margin;

  // ── Header ──────────────────────────────────────────────────────────────
  doc.setFillColor(15, 17, 23);
  doc.rect(0, 0, pageW, 28, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("USD Investment Ranker", margin, 12);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(139, 148, 158);
  doc.text(
    `Snapshot: ${new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })}   |   Risk Appetite: ${riskAppetite}/100   |   US 10Y Treasury: ${US_TREASURY_10Y}%`,
    margin,
    20
  );

  y = 36;

  // ── Rankings Table ───────────────────────────────────────────────────────
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(30, 30, 30);
  doc.text("Country Rankings", margin, y);
  y += 6;

  const cols = [margin, 28, 56, 80, 104, 128, 152, 175];
  const headers = ["#", "Country", "Score", "Inflation", "FX Vol", "Spread", "Credit", "Tx Cost"];

  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(100, 100, 100);
  headers.forEach((h, i) => doc.text(h, cols[i], y));
  y += 2;
  doc.setDrawColor(200, 200, 200);
  doc.line(margin, y, pageW - margin, y);
  y += 4;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);

  ranked.forEach((entry) => {
    if (y > 270) {
      doc.addPage();
      y = margin;
    }
    doc.setTextColor(30, 30, 30);
    const row = [
      String(entry.rank),
      entry.data.name,
      entry.weightedScore.toFixed(2),
      entry.scores.inflationStability.toFixed(1),
      entry.scores.fxVolatility.toFixed(1),
      entry.scores.bondYieldSpread.toFixed(1),
      entry.scores.creditRisk.toFixed(1),
      entry.scores.transactionCost.toFixed(1),
    ];
    row.forEach((v, i) => doc.text(v, cols[i], y));
    y += 6;
  });

  y += 4;
  doc.setDrawColor(200, 200, 200);
  doc.line(margin, y, pageW - margin, y);
  y += 8;

  // ── Weights ──────────────────────────────────────────────────────────────
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(30, 30, 30);
  doc.text("Active Weights", margin, y);
  y += 6;

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  (Object.keys(weights) as (keyof WeightSet)[]).forEach((k) => {
    doc.text(`${FACTOR_LABELS[k as keyof FactorScores]}: ${(weights[k] * 100).toFixed(1)}%`, margin, y);
    y += 5;
  });

  y += 6;
  doc.setFontSize(8);
  doc.setTextColor(139, 148, 158);
  doc.text(
    "Scores are 1–5 per factor. Composite is weighted average. Not financial advice.",
    margin,
    y
  );

  doc.save(`usd-ranker-${new Date().toISOString().slice(0, 10)}.pdf`);
}
