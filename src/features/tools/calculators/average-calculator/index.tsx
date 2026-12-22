"use client";

import { useMemo, useState } from "react";

export default function AverageCalculatorModule() {
  const [rawInput, setRawInput] = useState("12, 18, 24, 24, 30, 42");

  const stats = useMemo(() => {
    const nums = rawInput
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map(Number)
      .filter((n) => Number.isFinite(n));

    if (nums.length === 0) return null;

    const sorted = [...nums].sort((a, b) => a - b);
    const sum = nums.reduce((a, b) => a + b, 0);
    const mean = sum / nums.length;
    const mid = Math.floor(sorted.length / 2);
    const median =
      sorted.length % 2 === 0
        ? (sorted[mid - 1] + sorted[mid]) / 2
        : sorted[mid];

    const counts = new Map<number, number>();
    let maxFreq = 0;
    for (const n of nums) {
      const f = (counts.get(n) ?? 0) + 1;
      counts.set(n, f);
      if (f > maxFreq) maxFreq = f;
    }
    const modes =
      maxFreq > 1
        ? Array.from(counts.entries())
            .filter(([, f]) => f === maxFreq)
            .map(([val]) => val)
        : [];

    const variance =
      nums.reduce((acc, n) => acc + Math.pow(n - mean, 2), 0) / nums.length;
    const stdDev = Math.sqrt(variance);

    return {
      count: nums.length,
      sum,
      mean,
      median,
      mode: modes.length > 0 ? modes.join(", ") : "None",
      min: sorted[0],
      max: sorted[sorted.length - 1],
      range: sorted[sorted.length - 1] - sorted[0],
      stdDev,
    };
  }, [rawInput]);

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div>
        <label
          htmlFor="avg-input"
          className="block text-sm font-medium text-[var(--text-primary)]"
        >
          Enter numbers separated by commas, spaces, or new lines
        </label>
        <textarea
          id="avg-input"
          rows={4}
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-sm"
        />
      </div>

      {stats && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Mean (Average)", value: stats.mean.toFixed(4).replace(/\.?0+$/, "") },
            { label: "Median", value: stats.median.toString() },
            { label: "Mode", value: stats.mode },
            { label: "Sum", value: stats.sum.toString() },
            { label: "Count", value: stats.count.toString() },
            { label: "Min / Max", value: `${stats.min} / ${stats.max}` },
            { label: "Range", value: stats.range.toString() },
            { label: "Std. Deviation", value: stats.stdDev.toFixed(4) },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5"
            >
              <p className="text-xs text-[var(--text-muted)]">{item.label}</p>
              <p className="mt-1 text-lg font-bold text-[var(--text-primary)]">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
