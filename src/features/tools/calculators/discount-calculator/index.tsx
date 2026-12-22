"use client";

import { useState } from "react";

export default function DiscountCalculatorModule() {
  const [price, setPrice] = useState("100");
  const [discount, setDiscount] = useState("20");
  const [extraDiscount, setExtraDiscount] = useState("0");
  const [taxRate, setTaxRate] = useState("0");

  const p = Math.max(0, Number(price) || 0);
  const d1 = Math.min(100, Math.max(0, Number(discount) || 0));
  const d2 = Math.min(100, Math.max(0, Number(extraDiscount) || 0));
  const tax = Math.max(0, Number(taxRate) || 0);

  const afterFirst = p * (1 - d1 / 100);
  const afterSecond = afterFirst * (1 - d2 / 100);
  const totalSavings = p - afterSecond;
  const taxAmount = afterSecond * (tax / 100);
  const finalTotal = afterSecond + taxAmount;

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Original Price
          </label>
          <input
            type="number"
            min={0}
            step="any"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Discount (%)
          </label>
          <input
            type="number"
            min={0}
            max={100}
            step="any"
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Extra Discount (%)
          </label>
          <input
            type="number"
            min={0}
            max={100}
            step="any"
            value={extraDiscount}
            onChange={(e) => setExtraDiscount(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Sales Tax (%)
          </label>
          <input
            type="number"
            min={0}
            step="any"
            value={taxRate}
            onChange={(e) => setTaxRate(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] p-4">
          <p className="text-xs text-[var(--accent-primary)] font-medium">Final Price</p>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {finalTotal.toFixed(2)}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
          <p className="text-xs text-[var(--text-muted)]">You Save</p>
          <p className="mt-1 text-2xl font-bold text-[var(--status-success)]">
            {totalSavings.toFixed(2)}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Tax Included</p>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {taxAmount.toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  );
}
