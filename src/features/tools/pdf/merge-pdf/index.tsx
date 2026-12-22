"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { ArrowDown, ArrowUp, Download, Trash2, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import { formatBytes, triggerBlobDownload } from "@/lib/utilities/file-helpers";

export default function MergePdfModule() {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    setSuccessMsg(null);
    const chosen = Array.from(e.target.files ?? []).filter(
      (f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")
    );
    if (chosen.length === 0) {
      setError("Please select valid PDF files.");
      return;
    }
    setFiles((prev) => [...prev, ...chosen]);
    e.target.value = "";
  }

  function move(idx: number, delta: -1 | 1) {
    setFiles((prev) => {
      const next = idx + delta;
      if (next < 0 || next >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(next, 0, item);
      return copy;
    });
  }

  async function handleMerge() {
    if (files.length < 2) {
      setError("Select at least two PDF files to merge.");
      return;
    }
    setIsProcessing(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const merged = await PDFDocument.create();
      for (const file of files) {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const copiedPages = await merged.copyPages(doc, doc.getPageIndices());
        copiedPages.forEach((p) => merged.addPage(p));
      }
      const outBytes = await merged.save();
      const blob = new Blob([new Uint8Array(outBytes)], {
        type: "application/pdf",
      });
      triggerBlobDownload(blob, "toolspace-merged.pdf");
      setSuccessMsg(
        `Merged ${files.length} files (${merged.getPageCount()} pages, ${formatBytes(blob.size)}).`
      );
    } catch {
      setError("Could not merge PDFs. Ensure none of the files are password-protected.");
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          Add PDF files to combine in order
        </p>
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>Select PDFs</span>
          <input
            type="file"
            accept="application/pdf"
            multiple
            onChange={handleSelect}
            className="sr-only"
          />
        </label>
      </div>

      {files.length > 0 && (
        <div className="space-y-4">
          <ul className="divide-y divide-[var(--border-default)] rounded-lg border border-[var(--border-default)]">
            {files.map((file, idx) => (
              <li
                key={`${file.name}-${idx}`}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
              >
                <span className="min-w-0 flex-1 truncate text-[var(--text-primary)]">
                  {idx + 1}. {file.name}{" "}
                  <span className="text-xs text-[var(--text-muted)]">
                    ({formatBytes(file.size)})
                  </span>
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => move(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move up"
                    className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(idx, 1)}
                    disabled={idx === files.length - 1}
                    aria-label="Move down"
                    className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setFiles((p) => p.filter((_, i) => i !== idx))}
                    aria-label="Remove PDF"
                    className="rounded p-1 text-[var(--status-error)] hover:bg-[var(--status-error-bg)] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-3">
            <Button type="button" onClick={handleMerge} loading={isProcessing}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Merge &amp; Download PDF
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setFiles([]);
                setError(null);
                setSuccessMsg(null);
              }}
            >
              Clear
            </Button>
          </div>
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}
      {successMsg && <Alert variant="success">{successMsg}</Alert>}
    </div>
  );
}
