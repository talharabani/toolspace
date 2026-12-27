"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

interface SemesterRow {
  id: number;
  label: string;
  gpa: string;
  credits: string;
}

export default function CgpaCalculatorModule() {
  const [scale, setScale] = useState<4 | 10>(4);
  const [semesters, setSemesters] = useState<SemesterRow[]>([
    { id: 1, label: "Semester 1", gpa: "3.5", credits: "15" },
    { id: 2, label: "Semester 2", gpa: "3.75", credits: "16" },
  ]);

  const totals = semesters.reduce(
    (acc, sem) => {
      const g = Math.min(scale, Math.max(0, Number(sem.gpa) || 0));
      const c = Math.max(0, Number(sem.credits) || 0);
      acc.credits += c;
      acc.weighted += g * c;
      return acc;
    },
    { credits: 0, weighted: 0 }
  );

  const cgpa = totals.credits > 0 ? totals.weighted / totals.credits : 0;
  const approxPct = scale === 10 ? cgpa * 9.5 : (cgpa / 4) * 100;

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="flex gap-2">
        {([4, 10] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setScale(s)}
            className={`rounded-md px-3.5 py-1.5 text-sm font-medium cursor-pointer ${
              scale === s
                ? "bg-[var(--accent-primary)] text-white"
                : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
            }`}
          >
            {s}.0 Scale
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        <div
          aria-hidden="true"
          className="hidden sm:grid sm:grid-cols-[1fr_120px_120px_40px] gap-2.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]"
        >
          <span>Semester / Course</span>
          <span>Semester GPA</span>
          <span>Credit Hours</span>
          <span />
        </div>
        {semesters.map((row, idx) => (
          <div
            key={row.id}
            className="grid gap-2.5 sm:grid-cols-[1fr_120px_120px_40px] items-center"
          >
            <input
              type="text"
              value={row.label}
              onChange={(e) =>
                setSemesters((prev) =>
                  prev.map((s, i) => (i === idx ? { ...s, label: e.target.value } : s))
                )
              }
              aria-label="Semester label"
              className="h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
            <input
              type="number"
              min={0}
              max={scale}
              step="0.01"
              value={row.gpa}
              onChange={(e) =>
                setSemesters((prev) =>
                  prev.map((s, i) => (i === idx ? { ...s, gpa: e.target.value } : s))
                )
              }
              placeholder={`GPA (0-${scale})`}
              aria-label="Semester GPA"
              className="h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
            <input
              type="number"
              min={0}
              step="0.5"
              value={row.credits}
              onChange={(e) =>
                setSemesters((prev) =>
                  prev.map((s, i) =>
                    i === idx ? { ...s, credits: e.target.value } : s
                  )
                )
              }
              placeholder="Credits"
              aria-label="Semester credits"
              className="h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
            <button
              type="button"
              onClick={() =>
                setSemesters((prev) => prev.filter((_, i) => i !== idx))
              }
              disabled={semesters.length <= 1}
              aria-label="Remove semester"
              className="flex h-10 w-10 items-center justify-center rounded-md border border-[var(--border-default)] text-[var(--status-error)] hover:bg-[var(--status-error-bg)] disabled:opacity-40 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={() =>
          setSemesters((prev) => [
            ...prev,
            {
              id: Date.now(),
              label: `Semester ${prev.length + 1}`,
              gpa: scale === 4 ? "3.5" : "8.0",
              credits: "15",
            },
          ])
        }
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Add Semester
      </Button>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] p-4">
          <p className="text-xs font-medium text-[var(--accent-primary)]">
            Cumulative CGPA
          </p>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {cgpa.toFixed(2)} / {scale}.0
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Total Credits</p>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {totals.credits}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Approx. Percentage</p>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {approxPct.toFixed(1)}%
          </p>
        </div>
      </div>
    </div>
  );
}
