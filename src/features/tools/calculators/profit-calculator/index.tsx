"use client";

import { useState } from "react";

export default function ProfitCalculatorModule() {
  const [cost, setCost] = useState("45");
  const [sellingPrice, setSellingPrice] = useState("75");
  const [quantity, setQuantity] = useState("10");
  const [expenses, setExpenses] = useState("50");

  const unitCost = Math.max(0, Number(cost) || 0);
  const unitPrice = Math.max(0, Number(sellingPrice) || 0);
  const qty = Math.max(1, Number(quantity) || 1);
  const extraExp = Math.max(0, Number(expenses) || 0);

  const revenue = unitPrice * qty;
  const totalCost = unitCost * qty + extraExp;
  const netProfit = revenue - totalCost;
  const marginPct = revenue > 0 ? (netProfit / revenue) * 100 : 0;
  const markupPct = totalCost > 0 ? (netProfit / totalCost) * 100 : 0;

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Cost per Unit
          </label>
          <input
            type="number"
            min={0}
            step="any"
            value={cost}
            onChange={(e) => setCost(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Selling Price per Unit
          </label>
          <input
            type="number"
            min={0}
            step="any"
            value={sellingPrice}
            onChange={(e) => setSellingPrice(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Quantity
          </label>
          <input
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Extra Expenses / Fees
          </label>
          <input
            type="number"
            min={0}
            step="any"
            value={expenses}
            onChange={(e) => setExpenses(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] p-4">
          <p className="text-xs font-medium text-[var(--accent-primary)]">Net Profit</p>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {netProfit.toFixed(2)}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Total Revenue</p>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {revenue.toFixed(2)}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Profit Margin</p>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {marginPct.toFixed(2)}%
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Markup / ROI</p>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {markupPct.toFixed(2)}%
          </p>
        </div>
      </div>
    </div>
  );
}
