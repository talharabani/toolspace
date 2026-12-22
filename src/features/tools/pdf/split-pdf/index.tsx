"use client";

import { useState } from "react";
import JSZip from "jszip";
import { PDFDocument } from "pdf-lib";
import { Download, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import { triggerBlobDownload } from "@/lib/utilities/file-helpers";

function parsePageRanges(input: string, maxPages: number): number[] {
  const indices = new Set<number>();
  const parts = input.split(",").map((s) => s.trim()).filter(Boolean);

  for (const part of parts) {
    if (part.includes("-")) {
      const [startStr, endStr] = part.split("-").map((s) => s.trim());
      const start = Number(startStr);
      const end = Number(endStr);
      if (
        Number.isInteger(start) &&
        Number.isInteger(end) &&
        start >= 1 &&
        end <= maxPages &&
        start <= end
      ) {
        for (let p = start; p <= end; p++) indices.add(p - 1);
      } else {
        throw new Error(`Invalid range "${part}". Valid pages: 1-${maxPages}.`);
      }
    } else {
      const page = Number(part);
      if (Number.isInteger(page) && page >= 1 && page <= maxPages) {
        indices.add(page - 1);
      } else {
        throw new Error(`Invalid page "${part}". Valid pages: 1-${maxPages}.`);
      }
    }
  }

  return Array.from(indices).sort((a, b) => a - b);
}

export default function SplitPdfModule() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [mode, setMode] = useState<"range" | "all">("range");
  const [rangeInput, setRangeInput] = useState("1");
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setError(null);
    setSuccess(null);

    try {
      const buf = await f.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      setFile(f);
      setPageCount(doc.getPageCount());
      setRangeInput(doc.getPageCount() > 1 ? `1-${doc.getPageCount()}` : "1");
    } catch {
      setError("Could not read this PDF. Ensure it is not password-protected.");
    }
  }

  async function handleSplit() {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    setSuccess(null);

    try {
      const buf = await file.arrayBuffer();
      const srcDoc = await PDFDocument.load(buf);

      if (mode === "range") {
        const indices = parsePageRanges(rangeInput, pageCount);
        if (indices.length === 0) {
          throw new Error("Enter at least one valid page number.");
        }
        const outDoc = await PDFDocument.create();
        const pages = await outDoc.copyPages(srcDoc, indices);
        pages.forEach((p) => outDoc.addPage(p));
        const bytes = await outDoc.save();
        const blob = new Blob([new Uint8Array(bytes)], {
          type: "application/pdf",
        });
        triggerBlobDownload(blob, `split-${file.name}`);
        setSuccess(`Extracted ${indices.length} page(s) into a new PDF.`);
      } else {
        const zip = new JSZip();
        const base = file.name.replace(/\.pdf$/i, "");
        for (let i = 0; i < pageCount; i++) {
          const single = await PDFDocument.create();
          const [page] = await single.copyPages(srcDoc, [i]);
          single.addPage(page);
          const bytes = await single.save();
          zip.file(`${base}-page-${i + 1}.pdf`, bytes);
        }
        const zipBlob = await zip.generateAsync({ type: "blob" });
        triggerBlobDownload(zipBlob, `${base}-split-pages.zip`);
        setSuccess(`Split all ${pageCount} pages into a ZIP archive.`);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to split this PDF."
      );
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {file ? `${file.name} (${pageCount} pages)` : "Select a PDF file to split"}
        </p>
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>Choose PDF</span>
          <input
            type="file"
            accept="application/pdf"
            onChange={handleSelect}
            className="sr-only"
          />
        </label>
      </div>

      {file && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="radio"
                name="split-mode"
                checked={mode === "range"}
                onChange={() => setMode("range")}
              />
              <span>Extract page range</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="radio"
                name="split-mode"
                checked={mode === "all"}
                onChange={() => setMode("all")}
              />
              <span>Split every page into separate PDFs (ZIP)</span>
            </label>
          </div>

          {mode === "range" && (
            <div>
              <label
                htmlFor="split-range"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Pages to extract (e.g. 1-3, 5)
              </label>
              <input
                id="split-range"
                type="text"
                value={rangeInput}
                onChange={(e) => setRangeInput(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
            </div>
          )}

          <Button type="button" onClick={handleSplit} loading={isProcessing}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Split &amp; Download
          </Button>
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
    </div>
  );
}
