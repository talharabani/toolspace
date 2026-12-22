"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Loader2, Wand2 } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";

interface GrammarIssue {
  id: string;
  title: string;
  original: string;
  suggestion: string;
  explanation?: string;
  apply?: (text: string) => string;
}

const CONTRACTION_FIXES: [RegExp, string, string, string][] = [
  [/\bdont\b/gi, "don't", "dont", "don't"],
  [/\bdoesnt\b/gi, "doesn't", "doesnt", "doesn't"],
  [/\bdidnt\b/gi, "didn't", "didnt", "didn't"],
  [/\bcant\b/gi, "can't", "cant", "can't"],
  [/\bwont\b/gi, "won't", "wont", "won't"],
  [/\bisnt\b/gi, "isn't", "isnt", "isn't"],
  [/\barent\b/gi, "aren't", "arent", "aren't"],
  [/\bwasnt\b/gi, "wasn't", "wasnt", "wasn't"],
  [/\bwerent\b/gi, "weren't", "werent", "weren't"],
  [/\bhavent\b/gi, "haven't", "havent", "haven't"],
  [/\bhasnt\b/gi, "hasn't", "hasnt", "hasn't"],
  [/\bim\b/gi, "I'm", "im", "I'm"],
  [/\bive\b/gi, "I've", "ive", "I've"],
];

function findLocalGrammarIssues(text: string): GrammarIssue[] {
  const issues: GrammarIssue[] = [];
  if (!text.trim()) return issues;

  if (/\bI\s+has\b/g.test(text)) {
    issues.push({
      id: "i-has",
      title: "Subject-verb agreement ('I' takes 'have')",
      original: "I has",
      suggestion: "I have",
      apply: (t) => t.replace(/\bI\s+has\b/g, "I have"),
    });
  }

  if (/\b(he|she|it)\s+don'?t\b/i.test(text)) {
    const m = text.match(/\b(he|she|it)\s+don'?t\b/i);
    if (m) {
      issues.push({
        id: "third-person-dont",
        title: "Subject-verb agreement (use 'doesn't' with he/she/it)",
        original: m[0],
        suggestion: `${m[1]} doesn't`,
        apply: (t) => t.replace(/\b(he|she|it)\s+don'?t\b/gi, "$1 doesn't"),
      });
    }
  }

  if (/\b(they|we|you)\s+(is|was|has)\b/i.test(text)) {
    const m = text.match(/\b(they|we|you)\s+(is|was|has)\b/i);
    if (m) {
      const fixMap: Record<string, string> = { is: "are", was: "were", has: "have" };
      const fixedVerb = fixMap[m[2].toLowerCase()] || m[2];
      issues.push({
        id: "plural-agreement",
        title: "Subject-verb agreement",
        original: m[0],
        suggestion: `${m[1]} ${fixedVerb}`,
        apply: (t) =>
          t.replace(/\b(they|we|you)\s+(is|was|has)\b/gi, (_, subj: string, verb: string) => {
            const rep = fixMap[verb.toLowerCase()] || verb;
            return `${subj} ${rep}`;
          }),
      });
    }
  }

  for (const [pattern, replacement, orig, sugg] of CONTRACTION_FIXES) {
    if (pattern.test(text)) {
      issues.push({
        id: `contraction-${orig}`,
        title: `Missing apostrophe in '${orig}'`,
        original: orig,
        suggestion: sugg,
        apply: (t) => t.replace(pattern, replacement),
      });
    }
  }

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
  const [aiIssues, setAiIssues] = useState<GrammarIssue[] | null>(null);
  const [aiCorrectedText, setAiCorrectedText] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const localIssues = useMemo(() => findLocalGrammarIssues(text), [text]);
  const issues = aiIssues ?? localIssues;

  async function handleDeepCheck() {
    if (!text.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/tools/groq-writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "grammar",
          text,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          correctedText?: string;
          issues?: Array<{
            title?: string;
            original?: string;
            suggestion?: string;
            explanation?: string;
          }>;
        };
        if (Array.isArray(data.issues)) {
          setAiIssues(
            data.issues.map((item, idx) => ({
              id: `ai-${idx}`,
              title: item.title || "Grammar issue",
              original: item.original || "",
              suggestion: item.suggestion || "",
              explanation: item.explanation,
            }))
          );
          setAiCorrectedText(data.correctedText || null);
          return;
        }
      }
      setAiIssues(null);
      setAiCorrectedText(null);
    } catch {
      setError("AI deep check unavailable; showing local grammar scan.");
    } finally {
      setLoading(false);
    }
  }

  function handleFixAll() {
    if (aiCorrectedText) {
      setText(aiCorrectedText);
      setAiIssues([]);
      setAiCorrectedText(null);
      return;
    }
    let updated = text;
    for (const issue of localIssues) {
      if (issue.apply) updated = issue.apply(updated);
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
        onChange={(e) => {
          setText(e.target.value);
          setAiIssues(null);
          setAiCorrectedText(null);
        }}
        placeholder="Paste or type your text to check grammar and punctuation..."
        aria-label="Text to check grammar"
        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
      />

      {error && <Alert variant="warning">{error}</Alert>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-medium text-[var(--text-secondary)]">
          {text.trim()
            ? `${issues.length} issue(s) detected`
            : "Enter text above to scan"}
        </span>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={handleDeepCheck}
            disabled={!text.trim() || loading}
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
            {loading ? "Checking..." : "Check Grammar (AI)"}
          </Button>
          {issues.length > 0 && (
            <Button type="button" size="sm" onClick={handleFixAll}>
              <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
              Fix All Issues
            </Button>
          )}
          <Button type="button" size="sm" variant="secondary" onClick={handleCopy} disabled={!text}>
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy Text"}
          </Button>
        </div>
      </div>

      {text.trim() && issues.length === 0 && (
        <Alert variant="success">
          No grammar or punctuation issues detected.
        </Alert>
      )}

      {issues.length > 0 && (
        <div className="space-y-2.5">
          {issues.map((issue) => (
            <div
              key={issue.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-4 py-3 text-sm"
            >
              <div>
                <p className="font-medium text-[var(--text-primary)]">{issue.title}</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {issue.original ? (
                    <>
                      <span className="line-through text-red-700">{issue.original}</span>{" "}
                      → <span className="font-medium text-emerald-700">{issue.suggestion}</span>
                    </>
                  ) : (
                    issue.suggestion
                  )}
                  {issue.explanation ? ` — ${issue.explanation}` : ""}
                </p>
              </div>
              {issue.apply && (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => setText((prev) => issue.apply!(prev))}
                >
                  Apply Fix
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
