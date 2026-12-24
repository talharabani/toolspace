"use client";

import { useMemo, useState } from "react";
import { Alert } from "@/components/ui/Primitives";

export default function RegexTesterModule() {
  const [pattern, setPattern] = useState("(\\w+)@([\\w.-]+\\.[a-zA-Z]{2,})");
  const [flags, setFlags] = useState("g");
  const [testText, setTestText] = useState(
    "Contact support@toolspace.org or copyright@toolspace.org for details."
  );

  const evaluation = useMemo(() => {
    if (!pattern) return { ok: true as const, matches: [] };
    if (pattern.length > 500) {
      return {
        ok: false as const,
        error: "Pattern exceeds 500 characters safety limit.",
      };
    }
    if (testText.length > 50_000) {
      return {
        ok: false as const,
        error: "Test string exceeds 50,000 characters safety limit.",
      };
    }
    // Guard against obvious nested quantifiers that cause catastrophic backtracking (ReDoS)
    if (/\([^)]*[+*][^)]*\)[+*{]/.test(pattern)) {
      return {
        ok: false as const,
        error:
          "Nested quantifiers detected (e.g. (a+)+). Simplify pattern to avoid catastrophic backtracking.",
      };
    }
    try {
      const safeFlags = flags.includes("g") ? flags : flags + "g";
      const regex = new RegExp(pattern, safeFlags);
      const matches: { match: string; index: number; groups: string[] }[] = [];
      let m: RegExpExecArray | null;
      let guard = 0;

      while ((m = regex.exec(testText)) !== null && guard < 200) {
        guard++;
        matches.push({
          match: m[0],
          index: m.index,
          groups: m.slice(1).map((g) => g ?? ""),
        });
        if (m[0].length === 0) regex.lastIndex++;
      }

      return { ok: true as const, matches };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : "Invalid regular expression.",
      };
    }
  }, [pattern, flags, testText]);

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_110px]">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Regular Expression Pattern
          </label>
          <input
            type="text"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            spellCheck={false}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 font-mono text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Flags
          </label>
          <input
            type="text"
            value={flags}
            onChange={(e) => setFlags(e.target.value.replace(/[^gimsuy]/g, ""))}
            placeholder="gim"
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 font-mono text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[var(--text-secondary)]">
          Test String
        </label>
        <textarea
          rows={5}
          value={testText}
          onChange={(e) => setTestText(e.target.value)}
          spellCheck={false}
          className="mt-1.5 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
        />
      </div>

      {!evaluation.ok ? (
        <Alert variant="error">{evaluation.error}</Alert>
      ) : (
        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Matches ({evaluation.matches.length})
          </p>
          {evaluation.matches.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">No matches found.</p>
          ) : (
            <ul className="max-h-56 overflow-y-auto divide-y divide-[var(--border-default)] rounded-lg border border-[var(--border-default)]">
              {evaluation.matches.map((item, idx) => (
                <li
                  key={`${item.index}-${idx}`}
                  className="bg-[var(--bg-canvas)] px-3.5 py-2 text-xs font-mono space-y-1"
                >
                  <div className="flex justify-between">
                    <strong className="text-[var(--accent-primary)]">
                      {item.match || "(empty match)"}
                    </strong>
                    <span className="text-[var(--text-muted)]">
                      index {item.index}
                    </span>
                  </div>
                  {item.groups.length > 0 && (
                    <p className="text-[var(--text-secondary)]">
                      Groups: {item.groups.map((g, gi) => `$${gi + 1}="${g}"`).join(", ")}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
