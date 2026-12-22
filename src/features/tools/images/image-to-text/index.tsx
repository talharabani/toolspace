"use client";

import { useState } from "react";
import { Check, Copy, Download, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import { readFileAsDataUrl, triggerBlobDownload } from "@/lib/utilities/file-helpers";

export default function ImageToTextModule() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [hasCompleted, setHasCompleted] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setError(null);
    setText("");
    setHasCompleted(false);
    setFileName(f.name);
    setIsProcessing(true);
    setProgress("Loading OCR engine...");

    try {
      const url = await readFileAsDataUrl(f);
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng", 1, {
        logger: (m: { status?: string; progress?: number }) => {
          if (m.status === "recognizing text" && typeof m.progress === "number") {
            setProgress(`Extracting text... ${Math.round(m.progress * 100)}%`);
          }
        },
      });
      try {
        const res = await worker.recognize(url);
        const extracted = res.data.text.trim();
        setText(extracted);
        setHasCompleted(true);
        setProgress(
          extracted
            ? "Extraction complete"
            : "Extraction complete — no readable text found"
        );
      } finally {
        await worker.terminate();
      }
    } catch {
      setError("Could not extract text from this image.");
      setProgress(null);
    } finally {
      setIsProcessing(false);
    }
  }

  async function handleCopy() {
    if (!text) return;
    await navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {fileName ? `File: ${fileName}` : "Select an image (JPG, PNG, WebP) to extract text"}
        </p>
        {progress && <p className="mt-1 text-xs text-[var(--text-muted)]">{progress}</p>}
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>{isProcessing ? "Extracting..." : "Choose Image"}</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleSelect}
            disabled={isProcessing}
            className="sr-only"
          />
        </label>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {hasCompleted && (
        <div className="space-y-3">
          {!text && (
            <Alert variant="warning">
              No readable text was detected in this image. Try a sharper, higher-contrast image.
            </Alert>
          )}
          <textarea
            rows={9}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Extracted text will appear here..."
            aria-label="Extracted text"
            className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed"
          />
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={handleCopy}
              disabled={!text}
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied" : "Copy Text"}
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={!text}
              onClick={() =>
                triggerBlobDownload(
                  new Blob([text], { type: "text/plain;charset=utf-8" }),
                  "extracted-text.txt"
                )
              }
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download .txt
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
