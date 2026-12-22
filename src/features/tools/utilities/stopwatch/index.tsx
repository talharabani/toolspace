"use client";

import { useEffect, useRef, useState } from "react";
import { Flag, Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

function formatMs(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  const centis = Math.floor((ms % 1000) / 10);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${String(
    centis
  ).padStart(2, "0")}`;
}

export default function StopwatchModule() {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState<{ lap: number; total: number; split: number }[]>([]);
  const startRef = useRef<number>(0);

  useEffect(() => {
    if (!isRunning) return;
    startRef.current = performance.now() - elapsedMs;
    const id = setInterval(() => {
      setElapsedMs(performance.now() - startRef.current);
    }, 30);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning]);

  function handleLap() {
    const prevTotal = laps[0]?.total ?? 0;
    setLaps((prev) => [
      { lap: prev.length + 1, total: elapsedMs, split: elapsedMs - prevTotal },
      ...prev,
    ]);
  }

  function handleReset() {
    setIsRunning(false);
    setElapsedMs(0);
    setLaps([]);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5 max-w-xl">
      <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] py-8 text-center">
        <p className="font-mono text-4xl font-bold tracking-wider text-[var(--text-primary)] sm:text-5xl">
          {formatMs(elapsedMs)}
        </p>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <Button type="button" onClick={() => setIsRunning((r) => !r)}>
          {isRunning ? (
            <>
              <Pause className="h-4 w-4" aria-hidden="true" />
              Pause
            </>
          ) : (
            <>
              <Play className="h-4 w-4" aria-hidden="true" />
              Start
            </>
          )}
        </Button>
        <Button type="button" variant="secondary" onClick={handleLap} disabled={!isRunning}>
          <Flag className="h-4 w-4" aria-hidden="true" />
          Lap
        </Button>
        <Button type="button" variant="ghost" onClick={handleReset}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset
        </Button>
      </div>

      {laps.length > 0 && (
        <div className="max-h-56 overflow-y-auto rounded-lg border border-[var(--border-default)]">
          <table className="min-w-full divide-y divide-[var(--border-default)] text-xs font-mono">
            <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
              <tr>
                <th className="px-3.5 py-2 text-left">Lap</th>
                <th className="px-3.5 py-2 text-right">Split</th>
                <th className="px-3.5 py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)] bg-[var(--bg-canvas)]">
              {laps.map((l) => (
                <tr key={l.lap}>
                  <td className="px-3.5 py-2">#{l.lap}</td>
                  <td className="px-3.5 py-2 text-right">{formatMs(l.split)}</td>
                  <td className="px-3.5 py-2 text-right font-semibold">{formatMs(l.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
