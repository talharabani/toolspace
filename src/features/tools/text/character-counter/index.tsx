"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

const PLATFORM_LIMITS = [
  { name: "SEO Title", limit: 60 },
  { name: "Meta Description", limit: 160 },
  { name: "X / Twitter Post", limit: 280 },
  { name: "Instagram Caption", limit: 2200 },
  { name: "LinkedIn Post", limit: 3000 },
];

export default function CharacterCounterModule() {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => {
    const withSpaces = text.length;
    const withoutSpaces = text.replace(/\s/g, "").length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const lines = text ? text.split(/\r?\n/).length : 0;
    const bytes = new TextEncoder().encode(text).length;
    return { withSpaces, withoutSpaces, words, lines, bytes };
  }, [text]);

  async function handleCopy() {
    if (!text) return;
    await navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: "Characters", value: stats.withSpaces },
          { label: "No Spaces", value: stats.withoutSpaces },
          { label: "Words", value: stats.words },
          { label: "Lines", value: stats.lines },
          { label: "UTF-8 Bytes", value: stats.bytes },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 text-center"
          >
            <p className="text-xl font-bold text-[var(--text-primary)]">
              {item.value.toLocaleString()}
            </p>
            <p className="text-xs text-[var(--text-muted)]">{item.label}</p>
          </div>
        ))}
      </div>

      <textarea
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type or paste text to count characters..."
        aria-label="Text input for character count"
        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
      />

      <div className="flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={handleCopy}
          disabled={!text}
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setText("")}
          disabled={!text}
        >
          <Trash2 className="h-4 w-4" />
          Clear
        </Button>
      </div>

      <div className="border-t border-[var(--border-default)] pt-4 space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Platform Character Limits
        </p>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {PLATFORM_LIMITS.map((p) => {
            const over = stats.withSpaces > p.limit;
            return (
              <div
                key={p.name}
                className="flex items-center justify-between rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
              >
                <span className="font-medium text-[var(--text-primary)]">
                  {p.name}
                </span>
                <span
                  className={
                    over
                      ? "font-semibold text-[var(--status-error)]"
                      : "text-[var(--text-secondary)]"
                  }
                >
                  {stats.withSpaces} / {p.limit}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
