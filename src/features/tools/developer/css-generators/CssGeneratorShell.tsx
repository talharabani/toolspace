"use client";

import { useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

export function CssGeneratorShell({
  controls,
  preview,
  cssCode,
}: {
  controls: ReactNode;
  preview: ReactNode;
  cssCode: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard?.writeText(cssCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-4">{controls}</div>
        <div className="flex min-h-[220px] items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-6 overflow-auto">
          {preview}
        </div>
      </div>

      <div className="space-y-2 border-t border-[var(--border-default)] pt-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Generated CSS
          </span>
          <Button type="button" size="sm" variant="secondary" onClick={handleCopy}>
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy CSS"}
          </Button>
        </div>
        <pre className="overflow-x-auto rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 font-mono text-xs text-[var(--text-primary)]">
          {cssCode}
        </pre>
      </div>
    </div>
  );
}
