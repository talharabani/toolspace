"use client";

import { useMemo, useState } from "react";
import { Coins, RotateCcw } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";

const GRAMS_PER_TOLA = 11.664;
const NISAB_GOLD_GRAMS = 87.48; // 7.5 tola
const NISAB_SILVER_GRAMS = 612.36; // 52.5 tola

const PURITY_FACTOR: Record<string, number> = {
  "24K": 1,
  "22K": 22 / 24,
  "21K": 21 / 24,
  "18K": 18 / 24,
};

export default function GoldZakatCalculatorModule() {
  const [currency, setCurrency] = useState("PKR");
  const [goldRatePerTola, setGoldRatePerTola] = useState(282000);
  const [silverRatePerTola, setSilverRatePerTola] = useState(3350);
  const [goldUnit, setGoldUnit] = useState<"tola" | "gram">("tola");
  const [goldQty, setGoldQty] = useState(10);
  const [purity, setPurity] = useState<"24K" | "22K" | "21K" | "18K">("22K");
  const [silverGrams, setSilverGrams] = useState(0);
  const [cashSavings, setCashSavings] = useState(150000);
  const [investments, setInvestments] = useState(0);
  const [liabilities, setLiabilities] = useState(0);
  const [nisabStandard, setNisabStandard] = useState<"silver" | "gold">("silver");

  const calc = useMemo(() => {
    const ratePerGram24k = goldRatePerTola / GRAMS_PER_TOLA;
    const silverPerGram = silverRatePerTola / GRAMS_PER_TOLA;
    const goldGramsRaw = goldUnit === "tola" ? goldQty * GRAMS_PER_TOLA : goldQty;
    const pureGoldGrams = goldGramsRaw * (PURITY_FACTOR[purity] ?? 1);

    const goldValue = pureGoldGrams * ratePerGram24k;
    const silverValue = Math.max(0, silverGrams) * silverPerGram;
    const totalAssets =
      goldValue +
      silverValue +
      Math.max(0, cashSavings) +
      Math.max(0, investments);
    const netZakatable = Math.max(0, totalAssets - Math.max(0, liabilities));

    const nisabThreshold =
      nisabStandard === "gold"
        ? NISAB_GOLD_GRAMS * ratePerGram24k
        : NISAB_SILVER_GRAMS * silverPerGram;

    const isEligible = netZakatable >= nisabThreshold && netZakatable > 0;
    const zakatPayable = isEligible ? netZakatable * 0.025 : 0;

    return {
      ratePerGram24k,
      pureGoldGrams,
      goldValue,
      silverValue,
      totalAssets,
      netZakatable,
      nisabThreshold,
      isEligible,
      zakatPayable,
    };
  }, [
    goldRatePerTola,
    silverRatePerTola,
    goldUnit,
    goldQty,
    purity,
    silverGrams,
    cashSavings,
    investments,
    liabilities,
    nisabStandard,
  ]);

  const fmt = (n: number) =>
    `${currency} ${Math.round(n).toLocaleString("en-US")}`;

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Currency
          </label>
          <select
            value={currency}
            onChange={(e) => {
              const c = e.target.value;
              setCurrency(c);
              if (c === "USD") {
                setGoldRatePerTola(990);
                setSilverRatePerTola(12);
              } else if (c === "AED" || c === "SAR") {
                setGoldRatePerTola(3650);
                setSilverRatePerTola(44);
              } else {
                setGoldRatePerTola(282000);
                setSilverRatePerTola(3350);
              }
            }}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            <option value="PKR">PKR (Rs.)</option>
            <option value="USD">USD ($)</option>
            <option value="AED">AED</option>
            <option value="SAR">SAR</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            24K Gold Rate per Tola ({currency})
          </label>
          <input
            type="number"
            min={0}
            value={goldRatePerTola}
            onChange={(e) => setGoldRatePerTola(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            1 Gram (24K): {fmt(calc.ratePerGram24k)}
          </p>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Silver Rate per Tola ({currency})
          </label>
          <input
            type="number"
            min={0}
            value={silverRatePerTola}
            onChange={(e) => setSilverRatePerTola(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Gold Weight ({goldUnit === "tola" ? "Tola" : "Grams"})
          </label>
          <div className="mt-1 flex gap-2">
            <input
              type="number"
              min={0}
              step="0.1"
              value={goldQty}
              onChange={(e) => setGoldQty(Math.max(0, Number(e.target.value) || 0))}
              className="h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
            <select
              aria-label="Gold weight unit"
              value={goldUnit}
              onChange={(e) => setGoldUnit(e.target.value as "tola" | "gram")}
              className="h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-xs"
            >
              <option value="tola">Tola</option>
              <option value="gram">Gram</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Gold Purity (Karat)
          </label>
          <select
            value={purity}
            onChange={(e) => setPurity(e.target.value as "24K" | "22K" | "21K" | "18K")}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            <option value="24K">24K (Pure Gold)</option>
            <option value="22K">22K (Jewelry Standard)</option>
            <option value="21K">21K</option>
            <option value="18K">18K</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Silver Weight (Grams)
          </label>
          <input
            type="number"
            min={0}
            value={silverGrams}
            onChange={(e) => setSilverGrams(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Cash &amp; Bank Savings
          </label>
          <input
            type="number"
            min={0}
            value={cashSavings}
            onChange={(e) => setCashSavings(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Investments / Stock
          </label>
          <input
            type="number"
            min={0}
            value={investments}
            onChange={(e) => setInvestments(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Debts / Liabilities
          </label>
          <input
            type="number"
            min={0}
            value={liabilities}
            onChange={(e) => setLiabilities(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Nisab Standard
          </label>
          <select
            value={nisabStandard}
            onChange={(e) => setNisabStandard(e.target.value as "silver" | "gold")}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            <option value="silver">Silver (52.5 Tola — Recommended)</option>
            <option value="gold">Gold (7.5 Tola)</option>
          </select>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5">
          <p className="text-xs text-[var(--text-muted)]">Gold Value ({purity})</p>
          <p className="mt-1 text-base font-bold text-[var(--text-primary)]">{fmt(calc.goldValue)}</p>
        </div>
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5">
          <p className="text-xs text-[var(--text-muted)]">Net Zakatable Wealth</p>
          <p className="mt-1 text-base font-bold text-[var(--text-primary)]">{fmt(calc.netZakatable)}</p>
        </div>
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5">
          <p className="text-xs text-[var(--text-muted)]">Nisab Threshold</p>
          <p className="mt-1 text-base font-bold text-[var(--text-primary)]">{fmt(calc.nisabThreshold)}</p>
        </div>
        <div className="rounded-lg border border-[var(--accent-primary)] bg-[var(--bg-accent-soft)] p-3.5">
          <p className="text-xs font-medium text-[var(--accent-primary)] flex items-center gap-1">
            <Coins className="h-3.5 w-3.5" aria-hidden="true" />
            Zakat Payable (2.5%)
          </p>
          <p className="mt-1 text-lg font-bold text-[var(--text-primary)]">
            {fmt(calc.zakatPayable)}
          </p>
        </div>
      </div>

      <Alert variant={calc.isEligible ? "success" : "info"}>
        {calc.isEligible
          ? `Your net wealth (${fmt(calc.netZakatable)}) meets the ${nisabStandard} Nisab (${fmt(calc.nisabThreshold)}). Estimated annual Zakat due is ${fmt(calc.zakatPayable)}.`
          : `Your net wealth (${fmt(calc.netZakatable)}) is below the ${nisabStandard} Nisab (${fmt(calc.nisabThreshold)}), so Zakat is not obligatory.`}
      </Alert>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => {
          setGoldQty(0);
          setSilverGrams(0);
          setCashSavings(0);
          setInvestments(0);
          setLiabilities(0);
        }}
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        Reset Values
      </Button>
    </div>
  );
}
