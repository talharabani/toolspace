"use client";

import { useEffect, useRef, useState } from "react";
import { PDFDocument } from "pdf-lib";
import { ChevronLeft, ChevronRight, Download, RotateCcw, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import { loadPdfJs, triggerBlobDownload } from "@/lib/utilities/file-helpers";

interface PlacedSig {
  pageIndex: number;
  xNorm: number;
  yNorm: number;
  dataUrl: string;
}

export default function SignPdfModule() {
  const sigPadRef = useRef<HTMLCanvasElement>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<ArrayBuffer | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [isDrawingSig, setIsDrawingSig] = useState(false);
  const [sigDataUrl, setSigDataUrl] = useState<string | null>(null);
  const [placements, setPlacements] = useState<PlacedSig[]>([]);
  const [sigWidthPct, setSigWidthPct] = useState(22);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Render PDF page
  useEffect(() => {
    let cancelled = false;
    async function render() {
      if (!pdfBytes || !bgCanvasRef.current || !overlayRef.current) return;
      const pdfjs = await loadPdfJs();
      const pdf = await pdfjs.getDocument({ data: pdfBytes.slice(0) }).promise;
      const page = await pdf.getPage(currentPage);
      const viewport = page.getViewport({ scale: 1.35 });
      if (cancelled) return;

      const bg = bgCanvasRef.current;
      const ov = overlayRef.current;
      bg.width = Math.floor(viewport.width);
      bg.height = Math.floor(viewport.height);
      ov.width = bg.width;
      ov.height = bg.height;

      const ctx = bg.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, bg.width, bg.height);
      await page.render({ canvasContext: ctx, viewport, canvas: bg }).promise;
    }
    render();
    return () => {
      cancelled = true;
    };
  }, [pdfBytes, currentPage]);

  // Draw placed signatures on overlay
  useEffect(() => {
    const ov = overlayRef.current;
    if (!ov) return;
    const ctx = ov.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, ov.width, ov.height);

    const pageIdx = currentPage - 1;
    placements
      .filter((p) => p.pageIndex === pageIdx)
      .forEach((p) => {
        const img = new Image();
        img.onload = () => {
          const w = (sigWidthPct / 100) * ov.width;
          const h = (img.height / img.width) * w;
          ctx.drawImage(img, p.xNorm * ov.width - w / 2, p.yNorm * ov.height - h / 2, w, h);
        };
        img.src = p.dataUrl;
      });
  }, [placements, currentPage, sigWidthPct]);

  async function handlePdfSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setError(null);
    setSuccess(null);
    setPlacements([]);

    try {
      const buf = await f.arrayBuffer();
      const pdfjs = await loadPdfJs();
      const pdf = await pdfjs.getDocument({ data: buf.slice(0) }).promise;
      setFile(f);
      setPdfBytes(buf);
      setNumPages(pdf.numPages);
      setCurrentPage(1);
    } catch {
      setError("Could not open this PDF.");
    }
  }

  function sigDrawStart(e: React.PointerEvent<HTMLCanvasElement>) {
    const pad = sigPadRef.current;
    if (!pad) return;
    const ctx = pad.getContext("2d");
    if (!ctx) return;
    const rect = pad.getBoundingClientRect();
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(
      ((e.clientX - rect.left) / rect.width) * pad.width,
      ((e.clientY - rect.top) / rect.height) * pad.height
    );
    setIsDrawingSig(true);
  }

  function sigDrawMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!isDrawingSig || !sigPadRef.current) return;
    const pad = sigPadRef.current;
    const ctx = pad.getContext("2d");
    if (!ctx) return;
    const rect = pad.getBoundingClientRect();
    ctx.lineTo(
      ((e.clientX - rect.left) / rect.width) * pad.width,
      ((e.clientY - rect.top) / rect.height) * pad.height
    );
    ctx.stroke();
  }

  function sigDrawEnd() {
    if (!isDrawingSig || !sigPadRef.current) return;
    setIsDrawingSig(false);
    setSigDataUrl(sigPadRef.current.toDataURL("image/png"));
  }

  function clearSigPad() {
    const pad = sigPadRef.current;
    if (!pad) return;
    pad.getContext("2d")?.clearRect(0, 0, pad.width, pad.height);
    setSigDataUrl(null);
  }

  function handlePlaceOnPdf(e: React.MouseEvent<HTMLCanvasElement>) {
    if (!sigDataUrl || !overlayRef.current) {
      setError("Draw your signature in the Signature Pad first, then click on the PDF to place it.");
      return;
    }
    setError(null);
    const rect = overlayRef.current.getBoundingClientRect();
    const xNorm = (e.clientX - rect.left) / rect.width;
    const yNorm = (e.clientY - rect.top) / rect.height;
    setPlacements((prev) => [
      ...prev,
      { pageIndex: currentPage - 1, xNorm, yNorm, dataUrl: sigDataUrl },
    ]);
  }

  async function handleSaveSignedPdf() {
    if (!pdfBytes || !file || placements.length === 0) {
      setError("Place your signature on at least one page before saving.");
      return;
    }

    const doc = await PDFDocument.load(pdfBytes.slice(0));
    const pages = doc.getPages();

    for (const p of placements) {
      const page = pages[p.pageIndex];
      if (!page) continue;
      const pngBytes = await fetch(p.dataUrl).then((r) => r.arrayBuffer());
      const embedded = await doc.embedPng(pngBytes);
      const { width, height } = page.getSize();
      const drawW = (sigWidthPct / 100) * width;
      const drawH = (embedded.height / embedded.width) * drawW;

      page.drawImage(embedded, {
        x: p.xNorm * width - drawW / 2,
        y: height - p.yNorm * height - drawH / 2,
        width: drawW,
        height: drawH,
      });
    }

    const out = await doc.save();
    triggerBlobDownload(
      new Blob([new Uint8Array(out)], { type: "application/pdf" }),
      `signed-${file.name}`
    );
    setSuccess("Signed PDF saved and downloaded.");
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-5 text-center flex flex-col justify-center">
          <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
            {file ? `${file.name} (${numPages} pages)` : "1. Upload PDF to sign"}
          </p>
          <label className="mt-3 mx-auto inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
            <span>Choose PDF</span>
            <input type="file" accept="application/pdf" onChange={handlePdfSelect} className="sr-only" />
          </label>
        </div>

        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[var(--text-secondary)]">
              2. Draw Your Signature Here
            </span>
            <button
              type="button"
              onClick={clearSigPad}
              className="inline-flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Clear
            </button>
          </div>
          <canvas
            ref={sigPadRef}
            width={360}
            height={120}
            onPointerDown={sigDrawStart}
            onPointerMove={sigDrawMove}
            onPointerUp={sigDrawEnd}
            onPointerLeave={sigDrawEnd}
            className="w-full h-28 rounded border border-[var(--border-default)] bg-white cursor-crosshair touch-none"
          />
        </div>
      </div>

      {pdfBytes && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[var(--text-secondary)]">
              3. Click anywhere on the PDF page below to place your signature.
            </p>
            <div className="flex items-center gap-2 text-xs">
              <span>Signature Size:</span>
              <input
                type="range"
                min={10}
                max={45}
                value={sigWidthPct}
                onChange={(e) => setSigWidthPct(Number(e.target.value))}
                className="accent-[var(--accent-primary)]"
              />
            </div>
          </div>

          <div className="flex justify-center overflow-auto rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3">
            <div className="relative inline-block shadow-sm">
              <canvas ref={bgCanvasRef} className="block max-w-full h-auto" />
              <canvas
                ref={overlayRef}
                onClick={handlePlaceOnPdf}
                className="absolute inset-0 h-full w-full cursor-pointer"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </Button>
              <span className="text-xs font-medium">
                Page {currentPage} of {numPages}
              </span>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={currentPage >= numPages}
                onClick={() => setCurrentPage((p) => Math.min(numPages, p + 1))}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setPlacements((p) => p.slice(0, -1))}
                disabled={placements.length === 0}
              >
                Undo Placement
              </Button>
              <Button type="button" onClick={handleSaveSignedPdf}>
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Signed PDF
              </Button>
            </div>
          </div>
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
    </div>
  );
}
