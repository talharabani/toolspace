"use client";

import { useEffect, useRef, useState } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Highlighter,
  Pen,
  Square,
  Type,
  Undo2,
  Upload,
} from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import { loadPdfJs, triggerBlobDownload } from "@/lib/utilities/file-helpers";

type EditorTool = "text" | "draw" | "highlight" | "whiteout";

interface TextAnnotation {
  kind: "text";
  pageIndex: number;
  xNorm: number;
  yNorm: number;
  text: string;
  size: number;
  color: string;
}

interface DrawAnnotation {
  kind: "draw";
  pageIndex: number;
  points: { xNorm: number; yNorm: number }[];
  color: string;
  lineWidth: number;
}

interface RectAnnotation {
  kind: "highlight" | "whiteout";
  pageIndex: number;
  xNorm: number;
  yNorm: number;
  wNorm: number;
  hNorm: number;
}

type Annotation = TextAnnotation | DrawAnnotation | RectAnnotation;

function hexToRgbNorm(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return [
    Number.isNaN(r) ? 0 : r,
    Number.isNaN(g) ? 0 : g,
    Number.isNaN(b) ? 0 : b,
  ];
}

export default function PdfEditorModule() {
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<ArrayBuffer | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTool, setActiveTool] = useState<EditorTool>("text");
  const [textInput, setTextInput] = useState("Approved");
  const [textSize, setTextSize] = useState(16);
  const [color, setColor] = useState("#242823");
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [isPointerDown, setIsPointerDown] = useState(false);
  const [rectStart, setRectStart] = useState<{ xNorm: number; yNorm: number } | null>(
    null
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Render active page onto background canvas
  useEffect(() => {
    let cancelled = false;
    async function renderPage() {
      if (!pdfBytes || !bgCanvasRef.current || !overlayCanvasRef.current) return;
      try {
        const pdfjs = await loadPdfJs();
        const pdf = await pdfjs.getDocument({ data: pdfBytes.slice(0) }).promise;
        const page = await pdf.getPage(currentPage);
        const viewport = page.getViewport({ scale: 1.4 });
        if (cancelled) return;

        const bg = bgCanvasRef.current;
        const ov = overlayCanvasRef.current;
        bg.width = Math.floor(viewport.width);
        bg.height = Math.floor(viewport.height);
        ov.width = bg.width;
        ov.height = bg.height;

        const ctx = bg.getContext("2d");
        if (!ctx) return;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, bg.width, bg.height);
        await page.render({ canvasContext: ctx, viewport, canvas: bg }).promise;
      } catch {
        if (!cancelled) setError("Could not render this PDF page.");
      }
    }
    renderPage();
    return () => {
      cancelled = true;
    };
  }, [pdfBytes, currentPage]);

  // Redraw annotations overlay whenever annotations or page change
  useEffect(() => {
    const ov = overlayCanvasRef.current;
    if (!ov) return;
    const ctx = ov.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, ov.width, ov.height);
    const pageIdx = currentPage - 1;

    for (const ann of annotations) {
      if (ann.pageIndex !== pageIdx) continue;
      if (ann.kind === "text") {
        ctx.fillStyle = ann.color;
        ctx.font = `${ann.size * 1.4}px sans-serif`;
        ctx.fillText(ann.text, ann.xNorm * ov.width, ann.yNorm * ov.height);
      } else if (ann.kind === "draw" && ann.points.length > 1) {
        ctx.strokeStyle = ann.color;
        ctx.lineWidth = ann.lineWidth;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(ann.points[0].xNorm * ov.width, ann.points[0].yNorm * ov.height);
        for (let i = 1; i < ann.points.length; i++) {
          ctx.lineTo(
            ann.points[i].xNorm * ov.width,
            ann.points[i].yNorm * ov.height
          );
        }
        ctx.stroke();
      } else if (ann.kind === "highlight" || ann.kind === "whiteout") {
        ctx.fillStyle =
          ann.kind === "highlight"
            ? "rgba(253, 224, 71, 0.45)"
            : "rgba(255, 255, 255, 1)";
        ctx.fillRect(
          ann.xNorm * ov.width,
          ann.yNorm * ov.height,
          ann.wNorm * ov.width,
          ann.hNorm * ov.height
        );
      }
    }
  }, [annotations, currentPage, numPages]);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setError(null);
    setSuccess(null);
    setAnnotations([]);

    try {
      const buffer = await f.arrayBuffer();
      const pdfjs = await loadPdfJs();
      const pdf = await pdfjs.getDocument({ data: buffer.slice(0) }).promise;
      setFile(f);
      setPdfBytes(buffer);
      setNumPages(pdf.numPages);
      setCurrentPage(1);
    } catch {
      setError("Could not open this PDF. Ensure it is not password-protected.");
    }
  }

  function getNormCoords(clientX: number, clientY: number) {
    const ov = overlayCanvasRef.current;
    if (!ov) return { xNorm: 0, yNorm: 0 };
    const rect = ov.getBoundingClientRect();
    return {
      xNorm: Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)),
      yNorm: Math.min(1, Math.max(0, (clientY - rect.top) / rect.height)),
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!pdfBytes) return;
    const { xNorm, yNorm } = getNormCoords(e.clientX, e.clientY);
    const pageIndex = currentPage - 1;

    if (activeTool === "text") {
      if (!textInput.trim()) return;
      setAnnotations((prev) => [
        ...prev,
        {
          kind: "text",
          pageIndex,
          xNorm,
          yNorm,
          text: textInput,
          size: textSize,
          color,
        },
      ]);
      return;
    }

    setIsPointerDown(true);
    if (activeTool === "draw") {
      setAnnotations((prev) => [
        ...prev,
        {
          kind: "draw",
          pageIndex,
          points: [{ xNorm, yNorm }],
          color,
          lineWidth: 2.5,
        },
      ]);
    } else {
      setRectStart({ xNorm, yNorm });
    }
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!isPointerDown) return;
    const { xNorm, yNorm } = getNormCoords(e.clientX, e.clientY);

    if (activeTool === "draw") {
      setAnnotations((prev) => {
        const copy = [...prev];
        const last = copy[copy.length - 1];
        if (last && last.kind === "draw") {
          copy[copy.length - 1] = {
            ...last,
            points: [...last.points, { xNorm, yNorm }],
          };
        }
        return copy;
      });
    }
  }

  function handlePointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!isPointerDown) return;
    setIsPointerDown(false);

    if (
      (activeTool === "highlight" || activeTool === "whiteout") &&
      rectStart
    ) {
      const { xNorm, yNorm } = getNormCoords(e.clientX, e.clientY);
      const x = Math.min(rectStart.xNorm, xNorm);
      const y = Math.min(rectStart.yNorm, yNorm);
      const w = Math.abs(xNorm - rectStart.xNorm);
      const h = Math.abs(yNorm - rectStart.yNorm);
      if (w > 0.01 && h > 0.01) {
        setAnnotations((prev) => [
          ...prev,
          {
            kind: activeTool,
            pageIndex: currentPage - 1,
            xNorm: x,
            yNorm: y,
            wNorm: w,
            hNorm: h,
          },
        ]);
      }
      setRectStart(null);
    }
  }

  async function handleSavePdf() {
    if (!pdfBytes || !file) return;
    setIsProcessing(true);
    setError(null);
    setSuccess(null);

    try {
      const doc = await PDFDocument.load(pdfBytes.slice(0));
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const pages = doc.getPages();

      for (const ann of annotations) {
        const page = pages[ann.pageIndex];
        if (!page) continue;
        const { width, height } = page.getSize();

        if (ann.kind === "text") {
          const [r, g, b] = hexToRgbNorm(ann.color);
          const safeText = ann.text.replace(/[^\x20-\x7E\xA0-\xFF]/g, " ");
          page.drawText(safeText, {
            x: ann.xNorm * width,
            y: height - ann.yNorm * height,
            size: ann.size,
            font,
            color: rgb(r, g, b),
          });
        } else if (ann.kind === "highlight" || ann.kind === "whiteout") {
          page.drawRectangle({
            x: ann.xNorm * width,
            y: height - (ann.yNorm + ann.hNorm) * height,
            width: ann.wNorm * width,
            height: ann.hNorm * height,
            color:
              ann.kind === "highlight"
                ? rgb(0.99, 0.88, 0.28)
                : rgb(1, 1, 1),
            opacity: ann.kind === "highlight" ? 0.45 : 1,
          });
        } else if (ann.kind === "draw" && ann.points.length > 1) {
          const [r, g, b] = hexToRgbNorm(ann.color);
          for (let i = 1; i < ann.points.length; i++) {
            const p1 = ann.points[i - 1];
            const p2 = ann.points[i];
            page.drawLine({
              start: { x: p1.xNorm * width, y: height - p1.yNorm * height },
              end: { x: p2.xNorm * width, y: height - p2.yNorm * height },
              thickness: 1.8,
              color: rgb(r, g, b),
            });
          }
        }
      }

      const outBytes = await doc.save();
      const blob = new Blob([new Uint8Array(outBytes)], {
        type: "application/pdf",
      });
      triggerBlobDownload(blob, `edited-${file.name}`);
      setSuccess("Saved edited PDF with all annotations.");
    } catch {
      setError("Failed to export edited PDF.");
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-5 text-center">
        <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {file ? `${file.name} (${numPages} pages)` : "Select a PDF file to edit or annotate"}
        </p>
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>Choose PDF</span>
          <input
            type="file"
            accept="application/pdf"
            onChange={handleFileSelect}
            className="sr-only"
          />
        </label>
      </div>

      {pdfBytes && (
        <div className="space-y-4">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "text", label: "Text", icon: Type },
                  { id: "draw", label: "Draw", icon: Pen },
                  { id: "highlight", label: "Highlight", icon: Highlighter },
                  { id: "whiteout", label: "Whiteout", icon: Square },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTool(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                      activeTool === item.id
                        ? "bg-[var(--accent-primary)] text-white"
                        : "border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeTool === "text" && (
                <>
                  <input
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Text to place..."
                    aria-label="Annotation text"
                    className="h-8 w-36 rounded border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 text-xs"
                  />
                  <input
                    type="number"
                    min={8}
                    max={48}
                    value={textSize}
                    onChange={(e) => setTextSize(Number(e.target.value))}
                    aria-label="Font size"
                    className="h-8 w-16 rounded border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 text-xs"
                  />
                </>
              )}
              {(activeTool === "text" || activeTool === "draw") && (
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  aria-label="Annotation color"
                  className="h-8 w-9 cursor-pointer rounded border border-[var(--border-default)]"
                />
              )}
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setAnnotations((prev) => prev.slice(0, -1))}
                disabled={annotations.length === 0}
              >
                <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                Undo
              </Button>
            </div>
          </div>

          {/* Canvas Workspace */}
          <div className="flex justify-center overflow-auto rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3">
            <div className="relative inline-block shadow-sm">
              <canvas ref={bgCanvasRef} className="block max-w-full h-auto" />
              <canvas
                ref={overlayCanvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
              />
            </div>
          </div>

          {/* Page Navigation & Save */}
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
              <span className="text-xs font-medium text-[var(--text-secondary)]">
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

            <Button type="button" onClick={handleSavePdf} loading={isProcessing}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Save &amp; Download PDF
            </Button>
          </div>
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
    </div>
  );
}
