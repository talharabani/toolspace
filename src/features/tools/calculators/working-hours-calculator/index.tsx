"use client";

import { useState } from "react";

interface DayEntry {
  day: string;
  enabled: boolean;
  start: string;
  end: string;
  breakMin: number;
}

const DEFAULT_WEEK: DayEntry[] = [
  { day: "Monday", enabled: true, start: "09:00", end: "17:30", breakMin: 30 },
  { day: "Tuesday", enabled: true, start: "09:00", end: "17:30", breakMin: 30 },
  { day: "Wednesday", enabled: true, start: "09:00", end: "17:30", breakMin: 30 },
  { day: "Thursday", enabled: true, start: "09:00", end: "17:30", breakMin: 30 },
  { day: "Friday", enabled: true, start: "09:00", end: "17:30", breakMin: 30 },
  { day: "Saturday", enabled: false, start: "10:00", end: "14:00", breakMin: 0 },
  { day: "Sunday", enabled: false, start: "10:00", end: "14:00", breakMin: 0 },
];

function calcHours(entry: DayEntry): number {
  if (!entry.enabled) return 0;
  const [sh, sm] = entry.start.split(":").map(Number);
  const [eh, em] = entry.end.split(":").map(Number);
  if ([sh, sm, eh, em].some(Number.isNaN)) return 0;
  let mins = eh * 60 + em - (sh * 60 + sm) - entry.breakMin;
  if (mins < 0) mins += 24 * 60;
  return Math.max(0, mins / 60);
}

export default function WorkingHoursCalculatorModule() {
  const [days, setDays] = useState<DayEntry[]>(DEFAULT_WEEK);
  const [hourlyRate, setHourlyRate] = useState("25");
  const [overtimeAfter, setOvertimeAfter] = useState("40");

  const dailyHours = days.map(calcHours);
  const totalHours = dailyHours.reduce((a, b) => a + b, 0);
  const otThreshold = Math.max(0, Number(overtimeAfter) || 40);
  const regularHours = Math.min(totalHours, otThreshold);
  const overtimeHours = Math.max(0, totalHours - otThreshold);
  const rate = Math.max(0, Number(hourlyRate) || 0);
  const grossPay = regularHours * rate + overtimeHours * rate * 1.5;

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">Hourly Rate ($)</label>
          <input
            type="number"
            min={0}
            step="any"
            value={hourlyRate}
            onChange={(e) => setHourlyRate(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">Overtime Threshold (hrs/week)</label>
          <input
            type="number"
            min={0}
            value={overtimeAfter}
            onChange={(e) => setOvertimeAfter(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
      </div>

      <div className="space-y-2 overflow-x-auto">
        {days.map((d, idx) => (
          <div
            key={d.day}
            className="grid min-w-[540px] grid-cols-[120px_1fr_1fr_90px_70px] items-center gap-2 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
          >
            <label className="inline-flex items-center gap-2 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={d.enabled}
                onChange={(e) =>
                  setDays((prev) =>
                    prev.map((row, i) => (i === idx ? { ...row, enabled: e.target.checked } : row))
                  )
                }
              />
              <span>{d.day}</span>
            </label>
            <input
              type="time"
              disabled={!d.enabled}
              value={d.start}
              onChange={(e) =>
                setDays((prev) =>
                  prev.map((row, i) => (i === idx ? { ...row, start: e.target.value } : row))
                )
              }
              className="h-8 rounded border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 disabled:opacity-40"
            />
            <input
              type="time"
              disabled={!d.enabled}
              value={d.end}
              onChange={(e) =>
                setDays((prev) =>
                  prev.map((row, i) => (i === idx ? { ...row, end: e.target.value } : row))
                )
              }
              className="h-8 rounded border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 disabled:opacity-40"
            />
            <input
              type="number"
              min={0}
              disabled={!d.enabled}
              value={d.breakMin}
              onChange={(e) =>
                setDays((prev) =>
                  prev.map((row, i) =>
                    i === idx ? { ...row, breakMin: Math.max(0, Number(e.target.value) || 0) } : row
                  )
                )
              }
              aria-label={`${d.day} break minutes`}
              className="h-8 rounded border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 disabled:opacity-40"
            />
            <span className="text-right font-mono font-semibold">
              {dailyHours[idx].toFixed(2)}h
            </span>
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] p-4">
          <p className="text-xs font-medium text-[var(--accent-primary)]">Total Working Hours</p>
          <p className="mt-1 text-2xl font-bold font-mono">{totalHours.toFixed(2)} hrs</p>
        </div>
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Overtime (1.5x)</p>
          <p className="mt-1 text-2xl font-bold font-mono">{overtimeHours.toFixed(2)} hrs</p>
        </div>
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Estimated Gross Pay</p>
          <p className="mt-1 text-2xl font-bold font-mono">${grossPay.toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
}
