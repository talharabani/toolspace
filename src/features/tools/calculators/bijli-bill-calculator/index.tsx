"use client";

import { useMemo, useState } from "react";
import { Alert } from "@/components/ui/Primitives";

interface SlabLine {
  label: string;
  units: number;
  rate: number;
  amount: number;
}

export default function BijliBillCalculatorModule() {
  const [disco, setDisco] = useState("LESCO");
  const [units, setUnits] = useState(240);
  const [peakUnits, setPeakUnits] = useState(0);
  const [fpaRate, setFpaRate] = useState(2.5);
  const [includeTvFee, setIncludeTvFee] = useState(true);

  const calc = useMemo(() => {
    const u = Math.max(0, Math.round(units));
    const peak = Math.min(u, Math.max(0, Math.round(peakUnits)));
    const offPeak = u - peak;

    const isProtected = u <= 200;
    const slabs: SlabLine[] = [];
    let energyCost = 0;

    if (isProtected) {
      if (u <= 100) {
        const amt = u * 10.54;
        slabs.push({ label: "Protected 1–100 units", units: u, rate: 10.54, amount: amt });
        energyCost = amt;
      } else {
        const a1 = 100 * 10.54;
        const rem = u - 100;
        const a2 = rem * 13.01;
        slabs.push({ label: "Protected 1–100 units", units: 100, rate: 10.54, amount: a1 });
        slabs.push({ label: "Protected 101–200 units", units: rem, rate: 13.01, amount: a2 });
        energyCost = a1 + a2;
      }
    } else if (peak > 0) {
      const aOff = offPeak * 41.68;
      const aPeak = peak * 48.0;
      slabs.push({ label: "Off-Peak Units (ToU)", units: offPeak, rate: 41.68, amount: aOff });
      slabs.push({ label: "Peak Hours Units (ToU)", units: peak, rate: 48.0, amount: aPeak });
      energyCost = aOff + aPeak;
    } else {
      const brackets = [
        { max: 100, rate: 23.59, label: "Unprotected 1–100" },
        { max: 200, rate: 30.07, label: "Unprotected 101–200" },
        { max: 300, rate: 34.26, label: "Slab 201–300" },
        { max: 400, rate: 39.15, label: "Slab 301–400" },
        { max: 500, rate: 41.36, label: "Slab 401–500" },
        { max: 600, rate: 42.78, label: "Slab 501–600" },
        { max: 700, rate: 43.92, label: "Slab 601–700" },
        { max: Infinity, rate: 48.84, label: "Slab 700+" },
      ];
      let prev = 0;
      for (const b of brackets) {
        if (u <= prev) break;
        const slice = Math.min(u, b.max) - prev;
        const amt = slice * b.rate;
        slabs.push({ label: b.label, units: slice, rate: b.rate, amount: amt });
        energyCost += amt;
        prev = b.max;
      }
    }

    const fpa = u * Math.max(0, fpaRate);
    const fcSurcharge = u * 3.23;
    const electricityDuty = energyCost * 0.015;
    const tvFee = includeTvFee ? 35 : 0;
    const fixedCharge = u > 300 ? 1000 : u > 200 ? 400 : 0;
    const subTotal = energyCost + fpa + fcSurcharge + fixedCharge;
    const gst = subTotal * 0.18;
    const total = subTotal + electricityDuty + tvFee + gst;

    return {
      isProtected,
      slabs,
      energyCost,
      fpa,
      fcSurcharge,
      fixedCharge,
      electricityDuty,
      tvFee,
      gst,
      total,
    };
  }, [units, peakUnits, fpaRate, includeTvFee]);

  const pkr = (n: number) => `Rs. ${Math.round(n).toLocaleString("en-US")}`;

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Electricity Provider
          </label>
          <select
            value={disco}
            onChange={(e) => setDisco(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            {["LESCO", "IESCO", "MEPCO", "FESCO", "GEPCO", "PESCO", "K-Electric"].map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Total Units Consumed (kWh)
          </label>
          <input
            type="number"
            min={0}
            value={units}
            onChange={(e) => setUnits(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Peak Units (ToU Meter, optional)
          </label>
          <input
            type="number"
            min={0}
            value={peakUnits}
            onChange={(e) => setPeakUnits(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            FPA / QTA Rate (Rs./unit)
          </label>
          <input
            type="number"
            min={0}
            step="0.25"
            value={fpaRate}
            onChange={(e) => setFpaRate(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)] cursor-pointer">
        <input
          type="checkbox"
          checked={includeTvFee}
          onChange={(e) => setIncludeTvFee(e.target.checked)}
        />
        <span>Include PTV Fee (Rs. 35)</span>
      </label>

      {!calc.isProtected && (
        <Alert variant="warning">
          {units} units crossed the 200-unit Protected limit, placing this {disco} bill in the higher Unprotected tariff category.
        </Alert>
      )}

      <div className="overflow-x-auto rounded-lg border border-[var(--border-default)]">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
            <tr>
              <th className="px-3.5 py-2.5 font-medium">Slab / Charge</th>
              <th className="px-3.5 py-2.5 font-medium">Units</th>
              <th className="px-3.5 py-2.5 font-medium">Rate</th>
              <th className="px-3.5 py-2.5 font-medium text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-default)]">
            {calc.slabs.map((s) => (
              <tr key={s.label}>
                <td className="px-3.5 py-2 text-[var(--text-primary)]">{s.label}</td>
                <td className="px-3.5 py-2">{s.units}</td>
                <td className="px-3.5 py-2">Rs. {s.rate.toFixed(2)}</td>
                <td className="px-3.5 py-2 text-right font-medium">{pkr(s.amount)}</td>
              </tr>
            ))}
            <tr>
              <td colSpan={3} className="px-3.5 py-2 text-[var(--text-secondary)]">
                FPA / QTA + FC Surcharge + Fixed Charges
              </td>
              <td className="px-3.5 py-2 text-right">
                {pkr(calc.fpa + calc.fcSurcharge + calc.fixedCharge)}
              </td>
            </tr>
            <tr>
              <td colSpan={3} className="px-3.5 py-2 text-[var(--text-secondary)]">
                GST (18%) + Electricity Duty (1.5%) + PTV Fee
              </td>
              <td className="px-3.5 py-2 text-right">
                {pkr(calc.gst + calc.electricityDuty + calc.tvFee)}
              </td>
            </tr>
            <tr className="bg-[var(--bg-accent-soft)] font-bold">
              <td colSpan={3} className="px-3.5 py-3 text-[var(--text-primary)]">
                Estimated Total {disco} Bill
              </td>
              <td className="px-3.5 py-3 text-right text-base text-[var(--accent-primary)]">
                {pkr(calc.total)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
