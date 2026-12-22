"use client";

import { useState } from "react";
import { Check, Copy, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

const STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", "of",
  "with", "by", "from", "is", "are", "was", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "will", "would", "could",
  "should", "this", "that", "these", "those", "it", "its", "as", "into",
]);

function summarizeExtractive(
  text: string,
  ratio: number,
  asBullets: boolean
): string {
  const sentences = text
    .trim()
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10);

  if (sentences.length <= 1) return text.trim();

  const wordFreq = new Map<string, number>();
  for (const s of sentences) {
    const words = s.toLowerCase().match(/\b[a-z0-9]+\b/g) ?? [];
    for (const w of words) {
      if (w.length < 3 || STOP_WORDS.has(w)) continue;
      wordFreq.set(w, (wordFreq.get(w) ?? 0) + 1);
    }
  }

  const maxFreq = Math.max(1, ...wordFreq.values());

  const scored = sentences.map((s, idx) => {
    const words = s.toLowerCase().match(/\b[a-z0-9]+\b/g) ?? [];
    let score = 0;
    for (const w of words) {
      score += (wordFreq.get(w) ?? 0) / maxFreq;
    }
    score = words.length > 0 ? score / Math.sqrt(words.length) : 0;
    // Slight boost for opening & closing sentences
    if (idx === 0) score *= 1.25;
    if (idx === sentences.length - 1) score *= 1.1;
    return { idx, s, score };
  });

  const keepCount = Math.max(1, Math.min(sentences.length, Math.round(sentences.length * ratio)));
  const selected = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, keepCount)
    .sort((a, b) => a.idx - b.idx)
    .map((item) => item.s);

  return asBullets ? selected.map((s) => `• ${s}`).join("\n") : selected.join(" ");
}

export default function TextSummarizerModule() {
  const [input, setInput] = useState("");
  const [ratio, setRatio] = useState(0.35);
  const [asBullets, setAsBullets] = useState(false);
  const [summary, setSummary] = useState("");
  const [copied, setCopied] = useState(false);

  function handleSummarize() {
    setSummary(summarizeExtractive(input, ratio, asBullets));
  }

  async function handleCopy() {
    if (!summary) return;
    await navigator.clipboard?.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const inputWords = input.trim() ? input.trim().split(/\s+/).length : 0;
  const summaryWords = summary.trim() ? summary.trim().split(/\s+/).length : 0;

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { label: "Short (25%)", val: 0.25 },
            { label: "Medium (35%)", val: 0.35 },
            { label: "Detailed (55%)", val: 0.55 },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setRatio(opt.val)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                ratio === opt.val
                  ? "bg-[var(--accent-primary)] text-white"
                  : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs sm:text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={asBullets}
            onChange={(e) => setAsBullets(e.target.checked)}
          />
          <span>Bullet points</span>
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Source Article / Text ({inputWords} words)
          </label>
          <textarea
            rows={8}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste an article, essay, or report to summarize..."
            className="mt-1.5 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Summary ({summaryWords} words)
          </label>
          <textarea
            rows={8}
            readOnly
            value={summary}
            placeholder="Your summary will appear here..."
            className="mt-1.5 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <Button type="button" onClick={handleSummarize} disabled={!input.trim()}>
            Summarize Text
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setInput("");
              setSummary("");
            }}
            disabled={!input}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Clear
          </Button>
        </div>

        <Button type="button" variant="secondary" onClick={handleCopy} disabled={!summary}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy Summary"}
        </Button>
      </div>
    </div>
  );
}
