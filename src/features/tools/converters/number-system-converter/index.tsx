"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Alert } from "@/components/ui/Primitives";

type BaseType = 10 | 2 | 8 | 16;

function parseBigIntBase(raw: string, base: BaseType): bigint | null {
  const cleaned = raw.trim().replace(/^0[bxo]/i, "");
  if (!cleaned) return null;
  const patterns: Record<BaseType, RegExp> = {
    10: /^[0-9]+$/,
    2: /^[01]+$/,
    8: /^[0-7]+$/,
    16: /^[0-9a-fA-F]+$/,
  };
  if (!patterns[base].test(cleaned)) return null;

  const prefix = base === 16 ? "0x" : base === 8 ? "0o" : base === 2 ? "0b" : "";
  try {
    return BigInt(prefix + cleaned);
  } catch {
    return null;
  }
}

export default function NumberSystemConverterModule() {
  const [input, setInput] = useState("255");
  const [fromBase, setFromBase] = useState<BaseType>(10);
  const [copiedBase, setCopiedBase] = useState<number | null>(null);

  const parsed = useMemo(() => parseBigIntBase(input, fromBase), [input, fromBase]);

  async function copyVal(base: number, val: string) {
    await navigator.clipboard?.writeText(val);
    setCopiedBase(base);
    setTimeout(() => setCopiedBase(null), 1200);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Input Base
          </label>
          <select
            value={fromBase}
            onChange={(e) => setFromBase(Number(e.target.value) as BaseType)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            <option value={10}>Decimal (Base 10)</option>
            <option value={2}>Binary (Base 2)</option>
            <option value={8}>Octal (Base 8)</option>
            <option value={16}>Hexadecimal (Base 16)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Integer Value
          </label>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter a non-negative integer..."
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 font-mono text-sm"
          />
        </div>
      </div>

      {input.trim() && parsed === null ? (
        <Alert variant="error">
          Invalid digit for Base {fromBase}. Check your input characters.
        </Alert>
      ) : (
        parsed !== null && (
          <div className="grid gap-3 sm:grid-cols-2">
            {(
              [
                { base: 10, label: "Decimal (Base 10)", val: parsed.toString(10) },
                { base: 2, label: "Binary (Base 2)", val: parsed.toString(2) },
                { base: 8, label: "Octal (Base 8)", val: parsed.toString(8) },
                {
                  base: 16,
                  label: "Hexadecimal (Base 16)",
                  val: parsed.toString(16).toUpperCase(),
                },
              ] as const
            ).map((item) => (
              <div
                key={item.base}
                className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5"
              >
                <div className="min-w-0">
                  <p className="text-xs text-[var(--text-muted)]">{item.label}</p>
                  <p className="mt-0.5 truncate font-mono text-base font-semibold text-[var(--text-primary)]">
                    {item.val}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyVal(item.base, item.val)}
                  aria-label={`Copy ${item.label}`}
                  className="rounded border border-[var(--border-default)] bg-[var(--bg-surface)] p-2 text-[var(--text-secondary)] hover:border-[var(--accent-primary)] cursor-pointer"
                >
                  {copiedBase === item.base ? (
                    <Check className="h-4 w-4 text-[var(--status-success)]" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
