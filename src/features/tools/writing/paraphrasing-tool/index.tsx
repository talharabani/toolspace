"use client";

import { useState } from "react";
import { Check, Copy, Loader2, RotateCcw } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import {
  paraphraseText,
  type ParaphraseMode,
} from "@/lib/utilities/text-rewriter";

export default function ParaphrasingToolModule() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<ParaphraseMode>("standard");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleRun() {
    if (!input.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/tools/groq-writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "paraphrase",
          text: input,
          mode,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { result?: string };
        if (data.result?.trim()) {
          setOutput(data.result.trim());
          return;
        }
      }
      const fallback = paraphraseText(input, mode);
      if (fallback.trim() === input.trim()) {
        setError("Could not reach the AI paraphrasing service. Please try again.");
      } else {
        setOutput(fallback);
      }
    } catch {
      const fallback = paraphraseText(input, mode);
      if (fallback.trim() === input.trim()) {
        setError("Network error while paraphrasing. Please try again.");
      } else {
        setOutput(fallback);
      }
    } finally {
      setLoading(false);
    }
  }

  const changedWordsCount = (() => {
    if (!output || !input) return 0;
    const normalize = (s: string) =>
      s
        .toLowerCase()
        .replace(/[^a-z0-9'\s]/g, " ")
        .trim()
        .split(/\s+/)
        .filter(Boolean);
    const inWords = normalize(input);
    const outWords = normalize(output);
    const inCounts = new Map<string, number>();
    for (const w of inWords) {
      inCounts.set(w, (inCounts.get(w) ?? 0) + 1);
    }
    let genuinelyChanged = 0;
    for (const w of outWords) {
      const rem = inCounts.get(w) ?? 0;
      if (rem > 0) {
        inCounts.set(w, rem - 1);
      } else {
        genuinelyChanged++;
      }
    }
    return genuinelyChanged;
  })();

  async function handleCopy() {
    if (!output) return;
    await navigator.clipboard?.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Rewriting mode">
        {(
          [
            { id: "standard", label: "Standard" },
            { id: "fluency", label: "Fluency" },
            { id: "formal", label: "Formal" },
            { id: "simple", label: "Simple" },
            { id: "concise", label: "Concise" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setMode(item.id)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
              mode === item.id
                ? "bg-[var(--accent-primary)] text-white"
                : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label
            htmlFor="paraphrase-input"
            className="block text-xs font-medium text-[var(--text-secondary)]"
          >
            Original Text
          </label>
          <textarea
            id="paraphrase-input"
            rows={8}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste a sentence or paragraph to reword..."
            className="mt-1.5 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="paraphrase-output"
            className="block text-xs font-medium text-[var(--text-secondary)]"
          >
            Paraphrased Text
          </label>
          <textarea
            id="paraphrase-output"
            rows={8}
            readOnly
            value={output}
            placeholder="Your reworded text will appear here..."
            className="mt-1.5 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed text-[var(--text-primary)] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <Button type="button" onClick={handleRun} disabled={!input.trim() || loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {loading ? "Paraphrasing..." : "Paraphrase Text"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setInput("");
              setOutput("");
              setError(null);
            }}
            disabled={!input && !output}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Clear
          </Button>
        </div>

        <div className="flex gap-2 items-center">
          {output && (
            <span className="text-xs text-[var(--text-muted)]">
              {changedWordsCount} word(s) updated
            </span>
          )}
          <Button
            type="button"
            variant="secondary"
            onClick={handleCopy}
            disabled={!output}
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied" : "Copy Output"}
          </Button>
        </div>
      </div>
    </div>
  );
}
