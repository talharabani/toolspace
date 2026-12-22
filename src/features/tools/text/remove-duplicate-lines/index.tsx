"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

export default function RemoveDuplicateLinesModule() {
  const [input, setInput] = useState("");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [trimLines, setTrimLines] = useState(true);
  const [removeEmpty, setRemoveEmpty] = useState(true);
  const [sortOrder, setSortOrder] = useState<"keep" | "asc" | "desc">("keep");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const rawLines = input.split(/\r?\n/);
    const seen = new Set<string>();
    const unique: string[] = [];

    for (const raw of rawLines) {
      const line = trimLines ? raw.trim() : raw;
      if (removeEmpty && line === "") continue;
      const key = caseSensitive ? line : line.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(line);
      }
    }

    if (sortOrder === "asc") {
      unique.sort((a, b) => a.localeCompare(b));
    } else if (sortOrder === "desc") {
      unique.sort((a, b) => b.localeCompare(a));
    }

    return {
      text: unique.join("\n"),
      originalCount: input ? rawLines.length : 0,
      uniqueCount: unique.length,
      removedCount: input ? Math.max(0, rawLines.length - unique.length) : 0,
    };
  }, [input, caseSensitive, trimLines, removeEmpty, sortOrder]);

  async function handleCopy() {
    if (!result.text) return;
    await navigator.clipboard?.writeText(result.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={caseSensitive}
            onChange={(e) => setCaseSensitive(e.target.checked)}
          />
          <span>Case-sensitive</span>
        </label>
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={trimLines}
            onChange={(e) => setTrimLines(e.target.checked)}
          />
          <span>Trim spaces</span>
        </label>
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={removeEmpty}
            onChange={(e) => setRemoveEmpty(e.target.checked)}
          />
          <span>Remove empty lines</span>
        </label>
        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value as "keep" | "asc" | "desc")}
          aria-label="Sort order"
          className="h-8 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2 text-xs"
        >
          <option value="keep">Keep Original Order</option>
          <option value="asc">Sort A → Z</option>
          <option value="desc">Sort Z → A</option>
        </select>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Input Lines ({result.originalCount})
          </label>
          <textarea
            rows={8}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste lines here (one per line)..."
            className="mt-1.5 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Unique Lines ({result.uniqueCount} &middot; {result.removedCount} removed)
          </label>
          <textarea
            rows={8}
            readOnly
            value={result.text}
            placeholder="Deduplicated output..."
            className="mt-1.5 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
          />
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={handleCopy} disabled={!result.text}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy Unique Lines"}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setInput("")} disabled={!input}>
          <Trash2 className="h-4 w-4" />
          Clear
        </Button>
      </div>
    </div>
  );
}
