"use client";

import { useState } from "react";
import JSZip from "jszip";
import { Archive, Download, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import { loadPdfJs, triggerBlobDownload } from "@/lib/utilities/file-helpers";

interface RenderedPage {
  pageNumber: number;
  dataUrl: string;
  blob: Blob;
}

export default function PdfToJpgModule() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [scale, setScale] = useState<number>(1.5);
  const [quality, setQuality] = useState<number>(0.88);
  const [pages, setPages] = useState<RenderedPage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handlePdfUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    setError(null);
    setPages([]);
    setFileName(file.name);
    setIsProcessing(true);

    try {
      const pdfjs = await loadPdfJs();
      const buffer = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: buffer }).promise;
      const rendered: RenderedPage[] = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        const ctx = canvas.getContext("2d");
        if (!ctx) continue;

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        await page.render({ canvasContext: ctx, viewport, canvas }).promise;

        const blob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error("Canvas export failed"))),
            "image/jpeg",
            quality
          );
        });

        rendered.push({
          pageNumber: i,
          dataUrl: canvas.toDataURL("image/jpeg", quality),
          blob,
        });
      }

      setPages(rendered);
    } catch {
      setError("Could not render this PDF. Ensure it is not password-protected or corrupted.");
    } finally {
      setIsProcessing(false);
    }
  }

  async function handleDownloadZip() {
    const zip = new JSZip();
    const base = (fileName || "document").replace(/\.pdf$/i, "");
    pages.forEach((p) => {
      zip.file(`${base}-page-${p.pageNumber}.jpg`, p.blob);
    });
    const content = await zip.generateAsync({ type: "blob" });
    triggerBlobDownload(content, `${base}-pages.zip`);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="pdf-jpg-scale"
            className="block text-xs font-medium text-[var(--text-secondary)]"
          >
            Render Scale
          </label>
          <select
            id="pdf-jpg-scale"
            value={scale}
            onChange={(e) => setScale(Number(e.target.value))}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            <option value={1}>Standard (1.0x)</option>
            <option value={1.5}>Sharp (1.5x)</option>
            <option value={2}>High DPI (2.0x)</option>
          </select>
        </div>
        <div>
          <label
            htmlFor="pdf-jpg-quality"
            className="block text-xs font-medium text-[var(--text-secondary)]"
          >
            JPG Quality ({Math.round(quality * 100)}%)
          </label>
          <input
            id="pdf-jpg-quality"
            type="range"
            min={0.5}
            max={0.95}
            step={0.05}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="mt-3 w-full accent-[var(--accent-primary)]"
          />
        </div>
      </div>

      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {fileName ? `Loaded: ${fileName}` : "Choose a PDF file to convert pages to JPG"}
        </p>
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>{isProcessing ? "Rendering..." : "Select PDF"}</span>
          <input
            type="file"
            accept="application/pdf"
            onChange={handlePdfUpload}
            disabled={isProcessing}
            className="sr-only"
          />
        </label>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {pages.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Rendered {pages.length} {pages.length === 1 ? "page" : "pages"}
            </p>
            <Button type="button" onClick={handleDownloadZip}>
              <Archive className="h-4 w-4" aria-hidden="true" />
              Download All (ZIP)
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pages.map((page) => (
              <div
                key={page.pageNumber}
                className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 space-y-2.5"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={page.dataUrl}
                  alt={`PDF page ${page.pageNumber}`}
                  className="w-full rounded border border-[var(--border-default)] bg-white"
                />
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    Page {page.pageNumber}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      triggerBlobDownload(
                        page.blob,
                        `page-${page.pageNumber}.jpg`
                      )
                    }
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    JPG
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
