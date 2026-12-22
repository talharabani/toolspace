"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, Check, Copy } from "lucide-react";

export interface UnitOption {
  id: string;
  label: string;
  symbol: string;
  toBaseFactor: number;
}

interface UnitConverterClientProps {
  units: UnitOption[];
  defaultFrom: string;
  defaultTo: string;
  defaultValue?: string;
}

function formatConverted(n: number): string {
  if (!Number.isFinite(n)) return "—";
  if (n === 0) return "0";
  if (Math.abs(n) >= 1e9 || (Math.abs(n) > 0 && Math.abs(n) < 1e-6)) {
    return n.toExponential(6);
  }
  return Number(n.toPrecision(10)).toString();
}

export function UnitConverterClient({
  units,
  defaultFrom,
  defaultTo,
  defaultValue = "1",
}: UnitConverterClientProps) {
  const [valueStr, setValueStr] = useState(defaultValue);
  const [fromId, setFromId] = useState(defaultFrom);
  const [toId, setToId] = useState(defaultTo);
  const [copied, setCopied] = useState(false);

  const fromUnit = units.find((u) => u.id === fromId) ?? units[0];
  const toUnit = units.find((u) => u.id === toId) ?? units[1] ?? units[0];

  const output = useMemo(() => {
    const num = Number(valueStr);
    if (!valueStr.trim() || !Number.isFinite(num)) return "";
    const inBase = num * fromUnit.toBaseFactor;
    return formatConverted(inBase / toUnit.toBaseFactor);
  }, [valueStr, fromUnit, toUnit]);

  const allEquivalents = useMemo(() => {
    const num = Number(valueStr);
    if (!valueStr.trim() || !Number.isFinite(num)) return [];
    const inBase = num * fromUnit.toBaseFactor;
    return units.map((u) => ({
      ...u,
      converted: formatConverted(inBase / u.toBaseFactor),
    }));
  }, [valueStr, fromUnit, units]);

  async function handleCopy() {
    if (!output) return;
    await navigator.clipboard?.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr] items-end">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            From
          </label>
          <input
            type="number"
            step="any"
            value={valueStr}
            onChange={(e) => setValueStr(e.target.value)}
            aria-label="Input value"
            className="h-11 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-base font-mono"
          />
          <select
            value={fromId}
            onChange={(e) => setFromId(e.target.value)}
            aria-label="From unit"
            className="h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label} ({u.symbol})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            setFromId(toId);
            setToId(fromId);
          }}
          aria-label="Swap units"
          className="mx-auto flex h-10 w-10 items-center justify-center rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            To
          </label>
          <div className="relative flex items-center">
            <input
              type="text"
              readOnly
              value={output}
              aria-label="Converted value"
              className="h-11 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-accent-soft)] px-3 pr-10 text-base font-mono font-semibold text-[var(--text-primary)]"
            />
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy converted result"
              className="absolute right-2 rounded p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
          <select
            value={toId}
            onChange={(e) => setToId(e.target.value)}
            aria-label="To unit"
            className="h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label} ({u.symbol})
              </option>
            ))}
          </select>
        </div>
      </div>

      {allEquivalents.length > 0 && (
        <div className="border-t border-[var(--border-default)] pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            All Equivalents
          </p>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {allEquivalents.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
              >
                <span className="text-[var(--text-secondary)]">{item.label}</span>
                <span className="font-mono font-semibold text-[var(--text-primary)]">
                  {item.converted} {item.symbol}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
