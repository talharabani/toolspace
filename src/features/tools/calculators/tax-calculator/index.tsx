"use client";

import { useState } from "react";

export default function TaxCalculatorModule() {
  const [mode, setMode] = useState<"add" | "reverse">("add");
  const [amount, setAmount] = useState("1000");
  const [rate, setRate] = useState("15");

  const val = Math.max(0, Number(amount) || 0);
  const r = Math.max(0, Number(rate) || 0);

  const net = mode === "add" ? val : val / (1 + r / 100);
  const tax = mode === "add" ? val * (r / 100) : val - net;
  const gross = mode === "add" ? val + tax : val;

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode("add")}
          className={`rounded-md px-3.5 py-1.5 text-sm font-medium cursor-pointer ${
            mode === "add"
              ? "bg-[var(--accent-primary)] text-white"
              : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
          }`}
        >
          Add Tax to Net Amount
        </button>
        <button
          type="button"
          onClick={() => setMode("reverse")}
          className={`rounded-md px-3.5 py-1.5 text-sm font-medium cursor-pointer ${
            mode === "reverse"
              ? "bg-[var(--accent-primary)] text-white"
              : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
          }`}
        >
          Extract Tax from Total (Reverse)
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            {mode === "add" ? "Net Amount (Before Tax)" : "Gross Total (Tax Included)"}
          </label>
          <input
            type="number"
            min={0}
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Tax Rate (%)
          </label>
          <input
            type="number"
            min={0}
            step="0.1"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Net Price</p>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {net.toFixed(2)}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Tax Amount</p>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {tax.toFixed(2)}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] p-4">
          <p className="text-xs font-medium text-[var(--accent-primary)]">
            Gross Total
          </p>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {gross.toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  );
}
