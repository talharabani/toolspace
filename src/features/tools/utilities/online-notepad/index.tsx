"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, Copy, Download, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Primitives";
import { triggerBlobDownload } from "@/lib/utilities/file-helpers";

const STORAGE_KEY = "toolspace_online_notepad_v1";
const emptySubscribe = () => () => {};

export default function OnlineNotepadModule() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [text, setText] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return localStorage.getItem(STORAGE_KEY) ?? "";
  });
  const [copied, setCopied] = useState(false);

  function handleChange(val: string) {
    setText(val);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, val);
    }
  }

  async function handleCopy() {
    if (!text) return;
    await navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
        <span>
          {isClient ? "Auto-saved locally in your browser" : "Loading notepad..."}
        </span>
        <span>
          {words} words &middot; {text.length} characters
        </span>
      </div>

      <textarea
        rows={14}
        value={text}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Start typing your notes here..."
        aria-label="Online notepad editor"
        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 text-sm leading-relaxed text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
      />

      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" size="sm" variant="secondary" onClick={handleCopy} disabled={!text}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy"}
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={() =>
            triggerBlobDownload(
              new Blob([text], { type: "text/plain;charset=utf-8" }),
              "notes.txt"
            )
          }
          disabled={!text}
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Download .txt
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => handleChange("")} disabled={!text}>
          <Trash2 className="h-4 w-4" />
          Clear
        </Button>
      </div>
    </div>
  );
}
