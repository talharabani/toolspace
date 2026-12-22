"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

const STOP_WORDS = new Set(["a", "an", "the", "and", "or", "for", "of", "to", "in", "on", "with"]);

export default function SlugGeneratorModule() {
  const [input, setInput] = useState("How to Compress PDF Files Without Losing Quality!");
  const [separator, setSeparator] = useState<"-" | "_">("-");
  const [removeStopWords, setRemoveStopWords] = useState(false);
  const [copied, setCopied] = useState(false);

  const slug = useMemo(() => {
    const normalized = input
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    const filtered = removeStopWords
      ? normalized.filter((w) => !STOP_WORDS.has(w))
      : normalized;

    return filtered.join(separator);
  }, [input, separator, removeStopWords]);

  async function handleCopy() {
    if (!slug) return;
    await navigator.clipboard?.writeText(slug);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div>
        <label className="block text-xs font-medium text-[var(--text-secondary)]">
          Article Title or Phrase
        </label>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter a title to convert into a clean URL slug..."
          className="mt-1 h-11 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
        />
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
        <div className="flex items-center gap-2">
          <span className="text-[var(--text-secondary)]">Separator:</span>
          <select
            value={separator}
            onChange={(e) => setSeparator(e.target.value as "-" | "_")}
            aria-label="Slug separator"
            className="h-8 rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2 text-xs"
          >
            <option value="-">Hyphen (-)</option>
            <option value="_">Underscore (_)</option>
          </select>
        </div>

        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={removeStopWords}
            onChange={(e) => setRemoveStopWords(e.target.checked)}
          />
          <span>Remove stop words (a, the, to, of...)</span>
        </label>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] p-4">
        <code className="text-sm font-mono font-semibold text-[var(--text-primary)] break-all">
          /{slug || "..."}
        </code>
        <Button type="button" size="sm" variant="secondary" onClick={handleCopy} disabled={!slug}>
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy Slug"}
        </Button>
      </div>
    </div>
  );
}
