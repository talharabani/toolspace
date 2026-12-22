"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/Primitives";
import { formatBytes } from "@/lib/utilities/file-helpers";

function minifyCss(css: string): string {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
}

export default function CssMinifierModule() {
  const [input, setInput] = useState(
    "/* Card styles */\n.card {\n  background: #ffffff;\n  padding: 16px;\n  border: 1px solid #e0e2dc;\n}"
  );
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);

  const inBytes = new TextEncoder().encode(input).length;
  const outBytes = new TextEncoder().encode(output).length;
  const savedPct =
    output && inBytes > 0 ? Math.round(((inBytes - outBytes) / inBytes) * 100) : 0;

  async function handleCopy() {
    if (!output) return;
    await navigator.clipboard?.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button type="button" size="sm" onClick={() => setOutput(minifyCss(input))}>
          Minify CSS
        </Button>
        {output && (
          <span className="text-xs text-[var(--text-secondary)]">
            {formatBytes(inBytes)} → <strong>{formatBytes(outBytes)}</strong> ({savedPct}% saved)
          </span>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <textarea
          rows={10}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          spellCheck={false}
          aria-label="CSS input"
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
        />
        <textarea
          rows={10}
          readOnly
          value={output}
          placeholder="Minified CSS appears here..."
          aria-label="Minified CSS output"
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
        />
      </div>

      <div className="flex justify-end">
        <Button type="button" variant="secondary" size="sm" onClick={handleCopy} disabled={!output}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy Minified CSS"}
        </Button>
      </div>
    </div>
  );
}
