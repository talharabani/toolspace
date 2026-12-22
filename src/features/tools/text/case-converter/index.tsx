"use client";

import { useState } from "react";
import { Check, Copy, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

function toTitleCase(str: string): string {
  return str
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function toSentenceCase(str: string): string {
  return str
    .toLowerCase()
    .replace(/(^\s*\w|[.!?]\s+\w)/g, (ch) => ch.toUpperCase());
}

function toWords(str: string): string[] {
  return str
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase());
}

export default function CaseConverterModule() {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!text) return;
    await navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <textarea
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste or type text to convert case..."
        aria-label="Text to convert case"
        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
      />

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => setText((t) => t.toUpperCase())} disabled={!text}>
          UPPERCASE
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={() => setText((t) => t.toLowerCase())} disabled={!text}>
          lowercase
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={() => setText(toTitleCase)} disabled={!text}>
          Title Case
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={() => setText(toSentenceCase)} disabled={!text}>
          Sentence case
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={!text}
          onClick={() =>
            setText((t) => {
              const words = toWords(t);
              return words
                .map((w, i) => (i === 0 ? w : w[0].toUpperCase() + w.slice(1)))
                .join("");
            })
          }
        >
          camelCase
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={!text}
          onClick={() =>
            setText((t) =>
              toWords(t)
                .map((w) => w[0].toUpperCase() + w.slice(1))
                .join("")
            )
          }
        >
          PascalCase
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={!text}
          onClick={() => setText((t) => toWords(t).join("_"))}
        >
          snake_case
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={!text}
          onClick={() => setText((t) => toWords(t).join("-"))}
        >
          kebab-case
        </Button>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={handleCopy} disabled={!text}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy"}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setText("")} disabled={!text}>
          <Trash2 className="h-4 w-4" />
          Clear
        </Button>
      </div>
    </div>
  );
}
