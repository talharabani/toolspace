"use client";

import { useState } from "react";
import { ArrowLeftRight, Check, Copy, Languages } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";

const LANGUAGES = [
  "Auto-detect",
  "English",
  "Urdu",
  "Arabic",
  "Hindi",
  "Spanish",
  "French",
  "German",
  "Chinese",
  "Turkish",
  "Japanese",
  "Portuguese",
];

export default function LanguageTranslatorModule() {
  const [sourceLang, setSourceLang] = useState("Auto-detect");
  const [targetLang, setTargetLang] = useState("Urdu");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [modelUsed, setModelUsed] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleTranslate() {
    if (!input.trim()) return;
    setIsLoading(true);
    setError(null);
    setModelUsed(null);

    try {
      const res = await fetch("/api/tools/groq-translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input, sourceLang, targetLang }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Translation failed.");
        return;
      }
      setOutput(data.translated || "");
      setModelUsed(data.model || null);
    } catch {
      setError("Network error while translating.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCopy() {
    if (!output) return;
    await navigator.clipboard?.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] items-center">
        <select
          value={sourceLang}
          onChange={(e) => setSourceLang(e.target.value)}
          aria-label="Source language"
          className="h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
        >
          {LANGUAGES.map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => {
            if (sourceLang === "Auto-detect") return;
            setSourceLang(targetLang);
            setTargetLang(sourceLang);
          }}
          aria-label="Swap languages"
          className="mx-auto flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] cursor-pointer"
        >
          <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <select
          value={targetLang}
          onChange={(e) => setTargetLang(e.target.value)}
          aria-label="Target language"
          className="h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
        >
          {LANGUAGES.filter((l) => l !== "Auto-detect").map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <textarea
          rows={7}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter text in any language..."
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed"
        />
        <textarea
          rows={7}
          readOnly
          dir={targetLang === "Urdu" || targetLang === "Arabic" ? "rtl" : "ltr"}
          value={output}
          placeholder="Translation appears here..."
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed"
        />
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button type="button" onClick={handleTranslate} loading={isLoading} disabled={!input.trim()}>
            <Languages className="h-4 w-4" aria-hidden="true" />
            {isLoading ? "Translating..." : "Translate with Groq AI"}
          </Button>
          {modelUsed && (
            <span className="text-xs text-[var(--text-muted)]">Model: {modelUsed}</span>
          )}
        </div>
        <Button type="button" size="sm" variant="secondary" onClick={handleCopy} disabled={!output}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy Translation"}
        </Button>
      </div>
    </div>
  );
}
