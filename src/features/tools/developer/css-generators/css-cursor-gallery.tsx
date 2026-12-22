"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

const CURSORS = [
  "default", "pointer", "text", "move", "grab", "grabbing", "not-allowed",
  "crosshair", "wait", "progress", "help", "zoom-in", "zoom-out",
  "col-resize", "row-resize", "ew-resize", "ns-resize", "nesw-resize",
  "nwse-resize", "copy", "alias", "all-scroll", "cell", "none",
];

export default function CssCursorGalleryModule() {
  const [copied, setCopied] = useState<string | null>(null);

  async function copyCursor(c: string) {
    const rule = `cursor: ${c};`;
    await navigator.clipboard?.writeText(rule);
    setCopied(c);
    setTimeout(() => setCopied(null), 1200);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <p className="text-xs text-[var(--text-secondary)]">
        Hover over any tile to preview the cursor in your browser. Click to copy its CSS rule.
      </p>
      <div className="grid gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {CURSORS.map((c) => (
          <button
            key={c}
            type="button"
            style={{ cursor: c }}
            onClick={() => copyCursor(c)}
            className="flex items-center justify-between rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-3 text-xs font-mono text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
          >
            <span className="truncate">{c}</span>
            {copied === c ? (
              <Check className="h-3.5 w-3.5 text-[var(--status-success)] shrink-0" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
