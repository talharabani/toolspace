"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";

export default function UrlDecoderModule() {
  const [input, setInput] = useState("https%3A%2F%2Ftoolspace.org%2Ftools%3Fq%3Dhello%20world");
  const [copied, setCopied] = useState(false);

  const decoded = useMemo(() => {
    if (!input) return { ok: true as const, value: "" };
    try {
      return { ok: true as const, value: decodeURIComponent(input.replace(/\+/g, " ")) };
    } catch {
      return { ok: false as const, error: "Malformed percent-encoding sequence in URL." };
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
          rows={7}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste percent-encoded URL or query string..."
          aria-label="Encoded URL input"
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
        />
        <textarea
          rows={7}
          readOnly
          value={decoded.ok ? decoded.value : ""}
          placeholder="Decoded URL appears here..."
          aria-label="Decoded URL output"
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
          {copied ? "Copied" : "Copy Decoded"}
        </Button>
      </div>
    </div>
  );
}
