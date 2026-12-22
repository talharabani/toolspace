"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/Primitives";
import { formatBytes } from "@/lib/utilities/file-helpers";

function minifyJsSafe(code: string): string {
  // Preserve string/template literals while stripping comments & extra whitespace
  let out = "";
  let i = 0;
  const len = code.length;

  while (i < len) {
    const ch = code[i];
    const next = code[i + 1];

    // String or template literal
    if (ch === '"' || ch === "'" || ch === "`") {
      const quote = ch;
      out += ch;
      i++;
      while (i < len) {
        const c = code[i];
        out += c;
        if (c === "\\" && i + 1 < len) {
          out += code[i + 1];
          i += 2;
          continue;
        }
        i++;
        if (c === quote) break;
      }
      continue;
    }

    // Line comment
    if (ch === "/" && next === "/") {
      i += 2;
      while (i < len && code[i] !== "\n") i++;
      continue;
    }

    // Block comment
    if (ch === "/" && next === "*") {
      i += 2;
      while (i < len && !(code[i] === "*" && code[i + 1] === "/")) i++;
      i += 2;
      continue;
    }

    // Collapse whitespace
    if (/\s/.test(ch)) {
      while (i < len && /\s/.test(code[i])) i++;
      const prevOut = out[out.length - 1] || "";
      const nextChar = code[i] || "";
      if (/[a-zA-Z0-9_$]/.test(prevOut) && /[a-zA-Z0-9_$]/.test(nextChar)) {
        out += " ";
      }
      continue;
    }

    out += ch;
    i++;
  }

  return out.trim();
}

export default function JavascriptMinifierModule() {
  const [input, setInput] = useState(
    '// Example function\nfunction greet(name) {\n  const message = "Hello, " + name;\n  return message;\n}'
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
        <Button type="button" size="sm" onClick={() => setOutput(minifyJsSafe(input))}>
          Minify JavaScript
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
          aria-label="JavaScript input"
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
        />
        <textarea
          rows={10}
          readOnly
          value={output}
          placeholder="Minified JavaScript appears here..."
          aria-label="Minified JavaScript output"
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
        />
      </div>

      <div className="flex justify-end">
        <Button type="button" variant="secondary" size="sm" onClick={handleCopy} disabled={!output}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy Minified JS"}
        </Button>
      </div>
    </div>
  );
}
