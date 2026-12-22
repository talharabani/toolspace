"use client";

import { useState } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { Download, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import { formatBytes, triggerBlobDownload } from "@/lib/utilities/file-helpers";

type Position =
  | "bottom-center"
  | "bottom-right"
  | "bottom-left"
  | "top-center"
  | "top-right";

type NumberFormat = "n" | "page-n" | "n-of-total" | "page-n-of-total";

export default function AddPageNumbersModule() {
  const [file, setFile] = useState<File | null>(null);
  const [position, setPosition] = useState<Position>("bottom-center");
  const [format, setFormat] = useState<NumberFormat>("n-of-total");
  const [startNumber, setStartNumber] = useState<number>(1);
  const [fontSize, setFontSize] = useState<number>(11);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setFile(f);
    setError(null);
    setSuccess(null);
  }

  async function handleApply() {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    setSuccess(null);

    try {
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const pages = doc.getPages();
      const total = pages.length;
      const margin = 28;

      pages.forEach((page, idx) => {
        const num = startNumber + idx;
        const totalDisplay = startNumber + total - 1;
        let label = `${num}`;
        if (format === "page-n") label = `Page ${num}`;
        else if (format === "n-of-total") label = `${num} / ${totalDisplay}`;
        else if (format === "page-n-of-total")
          label = `Page ${num} of ${totalDisplay}`;

        const { width, height } = page.getSize();
        const textWidth = font.widthOfTextAtSize(label, fontSize);

        let x = (width - textWidth) / 2;
        if (position.endsWith("left")) x = margin;
        if (position.endsWith("right")) x = width - textWidth - margin;

        const y = position.startsWith("top")
          ? height - margin - fontSize
          : margin;

        page.drawText(label, {
          x,
          y,
          size: fontSize,
          font,
          color: rgb(0.2, 0.22, 0.2),
        });
      });

      const outBytes = await doc.save();
      const blob = new Blob([new Uint8Array(outBytes)], {
        type: "application/pdf",
      });
      triggerBlobDownload(blob, `numbered-${file.name}`);
      setSuccess(`Added page numbers to ${total} page(s).`);
    } catch {
      setError("Could not add page numbers. Ensure the PDF is not password-protected.");
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {file
            ? `${file.name} (${formatBytes(file.size)})`
            : "Select a PDF file to add page numbers"}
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
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Position
              </label>
              <select
                value={position}
                onChange={(e) => setPosition(e.target.value as Position)}
                className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
              >
                <option value="bottom-center">Bottom Center</option>
                <option value="bottom-right">Bottom Right</option>
                <option value="bottom-left">Bottom Left</option>
                <option value="top-center">Top Center</option>
                <option value="top-right">Top Right</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Format
              </label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as NumberFormat)}
                className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
              >
                <option value="n">1, 2, 3</option>
                <option value="page-n">Page 1, Page 2</option>
                <option value="n-of-total">1 / 10</option>
                <option value="page-n-of-total">Page 1 of 10</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Start Number
              </label>
              <input
                type="number"
                min={1}
                value={startNumber}
                onChange={(e) => setStartNumber(Math.max(1, Number(e.target.value)))}
                className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Font Size ({fontSize} pt)
              </label>
              <input
                type="number"
                min={8}
                max={24}
                value={fontSize}
                onChange={(e) => setFontSize(Math.min(24, Math.max(8, Number(e.target.value))))}
                className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
            </div>
          </div>

          <Button type="button" onClick={handleApply} loading={isProcessing}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Add Page Numbers &amp; Download
          </Button>
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
    </div>
  );
}
