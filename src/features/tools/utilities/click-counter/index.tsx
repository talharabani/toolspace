"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2, Minus, Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

const STORAGE_KEY = "omnitools_click_counter_v1";

export default function ClickCounterModule() {
  const [count, setCount] = useState(0);
  const [step, setStep] = useState(1);
  const [goal, setGoal] = useState<string>("100");
  const [label, setLabel] = useState("Daily Tally");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          count?: number;
          step?: number;
          goal?: string;
          label?: string;
        };
        if (typeof parsed.count === "number") setCount(parsed.count);
        if (typeof parsed.step === "number") setStep(parsed.step);
        if (typeof parsed.goal === "string") setGoal(parsed.goal);
        if (typeof parsed.label === "string") setLabel(parsed.label);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ count, step, goal, label })
      );
    } catch {
      // ignore
    }
  }, [count, step, goal, label]);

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
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        setCount((c) => c + step);
      } else if (e.code === "ArrowDown") {
        e.preventDefault();
        setCount((c) => Math.max(0, c - step));
      } else if (e.key.toLowerCase() === "r") {
        setCount(0);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [step]);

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

  const parsedGoal = Number(goal);
  const hasGoal = Number.isFinite(parsedGoal) && parsedGoal > 0;
  const progress = hasGoal
    ? Math.min(100, Math.round((count / parsedGoal) * 100))
    : 0;

  return (
    <div
      ref={containerRef}
      className={`space-y-5 ${
        isFullscreen
          ? "fixed inset-0 z-50 flex flex-col justify-center bg-[#0e0e0e] p-6 sm:p-10 text-white"
          : ""
      }`}
    >
      {/* Controls Bar */}
      {!isFullscreen && (
        <div className="grid gap-3 sm:grid-cols-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
          <label className="space-y-1 text-xs font-medium text-[var(--text-secondary)]">
            <span>Counter Label</span>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="h-9 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:outline-none"
            />
          </label>
          <label className="space-y-1 text-xs font-medium text-[var(--text-secondary)]">
            <span>Step Size</span>
            <select
              value={step}
              onChange={(e) => setStep(Number(e.target.value))}
              className="h-9 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:outline-none"
            >
              <option value={1}>+1 per click</option>
              <option value={2}>+2 per click</option>
              <option value={5}>+5 per click</option>
              <option value={10}>+10 per click</option>
              <option value={100}>+100 per click</option>
            </select>
          </label>
          <label className="space-y-1 text-xs font-medium text-[var(--text-secondary)]">
            <span>Target Goal (Optional)</span>
            <input
              type="number"
              min={0}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g. 100"
              className="h-9 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] focus:outline-none"
            />
          </label>
        </div>
      )}

      {/* Main Counter Display */}
      <div
        className={`rounded-2xl border p-6 sm:p-10 text-center space-y-6 ${
          isFullscreen
            ? "mx-auto w-full max-w-2xl border-white/15 bg-[#161616] text-white"
            : "border-[#222222] bg-[#111111] text-white shadow-lg"
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-white/65">
            {label || "Counter"}
          </span>
          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen counter"}
            className="rounded-lg border border-white/15 bg-white/10 p-2 text-white transition-colors hover:bg-white/20 cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setCount((c) => c + step)}
          aria-label="Increment counter"
          className="w-full py-4 cursor-pointer select-none focus:outline-none"
        >
          <span className="block font-mono text-7xl sm:text-8xl font-extrabold tracking-tight tabular-nums text-white">
            {count.toLocaleString()}
          </span>
          <span className="mt-2 block text-xs text-white/50">
            Click number or press Space to +{step}
          </span>
        </button>

        {hasGoal && (
          <div className="mx-auto max-w-md space-y-1.5">
            <div className="flex justify-between text-xs text-white/70">
              <span>Goal: {parsedGoal.toLocaleString()}</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-white transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setCount((c) => Math.max(0, c - step))}
            className="border-white/20 bg-white/10 text-white hover:bg-white/20"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />-{step}
          </Button>
          <button
            type="button"
            onClick={() => setCount((c) => c + step)}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3 text-sm font-bold text-[#111111] transition-transform active:scale-95 hover:bg-[#e5e5e2] cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Count (+{step})
          </button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setCount(0)}
            className="border-white/20 bg-white/10 text-white hover:bg-white/20"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset
          </Button>
        </div>
      </div>
    </div>
  );
}
