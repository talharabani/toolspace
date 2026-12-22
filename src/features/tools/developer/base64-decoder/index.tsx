"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";

function base64ToUtf8(raw: string): string {
  let normalized = raw.trim().replace(/-/g, "+").replace(/_/g, "/");
  while (normalized.length % 4 !== 0) normalized += "=";
  const binary = atob(normalized);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

export default function Base64DecoderModule() {
  const [input, setInput] = useState("SGVsbG8sIFRvb2xzcGFjZSE=");
  const [copied, setCopied] = useState(false);

  const decoded = useMemo(() => {
    if (!input.trim()) return { ok: true as const, value: "" };
    try {
      return { ok: true as const, value: base64ToUtf8(input) };
    } catch {
      return { ok: false as const, error: "Invalid Base64 string or non-UTF-8 bytes." };
    }
  }, [input]);

  async function handleCopy() {
    if (!decoded.ok || !decoded.value) return;
    await navigator.clipboard?.writeText(decoded.value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <textarea
          rows={8}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste Base64 or URL-safe Base64 here..."
          aria-label="Base64 input"
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
        />
        <textarea
          rows={8}
          readOnly
          value={decoded.ok ? decoded.value : ""}
          placeholder="Decoded text appears here..."
          aria-label="Decoded text output"
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
        />
      </div>

      {!decoded.ok && <Alert variant="error">{decoded.error}</Alert>}

      <div className="flex justify-end">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={handleCopy}
          disabled={!decoded.ok || !decoded.value}
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy Decoded Text"}
        </Button>
      </div>
    </div>
  );
}
