"use client";

import { useMemo, useState } from "react";
import { Alert } from "@/components/ui/Primitives";

interface HeadingItem {
  level: number;
  text: string;
}

export default function HeadingCheckerModule() {
  const [html, setHtml] = useState(
    "<h1>Main Page Title</h1>\n<h2>Section One</h2>\n<h3>Subsection A</h3>\n<h2>Section Two</h2>"
  );

  const analysis = useMemo(() => {
    const headings: HeadingItem[] = [];
    const boundedHtml = html.slice(0, 200_000);
    const regex = /<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi;
    let m: RegExpExecArray | null;
    let guard = 0;
    while ((m = regex.exec(boundedHtml)) !== null && guard < 1000) {
      guard++;
      headings.push({
        level: Number(m[1]),
        text: m[2].replace(/<[^>]+>/g, "").trim() || "(empty)",
      });
    }

    const warnings: string[] = [];
    const h1Count = headings.filter((h) => h.level === 1).length;
    if (headings.length > 0 && h1Count === 0) {
      warnings.push("Missing primary <h1> heading.");
    } else if (h1Count > 1) {
      warnings.push(`Found ${h1Count} <h1> headings (prefer one clear <h1> per page).`);
    }

    for (let i = 1; i < headings.length; i++) {
      if (headings[i].level - headings[i - 1].level > 1) {
        warnings.push(
          `Skipped heading level from <h${headings[i - 1].level}> to <h${headings[i].level}>.`
        );
      }
    }

    return { headings, warnings };
  }, [html]);

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div>
        <label className="block text-xs font-medium text-[var(--text-secondary)]">
          Paste HTML Markup
        </label>
        <textarea
          rows={7}
          value={html}
          onChange={(e) => setHtml(e.target.value)}
          spellCheck={false}
          className="mt-1.5 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
        />
      </div>

      {analysis.warnings.length > 0 ? (
        <Alert variant="warning" title="Heading Hierarchy Warnings">
          <ul className="list-disc pl-4 space-y-1">
            {analysis.warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </Alert>
      ) : (
        analysis.headings.length > 0 && (
          <Alert variant="success">
            Clean heading hierarchy ({analysis.headings.length} headings checked).
          </Alert>
        )
      )}

      {analysis.headings.length > 0 && (
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Document Outline
          </p>
          <ul className="space-y-1.5 text-sm">
            {analysis.headings.map((h, idx) => (
              <li
                key={idx}
                style={{ paddingLeft: `${(h.level - 1) * 16}px` }}
                className="flex items-center gap-2"
              >
                <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-xs font-semibold text-[var(--accent-primary)]">
                  H{h.level}
                </span>
                <span className="text-[var(--text-primary)]">{h.text}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
