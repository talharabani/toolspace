"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeftRight, RefreshCw } from "lucide-react";

const CURRENCY_NAMES: Record<string, string> = {
  USD: "US Dollar",
  EUR: "Euro",
  GBP: "British Pound",
  PKR: "Pakistani Rupee",
  INR: "Indian Rupee",
  AED: "UAE Dirham",
  SAR: "Saudi Riyal",
  CAD: "Canadian Dollar",
  AUD: "Australian Dollar",
  JPY: "Japanese Yen",
  CNY: "Chinese Yuan",
  CHF: "Swiss Franc",
  TRY: "Turkish Lira",
  SGD: "Singapore Dollar",
  MYR: "Malaysian Ringgit",
  BDT: "Bangladeshi Taka",
  KWD: "Kuwaiti Dinar",
  QAR: "Qatari Riyal",
};

export default function CurrencyConverterModule() {
  const [amount, setAmount] = useState("100");
  const [fromCode, setFromCode] = useState("USD");
  const [toCode, setToCode] = useState("PKR");
  const [rates, setRates] = useState<Record<string, number>>({
    USD: 1,
    EUR: 0.92,
    GBP: 0.79,
    PKR: 278.5,
    INR: 84.5,
  });
  const [meta, setMeta] = useState<{ updatedAt: string; source: string }>({
    updatedAt: "Loading...",
    source: "",
  });
  const [isLoading, setIsLoading] = useState(true);

  async function loadRates() {
    try {
      const res = await fetch("/api/tools/exchange-rates");
      if (res.ok) {
        const data = (await res.json()) as {
          rates: Record<string, number>;
          updatedAt: string;
          source: string;
        };
        setRates(data.rates);
        setMeta({ updatedAt: data.updatedAt, source: data.source });
      }
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadRates();
  }, []);

  const codes = useMemo(() => {
    const priority = Object.keys(CURRENCY_NAMES).filter((c) => rates[c]);
    const others = Object.keys(rates)
      .filter((c) => !CURRENCY_NAMES[c])
      .sort();
    return [...priority, ...others];
  }, [rates]);

  const converted = useMemo(() => {
    const val = Number(amount);
    const fromRate = rates[fromCode];
    const toRate = rates[toCode];
    if (!Number.isFinite(val) || !fromRate || !toRate) return null;
    const inUsd = val / fromRate;
    return {
      result: inUsd * toRate,
      unitRate: toRate / fromRate,
    };
  }, [amount, fromCode, toCode, rates]);

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr] items-end">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Amount
          </label>
          <input
            type="number"
            min={0}
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            aria-label="Currency amount"
            className="h-11 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-base font-mono"
          />
          <select
            value={fromCode}
            onChange={(e) => setFromCode(e.target.value)}
            aria-label="From currency"
            className="h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            {codes.map((code) => (
              <option key={code} value={code}>
                {code} {CURRENCY_NAMES[code] ? `— ${CURRENCY_NAMES[code]}` : ""}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            setFromCode(toCode);
            setToCode(fromCode);
          }}
          aria-label="Swap currencies"
          className="mx-auto flex h-10 w-10 items-center justify-center rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] cursor-pointer"
        >
          <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Converted Amount
          </label>
          <input
            type="text"
            readOnly
            value={
              converted
                ? converted.result.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 4,
                  })
                : "—"
            }
            aria-label="Converted currency amount"
            className="h-11 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-accent-soft)] px-3 text-base font-mono font-bold text-[var(--text-primary)]"
          />
          <select
            value={toCode}
            onChange={(e) => setToCode(e.target.value)}
            aria-label="To currency"
            className="h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            {codes.map((code) => (
              <option key={code} value={code}>
                {code} {CURRENCY_NAMES[code] ? `— ${CURRENCY_NAMES[code]}` : ""}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-default)] pt-4 text-xs text-[var(--text-secondary)]">
        <div>
          {converted && (
            <p className="font-medium text-[var(--text-primary)]">
              1 {fromCode} = {converted.unitRate.toFixed(4)} {toCode}
            </p>
          )}
          <p className="text-[var(--text-muted)]">
            Source: {meta.source || "Loading..."} &middot; Updated: {meta.updatedAt}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setIsLoading(true);
            void loadRates();
          }}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium hover:border-[var(--accent-primary)] cursor-pointer"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          Refresh Rates
        </button>
      </div>
    </div>
  );
}
