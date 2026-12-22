"use client";

import { useState } from "react";

function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return "—";
  return Number(n.toFixed(4)).toString();
}

export default function PercentageCalculatorModule() {
  // Mode 1: What is X% of Y?
  const [m1Pct, setM1Pct] = useState("15");
  const [m1Base, setM1Base] = useState("200");

  // Mode 2: X is what % of Y?
  const [m2Part, setM2Part] = useState("45");
  const [m2Whole, setM2Whole] = useState("180");

  // Mode 3: % change from X to Y
  const [m3From, setM3From] = useState("120");
  const [m3To, setM3To] = useState("150");

  const r1 = (Number(m1Pct) / 100) * Number(m1Base);
  const r2 =
    Number(m2Whole) !== 0 ? (Number(m2Part) / Number(m2Whole)) * 100 : NaN;
  const r3 =
    Number(m3From) !== 0
      ? ((Number(m3To) - Number(m3From)) / Math.abs(Number(m3From))) * 100
      : NaN;

  return (
    <div className="space-y-4">
      {/* Mode 1 */}
      <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          1. What is X% of Y?
        </h2>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <span>What is</span>
          <input
            type="number"
            aria-label="Percentage X"
            value={m1Pct}
            onChange={(e) => setM1Pct(e.target.value)}
            className="h-10 w-24 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3"
          />
          <span>% of</span>
          <input
            type="number"
            aria-label="Base value Y"
            value={m1Base}
            onChange={(e) => setM1Base(e.target.value)}
            className="h-10 w-28 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3"
          />
          <span>=</span>
          <span className="rounded-md bg-[var(--bg-accent-soft)] px-3.5 py-2 font-semibold text-[var(--accent-primary)]">
            {formatNumber(r1)}
          </span>
        </div>
      </div>

      {/* Mode 2 */}
      <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          2. X is what percent of Y?
        </h2>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <input
            type="number"
            aria-label="Part value X"
            value={m2Part}
            onChange={(e) => setM2Part(e.target.value)}
            className="h-10 w-24 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3"
          />
          <span>is what % of</span>
          <input
            type="number"
            aria-label="Whole value Y"
            value={m2Whole}
            onChange={(e) => setM2Whole(e.target.value)}
            className="h-10 w-28 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3"
          />
          <span>=</span>
          <span className="rounded-md bg-[var(--bg-accent-soft)] px-3.5 py-2 font-semibold text-[var(--accent-primary)]">
            {formatNumber(r2)}%
          </span>
        </div>
      </div>

      {/* Mode 3 */}
      <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          3. Percentage Increase or Decrease
        </h2>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <span>From</span>
          <input
            type="number"
            aria-label="Initial value"
            value={m3From}
            onChange={(e) => setM3From(e.target.value)}
            className="h-10 w-24 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3"
          />
          <span>to</span>
          <input
            type="number"
            aria-label="New value"
            value={m3To}
            onChange={(e) => setM3To(e.target.value)}
            className="h-10 w-28 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3"
          />
          <span>=</span>
          <span className="rounded-md bg-[var(--bg-accent-soft)] px-3.5 py-2 font-semibold text-[var(--accent-primary)]">
            {Number.isFinite(r3)
              ? `${r3 > 0 ? "+" : ""}${formatNumber(r3)}%`
              : "—"}
          </span>
        </div>
      </div>
    </div>
  );
}
