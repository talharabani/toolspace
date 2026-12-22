"use client";

import { useMemo, useState } from "react";

export default function LoanCalculatorModule() {
  const [amount, setAmount] = useState("25000");
  const [rate, setRate] = useState("6.5");
  const [years, setYears] = useState("5");

  const result = useMemo(() => {
    const P = Number(amount);
    const annualRate = Number(rate);
    const months = Math.round(Number(years) * 12);

    if (
      !Number.isFinite(P) ||
      !Number.isFinite(annualRate) ||
      !Number.isFinite(months) ||
      P <= 0 ||
      months <= 0 ||
      annualRate < 0
    ) {
      return null;
    }

    const r = annualRate / 100 / 12;
    const monthlyPayment =
      r === 0 ? P / months : (P * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
    const totalPayment = monthlyPayment * months;
    const totalInterest = totalPayment - P;

    const schedule: { month: number; payment: number; principal: number; interest: number; balance: number }[] = [];
    let balance = P;
    for (let m = 1; m <= Math.min(months, 12); m++) {
      const interest = balance * r;
      const principal = monthlyPayment - interest;
      balance = Math.max(0, balance - principal);
      schedule.push({ month: m, payment: monthlyPayment, principal, interest, balance });
    }

    return { monthlyPayment, totalPayment, totalInterest, months, schedule };
  }, [amount, rate, years]);

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Loan Amount
          </label>
          <input
            type="number"
            min={1}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Annual Interest Rate (%)
          </label>
          <input
            type="number"
            min={0}
            step="0.1"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Loan Term (Years)
          </label>
          <input
            type="number"
            min={0.5}
            step="0.5"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
      </div>

      {result && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] p-4">
              <p className="text-xs font-medium text-[var(--accent-primary)]">
                Monthly Payment
              </p>
              <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                {result.monthlyPayment.toFixed(2)}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
              <p className="text-xs text-[var(--text-muted)]">Total Interest</p>
              <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                {result.totalInterest.toFixed(2)}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
              <p className="text-xs text-[var(--text-muted)]">Total Repayment</p>
              <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                {result.totalPayment.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-[var(--border-default)]">
            <table className="min-w-full divide-y divide-[var(--border-default)] text-xs">
              <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                <tr>
                  <th className="px-3 py-2 text-left">Month</th>
                  <th className="px-3 py-2 text-right">Payment</th>
                  <th className="px-3 py-2 text-right">Principal</th>
                  <th className="px-3 py-2 text-right">Interest</th>
                  <th className="px-3 py-2 text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-default)] bg-[var(--bg-canvas)]">
                {result.schedule.map((row) => (
                  <tr key={row.month}>
                    <td className="px-3 py-2">{row.month}</td>
                    <td className="px-3 py-2 text-right">{row.payment.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right">{row.principal.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right">{row.interest.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right">{row.balance.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
