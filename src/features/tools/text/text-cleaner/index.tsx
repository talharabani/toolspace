"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

export default function TextCleanerModule() {
  const [input, setInput] = useState("");
  const [stripHtml, setStripHtml] = useState(true);
  const [collapseSpaces, setCollapseSpaces] = useState(true);
  const [removeBlankLines, setRemoveBlankLines] = useState(true);
  const [normalizeQuotes, setNormalizeQuotes] = useState(true);
  const [stripUrls, setStripUrls] = useState(false);
  const [copied, setCopied] = useState(false);

  const cleaned = useMemo(() => {
    let out = input;
    if (stripHtml) out = out.replace(/<[^>]+>/g, " ");
    if (stripUrls) out = out.replace(/https?:\/\/\S+/gi, "");
    if (normalizeQuotes) {
      out = out
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[\u201C\u201D]/g, '"');
    }
    if (collapseSpaces) {
      out = out
        .split(/\r?\n/)
        .map((l) => l.replace(/[ \t]+/g, " ").trim())
        .join("\n");
    }
    if (removeBlankLines) {
      out = out
        .split(/\r?\n/)
        .filter((l) => l.trim().length > 0)
        .join("\n");
    }
    return out.trim();
  }, [input, stripHtml, collapseSpaces, removeBlankLines, normalizeQuotes, stripUrls]);

  async function handleCopy() {
    if (!cleaned) return;
    await navigator.clipboard?.writeText(cleaned);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap gap-4 text-xs sm:text-sm">
        {[
          { label: "Strip HTML tags", val: stripHtml, set: setStripHtml },
          { label: "Collapse extra spaces", val: collapseSpaces, set: setCollapseSpaces },
          { label: "Remove blank lines", val: removeBlankLines, set: setRemoveBlankLines },
          { label: "Normalize smart quotes", val: normalizeQuotes, set: setNormalizeQuotes },
          { label: "Remove URLs", val: stripUrls, set: setStripUrls },
        ].map((opt) => (
          <label key={opt.label} className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={opt.val}
              onChange={(e) => opt.set(e.target.checked)}
            />
            <span>{opt.label}</span>
          </label>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Messy Input Text
          </label>
          <textarea
            rows={8}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste messy HTML, copied PDF text, or extra spaces..."
            className="mt-1.5 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Cleaned Output
          </label>
          <textarea
            rows={8}
            readOnly
            value={cleaned}
            placeholder="Cleaned text appears here..."
            className="mt-1.5 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 text-sm"
          />
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={handleCopy} disabled={!cleaned}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy Cleaned Text"}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setInput("")} disabled={!input}>
          <Trash2 className="h-4 w-4" />
          Clear
        </Button>
      </div>
    </div>
  );
}
