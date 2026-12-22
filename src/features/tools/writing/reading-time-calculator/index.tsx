"use client";

import { useMemo, useState } from "react";

function formatReadTime(words: number, wpm: number): string {
  if (words === 0) return "0 sec";
  const totalSec = Math.round((words / wpm) * 60);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins === 0) return `${secs} sec`;
  return secs > 0 ? `${mins} min ${secs} sec` : `${mins} min`;
}

export default function ReadingTimeCalculatorModule() {
  const [text, setText] = useState("");
  const [customWpm, setCustomWpm] = useState(200);

  const words = useMemo(
    () => (text.trim() ? text.trim().split(/\s+/).filter(Boolean).length : 0),
    [text]
  );

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] p-3.5">
          <p className="text-xs font-medium text-[var(--accent-primary)]">
            Average Read ({customWpm} WPM)
          </p>
          <p className="mt-1 text-xl font-bold text-[var(--text-primary)]">
            {formatReadTime(words, customWpm)}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5">
          <p className="text-xs text-[var(--text-muted)]">Slow Read (150 WPM)</p>
          <p className="mt-1 text-xl font-bold text-[var(--text-primary)]">
            {formatReadTime(words, 150)}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5">
          <p className="text-xs text-[var(--text-muted)]">Fast Read (260 WPM)</p>
          <p className="mt-1 text-xl font-bold text-[var(--text-primary)]">
            {formatReadTime(words, 260)}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5">
          <p className="text-xs text-[var(--text-muted)]">Speaking (130 WPM)</p>
          <p className="mt-1 text-xl font-bold text-[var(--text-primary)]">
            {formatReadTime(words, 130)}
          </p>
        </div>
      </div>

      <div className="max-w-xs">
        <label className="block text-xs font-medium text-[var(--text-secondary)]">
          Custom Reading Speed ({customWpm} WPM)
        </label>
        <input
          type="range"
          min={100}
          max={400}
          step={10}
          value={customWpm}
          onChange={(e) => setCustomWpm(Number(e.target.value))}
          className="mt-1.5 w-full accent-[var(--accent-primary)]"
        />
      </div>

      <textarea
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste your article, blog post, or speech script here..."
        aria-label="Text to estimate reading time"
        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed"
      />
      <p className="text-xs text-[var(--text-muted)]">
        Word count: <strong>{words.toLocaleString()}</strong> words
      </p>
    </div>
  );
}
