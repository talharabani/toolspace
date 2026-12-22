"use client";

import { useMemo, useState } from "react";

const ACTIVITY_LEVELS = [
  { label: "Sedentary (little or no exercise)", factor: 1.2 },
  { label: "Lightly active (1–3 days/week)", factor: 1.375 },
  { label: "Moderately active (3–5 days/week)", factor: 1.55 },
  { label: "Very active (6–7 days/week)", factor: 1.725 },
  { label: "Extra active (physical job / twice daily)", factor: 1.9 },
];

export default function CalorieCalculatorModule() {
  const [gender, setGender] = useState<"male" | "female">("male");
  const [age, setAge] = useState("28");
  const [weightKg, setWeightKg] = useState("72");
  const [heightCm, setHeightCm] = useState("175");
  const [activityIdx, setActivityIdx] = useState(2);

  const result = useMemo(() => {
    const a = Number(age);
    const w = Number(weightKg);
    const h = Number(heightCm);
    if (a <= 0 || w <= 0 || h <= 0 || !Number.isFinite(a + w + h)) return null;

    // Mifflin-St Jeor Equation
    const bmr =
      10 * w + 6.25 * h - 5 * a + (gender === "male" ? 5 : -161);
    const maintenance = Math.round(bmr * ACTIVITY_LEVELS[activityIdx].factor);

    return {
      bmr: Math.round(bmr),
      maintenance,
      mildLoss: Math.max(1200, maintenance - 250),
      weightLoss: Math.max(1200, maintenance - 500),
      weightGain: maintenance + 500,
    };
  }, [gender, age, weightKg, heightCm, activityIdx]);

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Sex
          </label>
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value as "male" | "female")}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Age (years)
          </label>
          <input
            type="number"
            min={10}
            max={120}
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Weight (kg)
          </label>
          <input
            type="number"
            min={20}
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Height (cm)
          </label>
          <input
            type="number"
            min={80}
            value={heightCm}
            onChange={(e) => setHeightCm(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[var(--text-secondary)]">
          Activity Level
        </label>
        <select
          value={activityIdx}
          onChange={(e) => setActivityIdx(Number(e.target.value))}
          className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
        >
          {ACTIVITY_LEVELS.map((lvl, idx) => (
            <option key={lvl.label} value={idx}>
              {lvl.label}
            </option>
          ))}
        </select>
      </div>

      {result && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] p-4">
            <p className="text-xs font-medium text-[var(--accent-primary)]">
              Maintain Weight
            </p>
            <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
              {result.maintenance.toLocaleString()} kcal
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              BMR: {result.bmr.toLocaleString()} kcal/day
            </p>
          </div>
          <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
            <p className="text-xs text-[var(--text-muted)]">Mild Weight Loss</p>
            <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
              {result.mildLoss.toLocaleString()} kcal
            </p>
          </div>
          <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
            <p className="text-xs text-[var(--text-muted)]">Weight Loss (-0.5 kg/wk)</p>
            <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
              {result.weightLoss.toLocaleString()} kcal
            </p>
          </div>
          <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
            <p className="text-xs text-[var(--text-muted)]">Weight Gain (+0.5 kg/wk)</p>
            <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
              {result.weightGain.toLocaleString()} kcal
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
