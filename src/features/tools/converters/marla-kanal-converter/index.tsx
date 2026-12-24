"use client";

import { useMemo, useState } from "react";

type AreaUnit = "marla" | "kanal" | "sqft" | "sqyd" | "sqm" | "acre";

export default function MarlaKanalConverterModule() {
  const [value, setValue] = useState(10);
  const [fromUnit, setFromUnit] = useState<AreaUnit>("marla");
  const [marlaSqFt, setMarlaSqFt] = useState<225 | 250 | 272.25>(225);

  const results = useMemo(() => {
    const val = Math.max(0, value);
    const kanalSqFt = marlaSqFt * 20;

    let sqFt = 0;
    if (fromUnit === "marla") sqFt = val * marlaSqFt;
    else if (fromUnit === "kanal") sqFt = val * kanalSqFt;
    else if (fromUnit === "sqft") sqFt = val;
    else if (fromUnit === "sqyd") sqFt = val * 9;
    else if (fromUnit === "sqm") sqFt = val * 10.7639104;
    else if (fromUnit === "acre") sqFt = val * 43560;

    return {
      marla: sqFt / marlaSqFt,
      kanal: sqFt / kanalSqFt,
      sqft: sqFt,
      sqyd: sqFt / 9,
      sqm: sqFt / 10.7639104,
      acre: sqFt / 43560,
    };
  }, [value, fromUnit, marlaSqFt]);

  const fmt = (n: number) =>
    n >= 1000
      ? n.toLocaleString("en-US", { maximumFractionDigits: 2 })
      : n.toLocaleString("en-US", { maximumFractionDigits: 4 });

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Enter Area Value
          </label>
          <input
            type="number"
            min={0}
            step="any"
            value={value}
            onChange={(e) => setValue(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            From Unit
          </label>
          <select
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value as AreaUnit)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            <option value="marla">Marla</option>
            <option value="kanal">Kanal (20 Marla)</option>
            <option value="sqft">Square Feet (sq ft)</option>
            <option value="sqyd">Square Yards (Gaz)</option>
            <option value="sqm">Square Meters (m²)</option>
            <option value="acre">Acre (8 Kanal)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Marla Standard
          </label>
          <select
            value={marlaSqFt}
            onChange={(e) =>
              setMarlaSqFt(Number(e.target.value) as 225 | 250 | 272.25)
            }
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            <option value={225}>225 sq ft / Marla (Lahore / DHA / Bahria)</option>
            <option value={272.25}>272.25 sq ft / Marla (Traditional Standard)</option>
            <option value={250}>250 sq ft / Marla (Housing Societies)</option>
          </select>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { label: "Marla", val: results.marla, note: `${marlaSqFt} sq ft each` },
          { label: "Kanal", val: results.kanal, note: "20 Marlas" },
          { label: "Square Feet (sq ft)", val: results.sqft, note: "ft²" },
          { label: "Square Yards (Gaz)", val: results.sqyd, note: "1 Gaz = 9 sq ft" },
          { label: "Square Meters", val: results.sqm, note: "m²" },
          { label: "Acre (Qilla)", val: results.acre, note: "43,560 sq ft" },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4"
          >
            <p className="text-xs text-[var(--text-muted)]">{item.label}</p>
            <p className="mt-1 text-lg font-bold text-[var(--text-primary)]">
              {fmt(item.val)}
            </p>
            <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
              {item.note}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
