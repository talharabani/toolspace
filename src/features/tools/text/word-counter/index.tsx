"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

export default function WordCounterModule() {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);

  const metrics = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const wordCount = words.length;
    const charsWithSpaces = text.length;
    const charsNoSpaces = text.replace(/\s/g, "").length;
    const sentences = trimmed
      ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length
      : 0;
    const paragraphs = trimmed
      ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length
      : 0;
    const readingMinutes = Math.max(
      wordCount > 0 ? 1 : 0,
      Math.ceil(wordCount / 200)
    );
    const speakingMinutes = Math.max(
      wordCount > 0 ? 1 : 0,
      Math.ceil(wordCount / 130)
    );

    const freq = new Map<string, number>();
    for (const w of words) {
      const clean = w.toLowerCase().replace(/[^a-z0-9'-]/g, "");
      if (clean.length < 3) continue;
      freq.set(clean, (freq.get(clean) ?? 0) + 1);
    }
    const topWords = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    return {
      wordCount,
      charsWithSpaces,
      charsNoSpaces,
      sentences,
      paragraphs,
      readingMinutes,
      speakingMinutes,
      topWords,
    };
  }, [text]);

  async function handleCopy() {
    if (!text) return;
    await navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: "Words", value: metrics.wordCount },
          { label: "Characters", value: metrics.charsWithSpaces },
          { label: "No Spaces", value: metrics.charsNoSpaces },
          { label: "Sentences", value: metrics.sentences },
          { label: "Paragraphs", value: metrics.paragraphs },
          { label: "Read Time", value: `${metrics.readingMinutes} min` },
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

      <div>
        <label htmlFor="word-counter-input" className="sr-only">
          Text to analyze
        </label>
        <textarea
          id="word-counter-input"
          rows={8}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste your text here..."
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setText((t) => t.toUpperCase())}
            disabled={!text}
          >
            UPPERCASE
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setText((t) => t.toLowerCase())}
            disabled={!text}
          >
            lowercase
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setText((t) => t.replace(/[ \t]+/g, " ").trim())}
            disabled={!text}
          >
            Clean Spaces
          </Button>
        </div>

        <div className="flex gap-2">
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
      </div>

      {metrics.topWords.length > 0 && (
        <div className="border-t border-[var(--border-default)] pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Top Keywords
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {metrics.topWords.map(([word, count]) => (
              <span
                key={word}
                className="rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs text-[var(--text-secondary)]"
              >
                {word} <strong className="text-[var(--text-primary)]">({count})</strong>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
