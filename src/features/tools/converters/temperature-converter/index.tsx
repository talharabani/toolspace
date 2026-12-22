"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";

type TempUnit = "c" | "f" | "k";

function toCelsius(val: number, unit: TempUnit): number {
  if (unit === "c") return val;
  if (unit === "f") return ((val - 32) * 5) / 9;
  return val - 273.15;
}

function fromCelsius(c: number, unit: TempUnit): number {
  if (unit === "c") return c;
  if (unit === "f") return (c * 9) / 5 + 32;
  return c + 273.15;
}

export default function TemperatureConverterModule() {
  const [valStr, setValStr] = useState("25");
  const [from, setFrom] = useState<TempUnit>("c");
  const [to, setTo] = useState<TempUnit>("f");

  const result = useMemo(() => {
    const n = Number(valStr);
    if (!valStr.trim() || !Number.isFinite(n)) return null;
    const c = toCelsius(n, from);
    return {
      target: Number(fromCelsius(c, to).toFixed(4)).toString(),
      c: Number(c.toFixed(4)).toString(),
      f: Number(fromCelsius(c, "f").toFixed(4)).toString(),
      k: Number(fromCelsius(c, "k").toFixed(4)).toString(),
    };
  }, [valStr, from, to]);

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
            value={valStr}
            onChange={(e) => setValStr(e.target.value)}
            aria-label="Input temperature"
            className="h-11 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-base font-mono"
          />
          <select
            value={from}
            onChange={(e) => setFrom(e.target.value as TempUnit)}
            aria-label="From temperature unit"
            className="h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            <option value="c">Celsius (°C)</option>
            <option value="f">Fahrenheit (°F)</option>
            <option value="k">Kelvin (K)</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            setFrom(to);
            setTo(from);
          }}
          aria-label="Swap temperature units"
          className="mx-auto flex h-10 w-10 items-center justify-center rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] cursor-pointer"
        >
          <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            To
          </label>
          <input
            type="text"
            readOnly
            value={result?.target ?? "—"}
            aria-label="Converted temperature"
            className="h-11 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-accent-soft)] px-3 text-base font-mono font-bold text-[var(--text-primary)]"
          />
          <select
            value={to}
            onChange={(e) => setTo(e.target.value as TempUnit)}
            aria-label="To temperature unit"
            className="h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            <option value="c">Celsius (°C)</option>
            <option value="f">Fahrenheit (°F)</option>
            <option value="k">Kelvin (K)</option>
          </select>
        </div>
      </div>

      {result && (
        <div className="grid gap-3 sm:grid-cols-3 border-t border-[var(--border-default)] pt-4">
          {[
            { label: "Celsius", val: `${result.c} °C` },
            { label: "Fahrenheit", val: `${result.f} °F` },
            { label: "Kelvin", val: `${result.k} K` },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm flex justify-between"
            >
              <span className="text-[var(--text-secondary)]">{item.label}</span>
              <strong className="font-mono">{item.val}</strong>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
