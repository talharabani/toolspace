"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Wand2 } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";

interface GrammarIssue {
  id: string;
  title: string;
  original: string;
  suggestion: string;
  apply: (text: string) => string;
}

function findGrammarIssues(text: string): GrammarIssue[] {
  const issues: GrammarIssue[] = [];
  if (!text.trim()) return issues;

  if (/[ ]{2,}/.test(text)) {
    issues.push({
      id: "double-space",
      title: "Extra consecutive spaces",
      original: "Multiple spaces",
      suggestion: "Single space",
      apply: (t) => t.replace(/[ ]{2,}/g, " "),
    });
  }

  const repeatedMatch = text.match(/\b([a-z]+)\s+\1\b/i);
  if (repeatedMatch) {
    issues.push({
      id: "repeated-word",
      title: "Repeated consecutive word",
      original: repeatedMatch[0],
      suggestion: repeatedMatch[1],
      apply: (t) => t.replace(/\b([a-z]+)\s+\1\b/gi, "$1"),
    });
  }

  if (/\bi\b/.test(text)) {
    issues.push({
      id: "lowercase-i",
      title: "Uncapitalized pronoun 'I'",
      original: "i",
      suggestion: "I",
      apply: (t) => t.replace(/\bi\b/g, "I"),
    });
  }

  if (/\b(should|could|would|must)\s+of\b/i.test(text)) {
    issues.push({
      id: "modal-of",
      title: "Use 'have' instead of 'of' after modal verbs",
      original: "should/could/would of",
      suggestion: "should/could/would have",
      apply: (t) => t.replace(/\b(should|could|would|must)\s+of\b/gi, "$1 have"),
    });
  }

  if (/\ba\s+([aeiou][a-z]*)\b/i.test(text)) {
    const m = text.match(/\ba\s+([aeiou][a-z]*)\b/i);
    if (m && !/^(uni|use|user|euro|one)/i.test(m[1])) {
      issues.push({
        id: "article-an",
        title: "Use 'an' before vowel sound",
        original: m[0],
        suggestion: `an ${m[1]}`,
        apply: (t) =>
          t.replace(/\ba\s+([aeiou][a-z]*)\b/gi, (full, word: string) =>
            /^(uni|use|user|euro|one)/i.test(word) ? full : `an ${word}`
          ),
      });
    }
  }

  if (/\balot\b/i.test(text)) {
    issues.push({
      id: "alot",
      title: "'alot' should be two words",
      original: "alot",
      suggestion: "a lot",
      apply: (t) => t.replace(/\balot\b/gi, "a lot"),
    });
  }

  if (/[,.!?][A-Za-z]/.test(text)) {
    issues.push({
      id: "missing-space-punct",
      title: "Missing space after punctuation",
      original: "word.Next",
      suggestion: "word. Next",
      apply: (t) => t.replace(/([,.!?])([A-Za-z])/g, "$1 $2"),
    });
  }

  if (/(^\s*[a-z]|[.!?]\s+[a-z])/.test(text)) {
    issues.push({
      id: "sentence-cap",
      title: "Sentence should start with a capital letter",
      original: "lowercase start",
      suggestion: "Capitalized start",
      apply: (t) =>
        t.replace(/(^\s*[a-z]|[.!?]\s+[a-z])/g, (m) => m.toUpperCase()),
    });
  }

  return issues;
}

export default function GrammarCheckerModule() {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);

  const issues = useMemo(() => findGrammarIssues(text), [text]);

  function handleFixAll() {
    let updated = text;
    for (const issue of issues) {
      updated = issue.apply(updated);
    }
    setText(updated);
  }

  async function handleCopy() {
    if (!text) return;
    await navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <textarea
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste or type your text to check grammar and punctuation..."
        aria-label="Text to check grammar"
        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-medium text-[var(--text-secondary)]">
          {text.trim()
            ? `${issues.length} issue(s) detected`
            : "Enter text above to scan"}
        </span>
        <div className="flex gap-2">
          {issues.length > 0 && (
            <Button type="button" size="sm" onClick={handleFixAll}>
              <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
              Fix All ({issues.length})
            </Button>
          )}
          <Button type="button" variant="secondary" size="sm" onClick={handleCopy} disabled={!text}>
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
      </div>

      {text.trim() && issues.length === 0 && (
        <Alert variant="success">No common grammar or spacing issues detected.</Alert>
      )}

      {issues.length > 0 && (
        <ul className="space-y-2">
          {issues.map((issue) => (
            <li
              key={issue.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-4 py-3 text-sm"
            >
              <div>
                <p className="font-medium text-[var(--text-primary)]">{issue.title}</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Found: <code>{issue.original}</code> → Suggested:{" "}
                  <strong className="text-[var(--accent-primary)]">
                    {issue.suggestion}
                  </strong>
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => setText((t) => issue.apply(t))}
              >
                Fix
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
