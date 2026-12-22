"use client";

import { useMemo, useState } from "react";

export default function DateCalculatorModule() {
  const [mode, setMode] = useState<"diff" | "add">("diff");
  const [startDate, setStartDate] = useState("2026-01-01");
  const [endDate, setEndDate] = useState("2026-12-22");

  const [baseDate, setBaseDate] = useState("2026-12-22");
  const [op, setOp] = useState<"add" | "sub">("add");
  const [offsetDays, setOffsetDays] = useState("30");
  const [offsetWeeks, setOffsetWeeks] = useState("0");
  const [offsetMonths, setOffsetMonths] = useState("0");

  const diffResult = useMemo(() => {
    const d1 = new Date(`${startDate}T00:00:00`);
    const d2 = new Date(`${endDate}T00:00:00`);
    if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return null;

    const min = d1 <= d2 ? d1 : d2;
    const max = d1 <= d2 ? d2 : d1;
    const totalDays = Math.round(
      (max.getTime() - min.getTime()) / (1000 * 60 * 60 * 24)
    );
    const weeks = Math.floor(totalDays / 7);
    const remDays = totalDays % 7;

    let weekdays = 0;
    const cur = new Date(min);
    while (cur < max) {
      const day = cur.getDay();
      if (day !== 0 && day !== 6) weekdays += 1;
      cur.setDate(cur.getDate() + 1);
    }

    return { totalDays, weeks, remDays, weekdays };
  }, [startDate, endDate]);

  const shiftedDate = useMemo(() => {
    const d = new Date(`${baseDate}T00:00:00`);
    if (Number.isNaN(d.getTime())) return null;
    const sign = op === "add" ? 1 : -1;
    d.setMonth(d.getMonth() + sign * (Number(offsetMonths) || 0));
    d.setDate(
      d.getDate() +
        sign * ((Number(offsetDays) || 0) + (Number(offsetWeeks) || 0) * 7)
    );
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }, [baseDate, op, offsetDays, offsetWeeks, offsetMonths]);

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setMode("diff")}
          className={`rounded-md px-3.5 py-1.5 text-sm font-medium cursor-pointer ${
            mode === "diff"
              ? "bg-[var(--accent-primary)] text-white"
              : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
          }`}
        >
          Days Between Dates
        </button>
        <button
          type="button"
          onClick={() => setMode("add")}
          className={`rounded-md px-3.5 py-1.5 text-sm font-medium cursor-pointer ${
            mode === "add"
              ? "bg-[var(--accent-primary)] text-white"
              : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
          }`}
        >
          Add / Subtract Days
        </button>
      </div>

      {mode === "diff" ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
            </div>
          </div>

          {diffResult && (
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] p-4">
                <p className="text-xs font-medium text-[var(--accent-primary)]">
                  Total Days
                </p>
                <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                  {diffResult.totalDays.toLocaleString()} days
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
                <p className="text-xs text-[var(--text-muted)]">Weeks &amp; Days</p>
                <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                  {diffResult.weeks}w {diffResult.remDays}d
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
                <p className="text-xs text-[var(--text-muted)]">Weekdays (Mon–Fri)</p>
                <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                  {diffResult.weekdays.toLocaleString()}
                </p>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Start Date
              </label>
              <input
                type="date"
                value={baseDate}
                onChange={(e) => setBaseDate(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Operation
              </label>
              <select
                value={op}
                onChange={(e) => setOp(e.target.value as "add" | "sub")}
                className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
              >
                <option value="add">Add (+)</option>
                <option value="sub">Subtract (-)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Days
              </label>
              <input
                type="number"
                min={0}
                value={offsetDays}
                onChange={(e) => setOffsetDays(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Weeks / Months
              </label>
              <div className="mt-1 flex gap-1.5">
                <input
                  type="number"
                  min={0}
                  value={offsetWeeks}
                  onChange={(e) => setOffsetWeeks(e.target.value)}
                  aria-label="Weeks"
                  placeholder="W"
                  className="h-10 w-1/2 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2 text-sm"
                />
                <input
                  type="number"
                  min={0}
                  value={offsetMonths}
                  onChange={(e) => setOffsetMonths(e.target.value)}
                  aria-label="Months"
                  placeholder="M"
                  className="h-10 w-1/2 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2 text-sm"
                />
              </div>
            </div>
          </div>

          {shiftedDate && (
            <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                Resulting Date
              </p>
              <p className="mt-1 text-xl font-bold text-[var(--text-primary)]">
                {shiftedDate}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
