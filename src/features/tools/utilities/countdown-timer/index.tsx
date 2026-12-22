"use client";

import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";

function playChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    // Ignore audio context errors
  }
}

export default function CountdownTimerModule() {
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(5);
  const [seconds, setSeconds] = useState(0);
  const [remainingSec, setRemainingSec] = useState(300);
  const [isRunning, setIsRunning] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setFinished(true);
          playChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isRunning]);

  function applyPreset(totalMinutes: number) {
    setIsRunning(false);
    setFinished(false);
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    setHours(h);
    setMinutes(m);
    setSeconds(0);
    setRemainingSec(totalMinutes * 60);
  }

  function handleReset() {
    setIsRunning(false);
    setFinished(false);
    setRemainingSec(hours * 3600 + minutes * 60 + seconds);
  }

  const dispH = Math.floor(remainingSec / 3600);
  const dispM = Math.floor((remainingSec % 3600) / 60);
  const dispS = remainingSec % 60;
  const formatted = `${String(dispH).padStart(2, "0")}:${String(dispM).padStart(2, "0")}:${String(dispS).padStart(2, "0")}`;

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5 max-w-xl">
      <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] py-8 text-center">
        <p className="font-mono text-4xl font-bold tracking-wider text-[var(--text-primary)] sm:text-5xl">
          {formatted}
        </p>
      </div>

      {finished && <Alert variant="success">Time is up!</Alert>}

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">Hours</label>
          <input
            type="number"
            min={0}
            max={99}
            disabled={isRunning}
            value={hours}
            onChange={(e) => {
              const v = Math.max(0, Number(e.target.value) || 0);
              setHours(v);
              setRemainingSec(v * 3600 + minutes * 60 + seconds);
            }}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">Minutes</label>
          <input
            type="number"
            min={0}
            max={59}
            disabled={isRunning}
            value={minutes}
            onChange={(e) => {
              const v = Math.min(59, Math.max(0, Number(e.target.value) || 0));
              setMinutes(v);
              setRemainingSec(hours * 3600 + v * 60 + seconds);
            }}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">Seconds</label>
          <input
            type="number"
            min={0}
            max={59}
            disabled={isRunning}
            value={seconds}
            onChange={(e) => {
              const v = Math.min(59, Math.max(0, Number(e.target.value) || 0));
              setSeconds(v);
              setRemainingSec(hours * 3600 + minutes * 60 + v);
            }}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { label: "1 min", mins: 1 },
          { label: "5 min", mins: 5 },
          { label: "10 min", mins: 10 },
          { label: "25 min (Focus)", mins: 25 },
        ].map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => applyPreset(p.mins)}
            className="rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent-primary)] cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="flex gap-2.5">
        <Button
          type="button"
          onClick={() => {
            setFinished(false);
            if (remainingSec > 0) setIsRunning((r) => !r);
          }}
          disabled={remainingSec === 0 && !isRunning}
        >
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
        <Button type="button" variant="secondary" onClick={handleReset}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset
        </Button>
      </div>
    </div>
  );
}
