"use client";

import { useState } from "react";
import { Check, Copy, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

function generateBatch(count: number, upper: boolean, hyphens: boolean): string[] {
  const list: string[] = [];
  for (let i = 0; i < count; i++) {
    let id: string = crypto.randomUUID();
    if (!hyphens) id = id.replace(/-/g, "");
    if (upper) id = id.toUpperCase();
    list.push(id);
  }
  return list;
}

export default function UuidGeneratorModule() {
  const [count, setCount] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [uuids, setUuids] = useState<string[]>(() =>
    generateBatch(5, false, true)
  );
  const [copied, setCopied] = useState(false);

  function regenerate(nextCount = count, nextUpper = uppercase, nextHyphens = hyphens) {
    setUuids(generateBatch(nextCount, nextUpper, nextHyphens));
  }

  async function handleCopy() {
    await navigator.clipboard?.writeText(uuids.join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <label htmlFor="uuid-count" className="text-[var(--text-secondary)]">
              Count:
            </label>
            <input
              id="uuid-count"
              type="number"
              min={1}
              max={100}
              value={count}
              onChange={(e) => {
                const n = Math.min(100, Math.max(1, Number(e.target.value) || 1));
                setCount(n);
                regenerate(n, uppercase, hyphens);
              }}
              className="h-9 w-20 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-sm"
            />
          </div>

          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={uppercase}
              onChange={(e) => {
                setUppercase(e.target.checked);
                regenerate(count, e.target.checked, hyphens);
              }}
            />
            <span>Uppercase</span>
          </label>

          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={hyphens}
              onChange={(e) => {
                setHyphens(e.target.checked);
                regenerate(count, uppercase, e.target.checked);
              }}
            />
            <span>Hyphens</span>
          </label>
        </div>

        <div className="flex gap-2">
          <Button type="button" size="sm" onClick={() => regenerate()}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Generate
          </Button>
          <Button type="button" size="sm" variant="secondary" onClick={handleCopy}>
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy All"}
          </Button>
        </div>
      </div>

      <textarea
        rows={Math.min(12, Math.max(4, uuids.length))}
        readOnly
        value={uuids.join("\n")}
        aria-label="Generated UUIDs"
        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 font-mono text-xs leading-relaxed"
      />
    </div>
  );
}
