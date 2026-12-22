"use client";

import { useState } from "react";
import { Check, Copy, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Primitives";
import { humanizeText, type HumanizeTone } from "@/lib/utilities/text-rewriter";

export default function AiTextHumanizerModule() {
  const [input, setInput] = useState("");
  const [tone, setTone] = useState<HumanizeTone>("natural");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);

  function handleRun() {
    setOutput(humanizeText(input, tone));
  }

  async function handleCopy() {
    if (!output) return;
    await navigator.clipboard?.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Tone mode">
          {(
            [
              { id: "natural", label: "Natural" },
              { id: "conversational", label: "Conversational" },
              { id: "academic", label: "Academic" },
              { id: "concise", label: "Concise" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTone(item.id)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                tone === item.id
                  ? "bg-[var(--accent-primary)] text-white"
                  : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label
            htmlFor="humanizer-input"
            className="block text-xs font-medium text-[var(--text-secondary)]"
          >
            Original Text
          </label>
          <textarea
            id="humanizer-input"
            rows={8}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste your draft text here..."
            className="mt-1.5 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="humanizer-output"
            className="block text-xs font-medium text-[var(--text-secondary)]"
          >
            Refined Output
          </label>
          <textarea
            id="humanizer-output"
            rows={8}
            readOnly
            value={output}
            placeholder="Your refined text will appear here..."
            className="mt-1.5 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed text-[var(--text-primary)] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <Button type="button" onClick={handleRun} disabled={!input.trim()}>
            Humanize Text
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setInput("");
              setOutput("");
            }}
            disabled={!input && !output}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Clear
          </Button>
        </div>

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
  );
}
