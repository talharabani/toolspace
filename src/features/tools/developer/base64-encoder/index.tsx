"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

function utf8ToBase64(str: string, urlSafe: boolean): string {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  const b64 = btoa(binary);
  return urlSafe ? b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : b64;
}

export default function Base64EncoderModule() {
  const [input, setInput] = useState("Hello, Toolspace!");
  const [urlSafe, setUrlSafe] = useState(false);
  const [copied, setCopied] = useState(false);

  const encoded = useMemo(() => {
    if (!input) return "";
    return utf8ToBase64(input, urlSafe);
  }, [input, urlSafe]);

  async function handleCopy() {
    if (!encoded) return;
    await navigator.clipboard?.writeText(encoded);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <label className="inline-flex items-center gap-2 text-xs sm:text-sm cursor-pointer">
        <input
          type="checkbox"
          checked={urlSafe}
          onChange={(e) => setUrlSafe(e.target.checked)}
        />
        <span>URL-safe Base64 (replaces +/ with -_ and omits =)</span>
      </label>

      <div className="grid gap-4 md:grid-cols-2">
        <textarea
          rows={8}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter plain text (UTF-8 supported)..."
          aria-label="Plain text input"
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
        />
        <textarea
          rows={8}
          readOnly
          value={encoded}
          placeholder="Base64 encoded output..."
          aria-label="Base64 encoded output"
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
        />
      </div>

      <div className="flex justify-end">
        <Button type="button" variant="secondary" size="sm" onClick={handleCopy} disabled={!encoded}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy Base64"}
        </Button>
      </div>
    </div>
  );
}
