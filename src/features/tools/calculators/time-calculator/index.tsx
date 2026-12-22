"use client";

import { useState } from "react";

function toTotalSeconds(h: number, m: number, s: number): number {
  return h * 3600 + m * 60 + s;
}

function formatDuration(totalSec: number): string {
  const sign = totalSec < 0 ? "-" : "";
  const abs = Math.abs(Math.round(totalSec));
  const h = Math.floor(abs / 3600);
  const m = Math.floor((abs % 3600) / 60);
  const s = abs % 60;
  return `${sign}${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(
    s
  ).padStart(2, "0")}`;
}

export default function TimeCalculatorModule() {
  const [op, setOp] = useState<"add" | "sub">("add");
  const [h1, setH1] = useState("2");
  const [m1, setM1] = useState("45");
  const [s1, setS1] = useState("30");
  const [h2, setH2] = useState("1");
  const [m2, setM2] = useState("30");
  const [s2, setS2] = useState("45");

  const t1 = toTotalSeconds(Number(h1) || 0, Number(m1) || 0, Number(s1) || 0);
  const t2 = toTotalSeconds(Number(h2) || 0, Number(m2) || 0, Number(s2) || 0);
  const totalSec = op === "add" ? t1 + t2 : t1 - t2;

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            Time 1 (HH : MM : SS)
          </p>
          <div className="grid grid-cols-3 gap-2">
            <input
              type="number"
              min={0}
              value={h1}
              onChange={(e) => setH1(e.target.value)}
              aria-label="Time 1 hours"
              className="h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
            <input
              type="number"
              min={0}
              max={59}
              value={m1}
              onChange={(e) => setM1(e.target.value)}
              aria-label="Time 1 minutes"
              className="h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
            <input
              type="number"
              min={0}
              max={59}
              value={s1}
              onChange={(e) => setS1(e.target.value)}
              aria-label="Time 1 seconds"
              className="h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            Time 2 (HH : MM : SS)
          </p>
          <div className="grid grid-cols-3 gap-2">
            <input
              type="number"
              min={0}
              value={h2}
              onChange={(e) => setH2(e.target.value)}
              aria-label="Time 2 hours"
              className="h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
            <input
              type="number"
              min={0}
              max={59}
              value={m2}
              onChange={(e) => setM2(e.target.value)}
              aria-label="Time 2 minutes"
              className="h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
            <input
              type="number"
              min={0}
              max={59}
              value={s2}
              onChange={(e) => setS2(e.target.value)}
              aria-label="Time 2 seconds"
              className="h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setOp("add")}
          className={`rounded-md px-3.5 py-1.5 text-sm font-medium cursor-pointer ${
            op === "add"
              ? "bg-[var(--accent-primary)] text-white"
              : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
          }`}
        >
          Add (+)
        </button>
        <button
          type="button"
          onClick={() => setOp("sub")}
          className={`rounded-md px-3.5 py-1.5 text-sm font-medium cursor-pointer ${
            op === "sub"
              ? "bg-[var(--accent-primary)] text-white"
              : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
          }`}
        >
          Subtract (-)
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] p-4">
          <p className="text-xs font-medium text-[var(--accent-primary)]">
            Result (HH:MM:SS)
          </p>
          <p className="mt-1 text-2xl font-bold font-mono text-[var(--text-primary)]">
            {formatDuration(totalSec)}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Total Minutes</p>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {(totalSec / 60).toFixed(2)}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Total Seconds</p>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {totalSec.toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}
