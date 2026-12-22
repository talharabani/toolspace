"use client";

import { useState } from "react";
import { Shuffle } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";

export default function RandomNamePickerModule() {
  const [namesInput, setNamesInput] = useState("Ali\nSara\nOmar\nZainab\nHassan");
  const [winnerCount, setWinnerCount] = useState(1);
  const [removePicked, setRemovePicked] = useState(false);
  const [winners, setWinners] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  function handlePick() {
    setError(null);
    const pool = namesInput
      .split(/\r?\n/)
      .map((n) => n.trim())
      .filter(Boolean);

    if (pool.length === 0) {
      setError("Add at least one name to the list.");
      return;
    }

    const pickCount = Math.min(pool.length, Math.max(1, winnerCount));
    const shuffled = [...pool];
    const rand = new Uint32Array(shuffled.length);
    crypto.getRandomValues(rand);

    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = rand[i] % (i + 1);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const picked = shuffled.slice(0, pickCount);
    setWinners(picked);

    if (removePicked) {
      const remaining = pool.filter((name) => !picked.includes(name));
      setNamesInput(remaining.join("\n"));
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div>
        <label className="block text-xs font-medium text-[var(--text-secondary)]">
          Enter Names (one per line)
        </label>
        <textarea
          rows={6}
          value={namesInput}
          onChange={(e) => setNamesInput(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 text-sm"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <label htmlFor="winner-count" className="text-[var(--text-secondary)]">
              Pick:
            </label>
            <input
              id="winner-count"
              type="number"
              min={1}
              max={50}
              value={winnerCount}
              onChange={(e) => setWinnerCount(Math.max(1, Number(e.target.value) || 1))}
              className="h-9 w-16 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2 text-sm"
            />
          </div>

          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={removePicked}
              onChange={(e) => setRemovePicked(e.target.checked)}
            />
            <span>Remove picked name(s) from list</span>
          </label>
        </div>

        <Button type="button" onClick={handlePick}>
          <Shuffle className="h-4 w-4" aria-hidden="true" />
          Pick Random Winner
        </Button>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {winners.length > 0 && (
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] p-5 text-center space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
            Selected {winners.length === 1 ? "Winner" : "Winners"}
          </p>
          <p className="text-2xl font-bold text-[var(--text-primary)]">
            {winners.join(", ")}
          </p>
        </div>
      )}
    </div>
  );
}
