"use client";

import { useMemo, useState } from "react";
import { Alert } from "@/components/ui/Primitives";

function getDepth(val: unknown): number {
  if (val === null || typeof val !== "object") return 0;
  const children = Array.isArray(val) ? val : Object.values(val);
  if (children.length === 0) return 1;
  return 1 + Math.max(...children.map(getDepth));
}

export default function JsonValidatorModule() {
  const [input, setInput] = useState('{\n  "status": "ok",\n  "items": [1, 2, 3]\n}');

  const check = useMemo(() => {
    if (!input.trim()) return { empty: true as const };
    try {
      const parsed = JSON.parse(input);
      const topType = Array.isArray(parsed)
        ? `Array (${parsed.length} items)`
        : parsed === null
          ? "null"
          : typeof parsed === "object"
            ? `Object (${Object.keys(parsed).length} keys)`
            : typeof parsed;
      return {
        empty: false as const,
        valid: true as const,
        topType,
        depth: getDepth(parsed),
        bytes: new TextEncoder().encode(input).length,
      };
    } catch (err) {
      return {
        empty: false as const,
        valid: false as const,
        error: err instanceof Error ? err.message : "Invalid JSON",
      };
    }
  }, [input]);

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <textarea
        rows={10}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        spellCheck={false}
        placeholder="Paste JSON here to validate..."
        aria-label="JSON to validate"
        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 font-mono text-xs"
      />

      {!check.empty &&
        (check.valid ? (
          <Alert variant="success" title="Valid JSON">
            Type: <strong>{check.topType}</strong> &middot; Max depth:{" "}
            <strong>{check.depth}</strong> &middot; Size:{" "}
            <strong>{check.bytes.toLocaleString()} bytes</strong>
          </Alert>
        ) : (
          <Alert variant="error" title="Invalid JSON">
            {check.error}
          </Alert>
        ))}
    </div>
  );
}
