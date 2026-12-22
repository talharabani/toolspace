"use client";

import { useMemo, useState } from "react";
import { Alert } from "@/components/ui/Primitives";

function calculateExactAge(birth: Date, target: Date) {
  if (target < birth) {
    return null;
  }

  let years = target.getFullYear() - birth.getFullYear();
  let months = target.getMonth() - birth.getMonth();
  let days = target.getDate() - birth.getDate();

  if (days < 0) {
    const prevMonthLastDay = new Date(
      target.getFullYear(),
      target.getMonth(),
      0
    ).getDate();
    days += prevMonthLastDay;
    months -= 1;
  }

  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const diffMs = target.getTime() - birth.getTime();
  const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const totalWeeks = Math.floor(totalDays / 7);
  const totalMonths = years * 12 + months;
  const totalHours = totalDays * 24;

  // Next birthday from target date
  let nextBday = new Date(
    target.getFullYear(),
    birth.getMonth(),
    birth.getDate()
  );
  if (nextBday <= target) {
    nextBday = new Date(
      target.getFullYear() + 1,
      birth.getMonth(),
      birth.getDate()
    );
  }
  const daysUntilBirthday = Math.ceil(
    (nextBday.getTime() - target.getTime()) / (1000 * 60 * 60 * 24)
  );

  const dayOfWeekBorn = birth.toLocaleDateString("en-US", { weekday: "long" });

  return {
    years,
    months,
    days,
    totalMonths,
    totalWeeks,
    totalDays,
    totalHours,
    daysUntilBirthday,
    dayOfWeekBorn,
  };
}

export default function AgeCalculatorModule() {
  const [dob, setDob] = useState("1998-06-15");
  const [asOf, setAsOf] = useState("2026-12-22");

  const result = useMemo(() => {
    if (!dob || !asOf) return null;
    const birthDate = new Date(`${dob}T00:00:00`);
    const targetDate = new Date(`${asOf}T00:00:00`);
    if (Number.isNaN(birthDate.getTime()) || Number.isNaN(targetDate.getTime())) {
      return null;
    }
    return calculateExactAge(birthDate, targetDate);
  }, [dob, asOf]);

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="age-dob"
            className="block text-sm font-medium text-[var(--text-primary)]"
          >
            Date of Birth
          </label>
          <input
            id="age-dob"
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
          />
        </div>
        <div>
          <label
            htmlFor="age-as-of"
            className="block text-sm font-medium text-[var(--text-primary)]"
          >
            Calculate Age As Of
          </label>
          <input
            id="age-as-of"
            type="date"
            value={asOf}
            onChange={(e) => setAsOf(e.target.value)}
            className="mt-1.5 h-11 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
          />
        </div>
      </div>

      {!result ? (
        <Alert variant="warning">
          Enter valid dates where the target date is on or after the date of birth.
        </Alert>
      ) : (
        <div className="space-y-4">
          <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
              Exact Age
            </p>
            <p className="mt-1 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
              {result.years} years, {result.months} months, {result.days} days
            </p>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Born on a {result.dayOfWeekBorn} &middot; {result.daysUntilBirthday}{" "}
              days until next birthday
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            {[
              { label: "Total Months", value: result.totalMonths.toLocaleString() },
              { label: "Total Weeks", value: result.totalWeeks.toLocaleString() },
              { label: "Total Days", value: result.totalDays.toLocaleString() },
              { label: "Total Hours", value: result.totalHours.toLocaleString() },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5"
              >
                <p className="text-xs text-[var(--text-muted)]">{stat.label}</p>
                <p className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
