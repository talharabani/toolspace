"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Download, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import {
  formatBytes,
  loadPdfJs,
  triggerBlobDownload,
} from "@/lib/utilities/file-helpers";

type CompressionMode = "lossless" | "balanced" | "strong";

export default function CompressPdfModule() {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<CompressionMode>("balanced");
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<{
    original: number;
    compressed: number;
    blob: Blob;
    alreadyOptimal?: boolean;
  } | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setStats(null);
    setError(null);
    e.target.value = "";
  }

  async function handleCompress() {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    setStats(null);

    try {
      const buffer = await file.arrayBuffer();

      // Always compute lossless structure pass as baseline
      const doc = await PDFDocument.load(buffer.slice(0));
      const losslessBytes = await doc.save({ useObjectStreams: true });
      let bestBlob: Blob = new Blob([new Uint8Array(losslessBytes)], {
        type: "application/pdf",
      });

      if (mode !== "lossless") {
        const pdfjs = await loadPdfJs();
        const srcPdf = await pdfjs.getDocument({ data: buffer.slice(0) }).promise;
        const outPdf = await PDFDocument.create();

        const renderScale = mode === "balanced" ? 1.3 : 1.0;
        const jpgQuality = mode === "balanced" ? 0.72 : 0.5;

        for (let i = 1; i <= srcPdf.numPages; i++) {
          const page = await srcPdf.getPage(i);
          const viewport = page.getViewport({ scale: renderScale });
          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          const ctx = canvas.getContext("2d");
          if (!ctx) continue;

          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport, canvas }).promise;

          const jpgDataUrl = canvas.toDataURL("image/jpeg", jpgQuality);
          const jpgBytes = await fetch(jpgDataUrl).then((r) => r.arrayBuffer());
          const img = await outPdf.embedJpg(jpgBytes);

          const origViewport = page.getViewport({ scale: 1 });
          const newPage = outPdf.addPage([
            origViewport.width,
            origViewport.height,
          ]);
          newPage.drawImage(img, {
            x: 0,
            y: 0,
            width: origViewport.width,
            height: origViewport.height,
          });
        }

        const outBytes = await outPdf.save({ useObjectStreams: true });
        const rasterBlob = new Blob([new Uint8Array(outBytes)], {
          type: "application/pdf",
        });
        if (rasterBlob.size < bestBlob.size) {
          bestBlob = rasterBlob;
        }
      }

      // Never return a file larger than the original
      if (bestBlob.size >= file.size) {
        setStats({
          original: file.size,
          compressed: file.size,
          blob: file,
          alreadyOptimal: true,
        });
      } else {
        setStats({
          original: file.size,
          compressed: bestBlob.size,
          blob: bestBlob,
          alreadyOptimal: false,
        });
      }
    } catch {
      setError("Failed to compress this PDF. Ensure it is not password-protected.");
    } finally {
      setIsProcessing(false);
    }
  }

  const savingsPct = stats
    ? Math.round(((stats.original - stats.compressed) / stats.original) * 100)
    : 0;

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {file
            ? `${file.name} (${formatBytes(file.size)})`
            : "Select a PDF file to compress"}
        </p>
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>Choose PDF</span>
          <input
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>
      </div>

      {file && (
        <div className="space-y-4">
          <div>
            <label
              htmlFor="compress-mode"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              Compression Mode
            </label>
            <select
              id="compress-mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as CompressionMode)}
              className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            >
              <option value="lossless">
                Lossless Structure (preserves crisp vector text)
              </option>
              <option value="balanced">
                Balanced (good for scanned/image-heavy PDFs)
              </option>
              <option value="strong">
                Strong (smallest size, lower image resolution)
              </option>
            </select>
          </div>

          <Button type="button" onClick={handleCompress} loading={isProcessing}>
            Compress PDF
          </Button>
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}

      {stats && (
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span>
              Original: <strong>{formatBytes(stats.original)}</strong>
            </span>
            <span>
              Compressed: <strong>{formatBytes(stats.compressed)}</strong>
            </span>
            <span className="font-semibold text-[var(--accent-primary)]">
              {stats.alreadyOptimal
                ? "Already optimal (kept original)"
                : `${savingsPct}% smaller`}
            </span>
          </div>
          <Button
            type="button"
            onClick={() =>
              triggerBlobDownload(
                stats.blob,
                `compressed-${file?.name || "document.pdf"}`
              )
            }
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download Compressed PDF
          </Button>
        </div>
      )}
    </div>
  );
}
