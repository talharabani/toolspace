"use client";

import { useState } from "react";
import { degrees, PDFDocument } from "pdf-lib";
import { Download, RotateCcw, RotateCw, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import { loadPdfJs, triggerBlobDownload } from "@/lib/utilities/file-helpers";

interface PageThumb {
  pageNumber: number;
  dataUrl: string;
  rotation: number;
}

export default function RotatePdfModule() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PageThumb[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setError(null);
    setSuccess(null);
    setPages([]);
    setIsProcessing(true);

    try {
      const pdfjs = await loadPdfJs();
      const buffer = await f.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: buffer }).promise;
      const thumbs: PageThumb[] = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 0.45 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        const ctx = canvas.getContext("2d");
        if (!ctx) continue;

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport, canvas }).promise;

        thumbs.push({
          pageNumber: i,
          dataUrl: canvas.toDataURL("image/jpeg", 0.75),
          rotation: 0,
        });
      }

      setFile(f);
      setPages(thumbs);
    } catch {
      setError("Could not read this PDF. Ensure it is not password-protected.");
    } finally {
      setIsProcessing(false);
    }
  }

  function rotateAll(delta: number) {
    setPages((prev) =>
      prev.map((p) => ({ ...p, rotation: (p.rotation + delta + 360) % 360 }))
    );
  }

  function rotatePage(idx: number, delta: number) {
    setPages((prev) =>
      prev.map((p, i) =>
        i === idx ? { ...p, rotation: (p.rotation + delta + 360) % 360 } : p
      )
    );
  }

  async function handleSave() {
    if (!file || pages.length === 0) return;
    setIsProcessing(true);
    setError(null);
    setSuccess(null);

    try {
      const buf = await file.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      const pdfPages = doc.getPages();

      pages.forEach((p, idx) => {
        if (p.rotation !== 0 && pdfPages[idx]) {
          const current = pdfPages[idx].getRotation().angle;
          pdfPages[idx].setRotation(degrees((current + p.rotation) % 360));
        }
      });

      const outBytes = await doc.save();
      const blob = new Blob([new Uint8Array(outBytes)], {
        type: "application/pdf",
      });
      triggerBlobDownload(blob, `rotated-${file.name}`);
      setSuccess("Rotated PDF saved and downloaded.");
    } catch {
      setError("Failed to save rotated PDF.");
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {file ? `${file.name} (${pages.length} pages)` : "Select a PDF file to rotate pages"}
        </p>
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>{isProcessing ? "Loading..." : "Choose PDF"}</span>
          <input
            type="file"
            accept="application/pdf"
            onChange={handleSelect}
            disabled={isProcessing}
            className="sr-only"
          />
        </label>
      </div>

      {pages.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => rotateAll(-90)}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Rotate All 90° Left
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={() => rotateAll(90)}>
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                Rotate All 90° Right
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={() => rotateAll(180)}>
                Rotate All 180°
              </Button>
            </div>
            <Button type="button" onClick={handleSave} loading={isProcessing}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Save &amp; Download PDF
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {pages.map((page, idx) => (
              <div
                key={page.pageNumber}
                className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 space-y-2.5 text-center"
              >
                <div className="flex h-40 items-center justify-center overflow-hidden rounded bg-white p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={page.dataUrl}
                    alt={`Page ${page.pageNumber}`}
                    style={{ transform: `rotate(${page.rotation}deg)` }}
                    className="max-h-36 w-auto transition-transform"
                  />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--text-secondary)]">
                    Page {page.pageNumber} ({page.rotation}°)
                  </span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => rotatePage(idx, -90)}
                      aria-label={`Rotate page ${page.pageNumber} left`}
                      className="rounded border border-[var(--border-default)] bg-[var(--bg-surface)] p-1 hover:border-[var(--accent-primary)] cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => rotatePage(idx, 90)}
                      aria-label={`Rotate page ${page.pageNumber} right`}
                      className="rounded border border-[var(--border-default)] bg-[var(--bg-surface)] p-1 hover:border-[var(--accent-primary)] cursor-pointer"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
    </div>
  );
}
