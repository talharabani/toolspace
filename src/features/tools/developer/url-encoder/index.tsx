"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

export default function UrlEncoderModule() {
  const [input, setInput] = useState("https://toolspace.org/tools?q=hello world&free=true");
  const [mode, setMode] = useState<"component" | "full">("component");
  const [copied, setCopied] = useState(false);

  const encoded = useMemo(() => {
    if (!input) return "";
    return mode === "component" ? encodeURIComponent(input) : encodeURI(input);
  }, [input, mode]);

  async function handleCopy() {
    if (!encoded) return;
    await navigator.clipboard?.writeText(encoded);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode("component")}
          className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
            mode === "component"
              ? "bg-[var(--accent-primary)] text-white"
              : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
          }`}
        >
          encodeURIComponent (Query Params)
        </button>
        <button
          type="button"
          onClick={() => setMode("full")}
          className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
            mode === "full"
              ? "bg-[var(--accent-primary)] text-white"
              : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
          }`}
        >
          encodeURI (Full URL)
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <textarea
          rows={7}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter URL or parameter text..."
          aria-label="Text to URL encode"
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
        />
        <textarea
          rows={7}
          readOnly
          value={encoded}
          placeholder="Encoded output..."
          aria-label="URL encoded output"
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
        />
      </div>

      <div className="flex justify-end">
        <Button type="button" variant="secondary" size="sm" onClick={handleCopy} disabled={!encoded}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy Encoded"}
        </Button>
      </div>
    </div>
  );
}
