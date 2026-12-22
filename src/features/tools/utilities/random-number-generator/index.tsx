"use client";

import { useState } from "react";
import { Check, Copy, RefreshCw } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";

function cryptoRandomInt(min: number, max: number): number {
  const range = max - min + 1;
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return min + (arr[0] % range);
}

export default function RandomNumberGeneratorModule() {
  const [minStr, setMinStr] = useState("1");
  const [maxStr, setMaxStr] = useState("100");
  const [countStr, setCountStr] = useState("5");
  const [uniqueOnly, setUniqueOnly] = useState(true);
  const [results, setResults] = useState<number[]>([17, 42, 63, 81, 95]);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function handleGenerate() {
    setError(null);
    const min = Math.ceil(Number(minStr));
    const max = Math.floor(Number(maxStr));
    const count = Math.min(200, Math.max(1, Math.floor(Number(countStr) || 1)));

    if (!Number.isFinite(min) || !Number.isFinite(max) || min > max) {
      setError("Min must be less than or equal to Max.");
      return;
    }

    if (uniqueOnly && count > max - min + 1) {
      setError(`Cannot generate ${count} unique integers between ${min} and ${max}.`);
      return;
    }

    const out: number[] = [];
    const seen = new Set<number>();

    while (out.length < count) {
      const n = cryptoRandomInt(min, max);
      if (uniqueOnly) {
        if (seen.has(n)) continue;
        seen.add(n);
      }
      out.push(n);
    }

    setResults(out);
  }

  async function handleCopy() {
    await navigator.clipboard?.writeText(results.join(", "));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">Min</label>
          <input
            type="number"
            value={minStr}
            onChange={(e) => setMinStr(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">Max</label>
          <input
            type="number"
            value={maxStr}
            onChange={(e) => setMaxStr(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">Count (1–200)</label>
          <input
            type="number"
            min={1}
            max={200}
            value={countStr}
            onChange={(e) => setCountStr(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2 text-xs sm:text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={uniqueOnly}
            onChange={(e) => setUniqueOnly(e.target.checked)}
          />
          <span>Unique numbers only (no duplicates)</span>
        </label>

        <div className="flex gap-2">
          <Button type="button" onClick={handleGenerate}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Generate
          </Button>
          <Button type="button" variant="secondary" onClick={handleCopy} disabled={results.length === 0}>
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {results.length > 0 && (
        <div className="flex flex-wrap gap-2 rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] p-4">
          {results.map((num, idx) => (
            <span
              key={`${num}-${idx}`}
              className="rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-base font-bold text-[var(--text-primary)]"
            >
              {num}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
