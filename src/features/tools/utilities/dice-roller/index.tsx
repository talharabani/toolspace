"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Dices, Maximize2, Minimize2, RotateCcw } from "lucide-react";

type DiceSides = 4 | 6 | 8 | 10 | 12 | 20 | 100;

const DICE_TYPES: DiceSides[] = [4, 6, 8, 10, 12, 20, 100];

const PIP_POSITIONS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function D6Face({ value, rolling }: { value: number; rolling: boolean }) {
  const pips = PIP_POSITIONS[value] ?? [4];
  return (
    <div
      className={`grid h-16 w-16 grid-cols-3 grid-rows-3 gap-1.5 rounded-2xl border border-white/20 bg-white p-2.5 shadow-lg transition-transform duration-150 ${
        rolling ? "scale-95 rotate-12" : "scale-100 rotate-0"
      }`}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <span
          key={i}
          className={`h-full w-full rounded-full ${
            pips.includes(i) ? "bg-[#111111]" : "bg-transparent"
          }`}
        />
      ))}
    </div>
  );
}

export default function DiceRollerModule() {
  const [sides, setSides] = useState<DiceSides>(6);
  const [diceCount, setDiceCount] = useState<number>(1);
  const [results, setResults] = useState<number[]>([6]);
  const [rolling, setRolling] = useState(false);
  const [history, setHistory] = useState<
    Array<{ id: number; total: number; dice: number[]; sides: DiceSides }>
  >([]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const rollDice = useCallback(() => {
    if (rolling) return;
    setRolling(true);

    let ticks = 0;
    const interval = setInterval(() => {
      ticks += 1;
      const temp = Array.from(
        { length: diceCount },
        () => Math.floor(Math.random() * sides) + 1
      );
      setResults(temp);

      if (ticks >= 7) {
        clearInterval(interval);
        const finalRolls = Array.from(
          { length: diceCount },
          () => Math.floor(Math.random() * sides) + 1
        );
        setResults(finalRolls);
        setRolling(false);
        const total = finalRolls.reduce((a, b) => a + b, 0);
        setHistory((prev) => [
          { id: Date.now(), total, dice: finalRolls, sides },
          ...prev.slice(0, 9),
        ]);
      }
    }, 55);
  }, [diceCount, sides, rolling]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "SELECT" ||
          target.tagName === "TEXTAREA")
      ) {
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        rollDice();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [rollDice]);

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  }

  const total = results.reduce((a, b) => a + b, 0);

  return (
    <div
      ref={containerRef}
      className={`space-y-5 ${
        isFullscreen
          ? "fixed inset-0 z-50 flex flex-col justify-center bg-[#0e0e0e] p-6 sm:p-10 text-white"
          : ""
      }`}
    >
      {/* Dice Config Bar */}
      {!isFullscreen && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {DICE_TYPES.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setSides(d);
                  setResults(Array.from({ length: diceCount }, () => d));
                }}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  sides === d
                    ? "bg-[#111111] text-white"
                    : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                D{d}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="font-medium text-[var(--text-secondary)]">
              Number of Dice:
            </span>
            <select
              aria-label="Number of dice"
              value={diceCount}
              onChange={(e) => {
                const count = Number(e.target.value);
                setDiceCount(count);
                setResults(Array.from({ length: count }, () => sides));
              }}
              className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] focus:outline-none"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Die" : "Dice"}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Big Interactive Dice Stage */}
      <div
        className={`rounded-2xl border p-6 sm:p-10 text-center space-y-6 ${
          isFullscreen
            ? "mx-auto w-full max-w-3xl border-white/15 bg-[#161616] text-white"
            : "border-[#222222] bg-[#111111] text-white shadow-lg"
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
            {diceCount}× D{sides} Dice Roller
          </span>
          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen dice"}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 cursor-pointer"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                Exit Fullscreen
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                Fullscreen
              </>
            )}
          </button>
        </div>

        {/* Clickable Big Number & Dice Visual */}
        <button
          type="button"
          onClick={rollDice}
          className="w-full py-4 space-y-5 cursor-pointer select-none focus:outline-none"
        >
          <div
            className={`font-mono font-extrabold tracking-tight tabular-nums text-white transition-transform duration-150 ${
              isFullscreen ? "text-8xl sm:text-9xl" : "text-7xl sm:text-8xl"
            } ${rolling ? "scale-95 opacity-75" : "scale-100 opacity-100"}`}
          >
            {total}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {results.map((val, idx) =>
              sides === 6 ? (
                <D6Face key={idx} value={val} rolling={rolling} />
              ) : (
                <div
                  key={idx}
                  className={`flex h-14 min-w-[3.5rem] items-center justify-center rounded-2xl border border-white/20 bg-white px-3 font-mono text-2xl font-extrabold text-[#111111] shadow transition-transform duration-150 ${
                    rolling ? "scale-90 rotate-6" : "scale-100 rotate-0"
                  }`}
                >
                  {val}
                </div>
              )
            )}
          </div>

          <p className="text-xs text-white/55">
            Click anywhere above or press Space to roll
          </p>
        </button>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={rollDice}
            disabled={rolling}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-8 py-3 text-sm font-bold text-[#111111] transition-transform active:scale-95 hover:bg-[#e5e5e2] cursor-pointer"
          >
            <Dices className="h-4 w-4" aria-hidden="true" />
            {rolling ? "Rolling..." : "Roll Dice"}
          </button>

          {history.length > 0 && !isFullscreen && (
            <button
              type="button"
              onClick={() => setHistory([])}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Clear History
            </button>
          )}
        </div>
      </div>

      {/* Roll History */}
      {history.length > 0 && !isFullscreen && (
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Recent Rolls
          </h3>
          <div className="flex flex-wrap gap-2">
            {history.map((item) => (
              <span
                key={item.id}
                className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
              >
                <strong>{item.total}</strong>{" "}
                <span className="text-[var(--text-secondary)]">
                  ({item.dice.join(" + ")} • D{item.sides})
                </span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
