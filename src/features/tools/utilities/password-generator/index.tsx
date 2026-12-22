"use client";

import { useState } from "react";
import { Check, Copy, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

function generatePassword(
  length: number,
  opts: { upper: boolean; lower: boolean; numbers: boolean; symbols: boolean; noAmbiguous: boolean }
): string {
  let chars = "";
  if (opts.upper) chars += opts.noAmbiguous ? "ABCDEFGHJKLMNPQRSTUVWXYZ" : "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if (opts.lower) chars += opts.noAmbiguous ? "abcdefghijkmnopqrstuvwxyz" : "abcdefghijklmnopqrstuvwxyz";
  if (opts.numbers) chars += opts.noAmbiguous ? "23456789" : "0123456789";
  if (opts.symbols) chars += "!@#$%^&*()-_=+[]{}?";
  if (!chars) chars = "abcdefghijklmnopqrstuvwxyz";

  const array = new Uint32Array(length);
  crypto.getRandomValues(array);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += chars[array[i] % chars.length];
  }
  return out;
}

export default function PasswordGeneratorModule() {
  const [length, setLength] = useState(16);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [noAmbiguous, setNoAmbiguous] = useState(false);
  const [password, setPassword] = useState(() =>
    generatePassword(16, { upper: true, lower: true, numbers: true, symbols: true, noAmbiguous: false })
  );
  const [copied, setCopied] = useState(false);

  function regenerate(
    l = length,
    u = upper,
    lo = lower,
    n = numbers,
    s = symbols,
    na = noAmbiguous
  ) {
    setPassword(generatePassword(l, { upper: u, lower: lo, numbers: n, symbols: s, noAmbiguous: na }));
  }

  async function handleCopy() {
    await navigator.clipboard?.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const strength =
    length >= 16 && [upper, lower, numbers, symbols].filter(Boolean).length >= 3
      ? "Strong"
      : length >= 12
        ? "Good"
        : "Fair";

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="text"
          readOnly
          value={password}
          aria-label="Generated password"
          className="h-12 flex-1 rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] px-4 font-mono text-base font-semibold text-[var(--text-primary)]"
        />
        <div className="flex gap-2">
          <Button type="button" onClick={() => regenerate()}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Regenerate
          </Button>
          <Button type="button" variant="secondary" onClick={handleCopy}>
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-xs">
          <span className="font-medium text-[var(--text-secondary)]">
            Length: {length} characters
          </span>
          <span className="font-semibold text-[var(--accent-primary)]">
            Strength: {strength}
          </span>
        </div>
        <input
          type="range"
          min={6}
          max={64}
          value={length}
          onChange={(e) => {
            const val = Number(e.target.value);
            setLength(val);
            regenerate(val);
          }}
          className="w-full accent-[var(--accent-primary)]"
        />
      </div>

      <div className="flex flex-wrap gap-4 text-xs sm:text-sm">
        {[
          { label: "Uppercase (A-Z)", val: upper, set: setUpper, key: "u" },
          { label: "Lowercase (a-z)", val: lower, set: setLower, key: "lo" },
          { label: "Numbers (0-9)", val: numbers, set: setNumbers, key: "n" },
          { label: "Symbols (!@#$)", val: symbols, set: setSymbols, key: "s" },
          { label: "Exclude ambiguous (0O1lI)", val: noAmbiguous, set: setNoAmbiguous, key: "na" },
        ].map((opt) => (
          <label key={opt.key} className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={opt.val}
              onChange={(e) => {
                opt.set(e.target.checked);
                regenerate(
                  length,
                  opt.key === "u" ? e.target.checked : upper,
                  opt.key === "lo" ? e.target.checked : lower,
                  opt.key === "n" ? e.target.checked : numbers,
                  opt.key === "s" ? e.target.checked : symbols,
                  opt.key === "na" ? e.target.checked : noAmbiguous
                );
              }}
            />
            <span>{opt.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
