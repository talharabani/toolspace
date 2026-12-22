"use client";

import { useMemo, useState } from "react";

const TIME_ZONES = [
  { id: "Asia/Karachi", label: "Pakistan (PKT — Asia/Karachi)" },
  { id: "Asia/Dubai", label: "UAE (GST — Asia/Dubai)" },
  { id: "Asia/Riyadh", label: "Saudi Arabia (AST — Asia/Riyadh)" },
  { id: "Asia/Kolkata", label: "India (IST — Asia/Kolkata)" },
  { id: "Europe/London", label: "London (GMT/BST — Europe/London)" },
  { id: "Europe/Berlin", label: "Berlin (CET/CEST — Europe/Berlin)" },
  { id: "America/New_York", label: "New York (EST/EDT — America/New_York)" },
  { id: "America/Los_Angeles", label: "Los Angeles (PST/PDT — America/Los_Angeles)" },
  { id: "Asia/Tokyo", label: "Tokyo (JST — Asia/Tokyo)" },
  { id: "Australia/Sydney", label: "Sydney (AEST — Australia/Sydney)" },
  { id: "UTC", label: "UTC (Coordinated Universal Time)" },
];

export default function TimeZoneConverterModule() {
  const [dateTime, setDateTime] = useState("2026-12-22T15:00");
  const [sourceTz, setSourceTz] = useState("Asia/Karachi");
  const [targetTz, setTargetTz] = useState("America/New_York");

  const converted = useMemo(() => {
    if (!dateTime) return null;
    // Interpret input dateTime in local JS Date, then format across target zones
    const base = new Date(dateTime);
    if (Number.isNaN(base.getTime())) return null;

    const fmt = (tz: string) =>
      new Intl.DateTimeFormat("en-US", {
        timeZone: tz,
        dateStyle: "medium",
        timeStyle: "short",
      }).format(base);

    return {
      targetFormatted: fmt(targetTz),
      world: TIME_ZONES.map((z) => ({ ...z, time: fmt(z.id) })),
    };
  }, [dateTime, targetTz]);

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">Date &amp; Time</label>
          <input
            type="datetime-local"
            value={dateTime}
            onChange={(e) => setDateTime(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">Reference Time Zone</label>
          <select
            value={sourceTz}
            onChange={(e) => setSourceTz(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            {TIME_ZONES.map((z) => (
              <option key={z.id} value={z.id}>{z.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">Target Time Zone</label>
          <select
            value={targetTz}
            onChange={(e) => setTargetTz(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            {TIME_ZONES.map((z) => (
              <option key={z.id} value={z.id}>{z.label}</option>
            ))}
          </select>
        </div>
      </div>

      {converted && (
        <div className="space-y-4">
          <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] p-4">
            <p className="text-xs font-medium text-[var(--accent-primary)]">
              Converted Time ({targetTz})
            </p>
            <p className="mt-1 text-xl font-bold text-[var(--text-primary)]">
              {converted.targetFormatted}
            </p>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {converted.world.map((w) => (
              <div
                key={w.id}
                className="rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2.5 text-xs"
              >
                <p className="font-medium text-[var(--text-primary)] truncate">{w.label}</p>
                <p className="mt-0.5 font-mono text-[var(--text-secondary)]">{w.time}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
