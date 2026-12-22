"use client";

import { useMemo, useState } from "react";

export default function SentenceCounterModule() {
  const [text, setText] = useState("");

  const analysis = useMemo(() => {
    const trimmed = text.trim();
    if (!trimmed) {
      return { sentences: [], avgWords: 0, longest: 0, shortest: 0 };
    }

    const raw = trimmed
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const items = raw.map((s, idx) => {
      const words = s.split(/\s+/).filter(Boolean).length;
      return { index: idx + 1, text: s, words };
    });

    const totalWords = items.reduce((a, b) => a + b.words, 0);
    const lengths = items.map((i) => i.words);

    return {
      sentences: items,
      avgWords: items.length > 0 ? totalWords / items.length : 0,
      longest: lengths.length > 0 ? Math.max(...lengths) : 0,
      shortest: lengths.length > 0 ? Math.min(...lengths) : 0,
    };
  }, [text]);

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Sentences", value: analysis.sentences.length },
          { label: "Avg. Words / Sentence", value: analysis.avgWords.toFixed(1) },
          { label: "Longest (words)", value: analysis.longest },
          { label: "Shortest (words)", value: analysis.shortest },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 text-center"
          >
            <p className="text-xl font-bold text-[var(--text-primary)]">
              {item.value}
            </p>
            <p className="text-xs text-[var(--text-muted)]">{item.label}</p>
          </div>
        ))}
      </div>

      <textarea
        rows={6}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste your text to count and inspect individual sentences..."
        aria-label="Text to analyze sentences"
        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
      />

      {analysis.sentences.length > 0 && (
        <div className="max-h-64 overflow-y-auto rounded-lg border border-[var(--border-default)] divide-y divide-[var(--border-default)]">
          {analysis.sentences.map((s) => (
            <div
              key={s.index}
              className="flex items-start justify-between gap-3 bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs"
            >
              <span className="text-[var(--text-primary)]">
                <strong className="text-[var(--text-muted)]">#{s.index}</strong>{" "}
                {s.text}
              </span>
              <span className="shrink-0 rounded bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[var(--text-secondary)]">
                {s.words}w
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
