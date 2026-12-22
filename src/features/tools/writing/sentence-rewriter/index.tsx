"use client";

import { useState } from "react";
import { Check, Copy, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Primitives";
import { paraphraseText, type ParaphraseMode } from "@/lib/utilities/text-rewriter";

export default function SentenceRewriterModule() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<ParaphraseMode>("fluency");
  const [rewrittenSentences, setRewrittenSentences] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  function handleRewrite() {
    const sentences = input
      .trim()
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    setRewrittenSentences(sentences.map((s) => paraphraseText(s, mode)));
  }

  const combined = rewrittenSentences.join(" ");

  async function handleCopy() {
    if (!combined) return;
    await navigator.clipboard?.writeText(combined);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "fluency", label: "Fluency" },
            { id: "standard", label: "Standard" },
            { id: "formal", label: "Formal" },
            { id: "simple", label: "Simple" },
            { id: "concise", label: "Concise" },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium cursor-pointer ${
              mode === m.id
                ? "bg-[var(--accent-primary)] text-white"
                : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <textarea
        rows={5}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Enter one or more sentences to rewrite..."
        aria-label="Sentences to rewrite"
        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <Button type="button" onClick={handleRewrite} disabled={!input.trim()}>
            Rewrite Sentences
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setInput("");
              setRewrittenSentences([]);
            }}
            disabled={!input}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Clear
          </Button>
        </div>

        <Button type="button" variant="secondary" onClick={handleCopy} disabled={!combined}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy All"}
        </Button>
      </div>

      {rewrittenSentences.length > 0 && (
        <div className="space-y-2.5 border-t border-[var(--border-default)] pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Rewritten Sentences (editable)
          </p>
          {rewrittenSentences.map((sentence, idx) => (
            <input
              key={idx}
              type="text"
              value={sentence}
              onChange={(e) =>
                setRewrittenSentences((prev) =>
                  prev.map((s, i) => (i === idx ? e.target.value : s))
                )
              }
              aria-label={`Rewritten sentence ${idx + 1}`}
              className="w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          ))}
        </div>
      )}
    </div>
  );
}
