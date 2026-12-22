"use client";

import { useEffect, useMemo, useState } from "react";

export default function TimestampConverterModule() {
  const [nowSec, setNowSec] = useState<number>(1797929700);
  const [unixInput, setUnixInput] = useState("1797929700");
  const [dateInput, setDateInput] = useState("2026-12-22T09:00");

  useEffect(() => {
    const id = setInterval(() => {
      setNowSec(Math.floor(Date.now() / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const unixParsed = useMemo(() => {
    const num = Number(unixInput.trim());
    if (!unixInput.trim() || !Number.isFinite(num)) return null;
    // Auto-detect milliseconds vs seconds
    const isMs = Math.abs(num) > 1e11;
    const d = new Date(isMs ? num : num * 1000);
    if (Number.isNaN(d.getTime())) return null;
    return {
      unit: isMs ? "Milliseconds" : "Seconds",
      utc: d.toUTCString(),
      iso: d.toISOString(),
      local: d.toLocaleString(),
    };
  }, [unixInput]);

  const dateParsed = useMemo(() => {
    if (!dateInput) return null;
    const d = new Date(dateInput);
    if (Number.isNaN(d.getTime())) return null;
    return {
      seconds: Math.floor(d.getTime() / 1000),
      milliseconds: d.getTime(),
    };
  }, [dateInput]);

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-6">
      <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[var(--accent-primary)]">
            Current Unix Timestamp (Seconds)
          </p>
          <p className="text-2xl font-bold font-mono text-[var(--text-primary)]">
            {nowSec}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setUnixInput(String(nowSec))}
          className="rounded-md bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-medium text-white hover:bg-[var(--accent-hover)] cursor-pointer"
        >
          Use Current Timestamp
        </button>
      </div>

      {/* Unix -> Date */}
      <div className="space-y-3">
        <label className="block text-sm font-semibold text-[var(--text-primary)]">
          Unix Timestamp → Human Date
        </label>
        <input
          type="text"
          value={unixInput}
          onChange={(e) => setUnixInput(e.target.value)}
          placeholder="Enter Unix seconds or milliseconds..."
          className="h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 font-mono text-sm"
        />
        {unixParsed && (
          <div className="grid gap-2.5 sm:grid-cols-3 text-xs">
            <div className="rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3">
              <p className="text-[var(--text-muted)]">UTC ({unixParsed.unit})</p>
              <p className="mt-1 font-mono font-semibold">{unixParsed.utc}</p>
            </div>
            <div className="rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3">
              <p className="text-[var(--text-muted)]">ISO 8601</p>
              <p className="mt-1 font-mono font-semibold">{unixParsed.iso}</p>
            </div>
            <div className="rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3">
              <p className="text-[var(--text-muted)]">Local Time</p>
              <p className="mt-1 font-mono font-semibold">{unixParsed.local}</p>
            </div>
          </div>
        )}
      </div>

      {/* Date -> Unix */}
      <div className="space-y-3 border-t border-[var(--border-default)] pt-5">
        <label className="block text-sm font-semibold text-[var(--text-primary)]">
          Date &amp; Time → Unix Timestamp
        </label>
        <input
          type="datetime-local"
          value={dateInput}
          onChange={(e) => setDateInput(e.target.value)}
          className="h-10 w-full max-w-xs rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
        />
        {dateParsed && (
          <div className="grid gap-2.5 sm:grid-cols-2 text-xs">
            <div className="rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3">
              <p className="text-[var(--text-muted)]">Unix Seconds</p>
              <p className="mt-1 font-mono text-base font-bold">
                {dateParsed.seconds}
              </p>
            </div>
            <div className="rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3">
              <p className="text-[var(--text-muted)]">Unix Milliseconds</p>
              <p className="mt-1 font-mono text-base font-bold">
                {dateParsed.milliseconds}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
