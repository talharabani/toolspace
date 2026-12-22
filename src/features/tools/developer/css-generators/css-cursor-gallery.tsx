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
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(rule);
      } else {
        const ta = document.createElement("textarea");
        ta.value = rule;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
    } catch {
      // Even if clipboard permissions block programmatic write, still show active rule
    }
    setCopied(c);
    setTimeout(() => setCopied((prev) => (prev === c ? null : prev)), 2000);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[var(--text-secondary)]">
          Hover over any tile to preview the cursor in your browser. Click to copy its CSS rule.
        </p>
        {copied && (
          <span
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--accent-primary)] px-2.5 py-1 text-xs font-medium text-white"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            Copied: <code>cursor: {copied};</code>
          </span>
        )}
      </div>
      <div className="grid gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {CURSORS.map((c) => (
          <button
            key={c}
            type="button"
            style={{ cursor: c }}
            onClick={() => copyCursor(c)}
            className={`flex items-center justify-between rounded-lg border px-3 py-3 text-xs font-mono transition-colors ${
              copied === c
                ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]"
                : "border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
            }`}
          >
            <span className="truncate">{copied === c ? "Copied!" : c}</span>
            {copied === c ? (
              <Check className="h-3.5 w-3.5 text-[var(--accent-primary)] shrink-0" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
