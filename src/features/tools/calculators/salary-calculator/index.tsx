"use client";

import { useState } from "react";

type PayPeriod = "hourly" | "daily" | "weekly" | "biweekly" | "monthly" | "annual";

export default function SalaryCalculatorModule() {
  const [amount, setAmount] = useState("35");
  const [period, setPeriod] = useState<PayPeriod>("hourly");
  const [hoursPerWeek, setHoursPerWeek] = useState("40");
  const [daysPerWeek, setDaysPerWeek] = useState("5");
  const [taxRate, setTaxRate] = useState("0");

  const val = Math.max(0, Number(amount) || 0);
  const hpw = Math.max(1, Number(hoursPerWeek) || 40);
  const dpw = Math.max(1, Number(daysPerWeek) || 5);
  const tax = Math.min(90, Math.max(0, Number(taxRate) || 0));

  let annual = 0;
  if (period === "hourly") annual = val * hpw * 52;
  else if (period === "daily") annual = val * dpw * 52;
  else if (period === "weekly") annual = val * 52;
  else if (period === "biweekly") annual = val * 26;
  else if (period === "monthly") annual = val * 12;
  else annual = val;

  const netFactor = 1 - tax / 100;
  const netAnnual = annual * netFactor;

  const rows = [
    { label: "Hourly", gross: annual / (hpw * 52), net: netAnnual / (hpw * 52) },
    { label: "Daily", gross: annual / (dpw * 52), net: netAnnual / (dpw * 52) },
    { label: "Weekly", gross: annual / 52, net: netAnnual / 52 },
    { label: "Bi-Weekly", gross: annual / 26, net: netAnnual / 26 },
    { label: "Monthly", gross: annual / 12, net: netAnnual / 12 },
    { label: "Annual", gross: annual, net: netAnnual },
  ];

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Pay Amount
          </label>
          <input
            type="number"
            min={0}
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Pay Frequency
          </label>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as PayPeriod)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            <option value="hourly">Hourly</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="biweekly">Bi-Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="annual">Annual</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Hours / Week
          </label>
          <input
            type="number"
            min={1}
            max={168}
            value={hoursPerWeek}
            onChange={(e) => setHoursPerWeek(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Days / Week
          </label>
          <input
            type="number"
            min={1}
            max={7}
            value={daysPerWeek}
            onChange={(e) => setDaysPerWeek(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Tax / Deductions (%)
          </label>
          <input
            type="number"
            min={0}
            max={90}
            step="0.5"
            value={taxRate}
            onChange={(e) => setTaxRate(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[var(--border-default)]">
        <table className="min-w-full divide-y divide-[var(--border-default)] text-sm">
          <thead className="bg-[var(--bg-subtle)] text-xs text-[var(--text-secondary)]">
            <tr>
              <th className="px-4 py-2.5 text-left">Period</th>
              <th className="px-4 py-2.5 text-right">Gross Pay</th>
              <th className="px-4 py-2.5 text-right">Net Pay (After Tax)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-default)] bg-[var(--bg-canvas)]">
            {rows.map((r) => (
              <tr key={r.label}>
                <td className="px-4 py-2.5 font-medium text-[var(--text-primary)]">
                  {r.label}
                </td>
                <td className="px-4 py-2.5 text-right font-mono">
                  {r.gross.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </td>
                <td className="px-4 py-2.5 text-right font-mono font-semibold text-[var(--accent-primary)]">
                  {r.net.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
