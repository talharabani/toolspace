"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

const GRADE_POINTS: Record<string, number> = {
  "A+": 4.0,
  A: 4.0,
  "A-": 3.7,
  "B+": 3.3,
  B: 3.0,
  "B-": 2.7,
  "C+": 2.3,
  C: 2.0,
  "C-": 1.7,
  "D+": 1.3,
  D: 1.0,
  F: 0.0,
};

interface CourseRow {
  id: number;
  name: string;
  credits: string;
  grade: string;
}

export default function GpaCalculatorModule() {
  const [courses, setCourses] = useState<CourseRow[]>([
    { id: 1, name: "Course 1", credits: "3", grade: "A" },
    { id: 2, name: "Course 2", credits: "3", grade: "B+" },
    { id: 3, name: "Course 3", credits: "4", grade: "A-" },
  ]);

  const totals = courses.reduce(
    (acc, row) => {
      const cr = Math.max(0, Number(row.credits) || 0);
      const pts = GRADE_POINTS[row.grade] ?? 0;
      acc.credits += cr;
      acc.points += cr * pts;
      return acc;
    },
    { credits: 0, points: 0 }
  );

  const gpa = totals.credits > 0 ? totals.points / totals.credits : 0;

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="space-y-2.5">
        <div
          aria-hidden="true"
          className="hidden sm:grid sm:grid-cols-[1fr_100px_110px_40px] gap-2.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]"
        >
          <span>Course Name</span>
          <span>Credits</span>
          <span>Grade / GPA</span>
          <span />
        </div>
        {courses.map((row, idx) => (
          <div
            key={row.id}
            className="grid gap-2.5 sm:grid-cols-[1fr_100px_110px_40px] items-center"
          >
            <input
              type="text"
              value={row.name}
              onChange={(e) =>
                setCourses((prev) =>
                  prev.map((c, i) => (i === idx ? { ...c, name: e.target.value } : c))
                )
              }
              placeholder={`Course ${idx + 1}`}
              aria-label="Course name"
              className="h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
            <input
              type="number"
              min={0}
              step="0.5"
              value={row.credits}
              onChange={(e) =>
                setCourses((prev) =>
                  prev.map((c, i) =>
                    i === idx ? { ...c, credits: e.target.value } : c
                  )
                )
              }
              aria-label="Credits"
              placeholder="Credits"
              className="h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
            <select
              value={row.grade}
              onChange={(e) =>
                setCourses((prev) =>
                  prev.map((c, i) =>
                    i === idx ? { ...c, grade: e.target.value } : c
                  )
                )
              }
              aria-label="Grade"
              className="h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            >
              {Object.entries(GRADE_POINTS).map(([g, pt]) => (
                <option key={g} value={g}>
                  {g} ({pt.toFixed(1)})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() =>
                setCourses((prev) => prev.filter((_, i) => i !== idx))
              }
              disabled={courses.length <= 1}
              aria-label="Remove course"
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
          setCourses((prev) => [
            ...prev,
            {
              id: Date.now(),
              name: `Course ${prev.length + 1}`,
              credits: "3",
              grade: "B",
            },
          ])
        }
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Add Course
      </Button>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] p-4">
          <p className="text-xs font-medium text-[var(--accent-primary)]">
            Semester GPA
          </p>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {gpa.toFixed(2)}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Total Credits</p>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {totals.credits}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Quality Points</p>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {totals.points.toFixed(1)}
          </p>
        </div>
      </div>
    </div>
  );
}
