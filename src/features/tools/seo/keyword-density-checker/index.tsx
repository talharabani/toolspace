"use client";

import { useMemo, useState } from "react";

const STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", "of",
  "with", "by", "from", "is", "are", "was", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "will", "would", "this", "that",
  "it", "its", "as", "into", "you", "your", "we", "our", "they", "their",
]);

function topNgrams(words: string[], n: number, limit = 10) {
  const map = new Map<string, number>();
  for (let i = 0; i <= words.length - n; i++) {
    const gram = words.slice(i, i + n).join(" ");
    map.set(gram, (map.get(gram) ?? 0) + 1);
  }
  const total = Math.max(1, words.length - n + 1);
  return Array.from(map.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([phrase, count]) => ({
      phrase,
      count,
      density: ((count / total) * 100).toFixed(2),
    }));
}

export default function KeywordDensityCheckerModule() {
  const [text, setText] = useState("");
  const [ignoreStopWords, setIgnoreStopWords] = useState(true);
  const [ngram, setNgram] = useState<1 | 2 | 3>(1);

  const analysis = useMemo(() => {
    const allWords = (text.toLowerCase().match(/\b[a-z0-9'-]+\b/g) ?? []).filter(
      (w) => w.length >= 2
    );
    const filtered = ignoreStopWords
      ? allWords.filter((w) => !STOP_WORDS.has(w))
      : allWords;

    return {
      totalWords: allWords.length,
      rows: topNgrams(filtered, ngram, 12),
    };
  }, [text, ignoreStopWords, ngram]);

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {([1, 2, 3] as const).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setNgram(n)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                ngram === n
                  ? "bg-[var(--accent-primary)] text-white"
                  : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
              }`}
            >
              {n === 1 ? "1-Word" : n === 2 ? "2-Word Phrases" : "3-Word Phrases"}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs sm:text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={ignoreStopWords}
            onChange={(e) => setIgnoreStopWords(e.target.checked)}
          />
          <span>Ignore common stop words</span>
        </label>
      </div>

      <textarea
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste your article or page copy here to check keyword density..."
        aria-label="Text for keyword density"
        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed"
      />

      {analysis.rows.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-[var(--border-default)]">
          <table className="min-w-full divide-y divide-[var(--border-default)] text-xs">
            <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
              <tr>
                <th className="px-3.5 py-2 text-left">Keyword / Phrase</th>
                <th className="px-3.5 py-2 text-right">Count</th>
                <th className="px-3.5 py-2 text-right">Density</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)] bg-[var(--bg-canvas)]">
              {analysis.rows.map((r) => (
                <tr key={r.phrase}>
                  <td className="px-3.5 py-2 font-medium text-[var(--text-primary)]">
                    {r.phrase}
                  </td>
                  <td className="px-3.5 py-2 text-right font-mono">{r.count}</td>
                  <td className="px-3.5 py-2 text-right font-mono text-[var(--accent-primary)]">
                    {r.density}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
