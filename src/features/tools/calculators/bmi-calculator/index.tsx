"use client";

import { useMemo, useState } from "react";

export default function BmiCalculatorModule() {
  const [unit, setUnit] = useState<"metric" | "imperial">("metric");
  const [weightKg, setWeightKg] = useState("70");
  const [heightCm, setHeightCm] = useState("175");
  const [weightLb, setWeightLb] = useState("154");
  const [heightFt, setHeightFt] = useState("5");
  const [heightIn, setHeightIn] = useState("9");

  const stats = useMemo(() => {
    let meters = 0;
    let kg = 0;
    if (unit === "metric") {
      kg = Number(weightKg);
      meters = Number(heightCm) / 100;
    } else {
      kg = Number(weightLb) * 0.45359237;
      const totalInches = Number(heightFt) * 12 + Number(heightIn);
      meters = totalInches * 0.0254;
    }

    if (!Number.isFinite(kg) || !Number.isFinite(meters) || kg <= 0 || meters <= 0) {
      return null;
    }

    const bmi = kg / (meters * meters);
    let category = "Normal weight";
    if (bmi < 18.5) category = "Underweight";
    else if (bmi < 25) category = "Normal weight";
    else if (bmi < 30) category = "Overweight";
    else category = "Obesity";

    const minHealthyKg = 18.5 * meters * meters;
    const maxHealthyKg = 24.9 * meters * meters;

    return {
      bmi: bmi.toFixed(1),
      bmiNum: bmi,
      category,
      healthyRange:
        unit === "metric"
          ? `${minHealthyKg.toFixed(1)} – ${maxHealthyKg.toFixed(1)} kg`
          : `${(minHealthyKg / 0.45359237).toFixed(1)} – ${(
              maxHealthyKg / 0.45359237
            ).toFixed(1)} lb`,
    };
  }, [unit, weightKg, heightCm, weightLb, heightFt, heightIn]);

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="flex gap-2">
        {(["metric", "imperial"] as const).map((u) => (
          <button
            key={u}
            type="button"
            onClick={() => setUnit(u)}
            className={`rounded-md px-3.5 py-1.5 text-sm font-medium cursor-pointer ${
              unit === u
                ? "bg-[var(--accent-primary)] text-white"
                : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
            }`}
          >
            {u === "metric" ? "Metric (kg / cm)" : "Imperial (lb / ft, in)"}
          </button>
        ))}
      </div>

      {unit === "metric" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Weight (kg)
            </label>
            <input
              type="number"
              min={1}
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
              min={1}
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Weight (lb)
            </label>
            <input
              type="number"
              min={1}
              value={weightLb}
              onChange={(e) => setWeightLb(e.target.value)}
              className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Height (ft)
            </label>
            <input
              type="number"
              min={1}
              value={heightFt}
              onChange={(e) => setHeightFt(e.target.value)}
              className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Height (in)
            </label>
            <input
              type="number"
              min={0}
              max={11}
              value={heightIn}
              onChange={(e) => setHeightIn(e.target.value)}
              className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
        </div>
      )}

      {stats && (
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] p-5 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
            Your BMI Result
          </p>
          <p className="text-3xl font-bold text-[var(--text-primary)]">
            {stats.bmi}{" "}
            <span className="text-base font-semibold text-[var(--text-secondary)]">
              ({stats.category})
            </span>
          </p>
          <p className="text-sm text-[var(--text-secondary)]">
            Healthy weight range for your height: <strong>{stats.healthyRange}</strong>
          </p>
        </div>
      )}
    </div>
  );
}
