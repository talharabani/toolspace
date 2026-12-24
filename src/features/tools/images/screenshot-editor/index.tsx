"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import {
  loadImageElement,
  readFileAsDataUrl,
  triggerBlobDownload,
} from "@/lib/utilities/file-helpers";

interface TextLayer {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  origText: string;
  text: string;
  bgColor: string;
  textColor: string;
  fontSize: number;
  lineHeight: number;
  bold: boolean;
  align: "left" | "center" | "right";
  isNew?: boolean;
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Samples background color from the outer 3px perimeter of a paragraph block
 * and picks the highest-contrast interior pixel for foreground text color.
 */
function sampleLayerColors(
  imgData: ImageData,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): { bgColor: string; textColor: string } {
  const { width: w, height: h, data } = imgData;
  const bgSamples: [number, number, number][] = [];

  const pad = 4;
  const sx0 = Math.max(0, Math.floor(x0) - pad);
  const sy0 = Math.max(0, Math.floor(y0) - pad);
  const sx1 = Math.min(w - 1, Math.ceil(x1) + pad);
  const sy1 = Math.min(h - 1, Math.ceil(y1) + pad);

  const stepX = Math.max(1, Math.floor((sx1 - sx0) / 12));
  for (let x = sx0; x <= sx1; x += stepX) {
    const pTop = (sy0 * w + x) * 4;
    const pBot = (sy1 * w + x) * 4;
    bgSamples.push([data[pTop], data[pTop + 1], data[pTop + 2]]);
    bgSamples.push([data[pBot], data[pBot + 1], data[pBot + 2]]);
  }
  const stepY = Math.max(1, Math.floor((sy1 - sy0) / 8));
  for (let y = sy0; y <= sy1; y += stepY) {
    const pLeft = (y * w + sx0) * 4;
    const pRight = (y * w + sx1) * 4;
    bgSamples.push([data[pLeft], data[pLeft + 1], data[pLeft + 2]]);
    bgSamples.push([data[pRight], data[pRight + 1], data[pRight + 2]]);
  }

  const rs = bgSamples.map((s) => s[0]).sort((a, b) => a - b);
  const gs = bgSamples.map((s) => s[1]).sort((a, b) => a - b);
  const bs = bgSamples.map((s) => s[2]).sort((a, b) => a - b);
  const mid = Math.floor(bgSamples.length / 2);
  const bgR = rs[mid] ?? 255;
  const bgG = gs[mid] ?? 255;
  const bgB = bs[mid] ?? 255;

  let bestDist = -1;
  let fgR = bgR > 128 ? 24 : 245;
  let fgG = fgR;
  let fgB = fgR;

  const ix0 = Math.max(0, Math.floor(x0));
  const iy0 = Math.max(0, Math.floor(y0));
  const ix1 = Math.min(w - 1, Math.ceil(x1));
  const iy1 = Math.min(h - 1, Math.ceil(y1));

  for (let y = iy0; y <= iy1; y += 2) {
    for (let x = ix0; x <= ix1; x += 2) {
      const p = (y * w + x) * 4;
      const dist =
        (data[p] - bgR) ** 2 +
        (data[p + 1] - bgG) ** 2 +
        (data[p + 2] - bgB) ** 2;
      if (dist > bestDist) {
        bestDist = dist;
        fgR = data[p];
        fgG = data[p + 1];
        fgB = data[p + 2];
      }
    }
  }

  return {
    bgColor: rgbToHex(bgR, bgG, bgB),
    textColor: rgbToHex(fgR, fgG, fgB),
  };
}

/**
 * Word-wraps multi-line text inside maxWidth for clean WhatsApp/UI paragraph rendering.
 */
function wrapCanvasParagraph(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split(/\r?\n/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (!para.trim()) {
      lines.push("");
      continue;
    }
    const words = para.split(/\s+/);
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current) lines.push(current);
  }

  return lines;
}

export default function ScreenshotEditorModule() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const [fileName, setFileName] = useState<string | null>(null);
  const [hasImage, setHasImage] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  const [textLayers, setTextLayers] = useState<TextLayer[]>([]);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<{
    layerId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedLayer =
    textLayers.find((l) => l.id === selectedLayerId) ?? null;

  const drawCanvas = useCallback(
    (layers: TextLayer[], activeId: string | null, showBoxes: boolean) => {
      const canvas = canvasRef.current;
      const img = imgRef.current;
      if (!canvas || !img) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);

      for (const layer of layers) {
        const isModified = layer.text !== layer.origText || layer.isNew;
        ctx.font = `${layer.bold ? "600" : "400"} ${layer.fontSize}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;

        const wrappedLines = wrapCanvasParagraph(
          ctx,
          layer.text,
          Math.max(40, layer.w)
        );
        const renderedHeight = Math.max(
          layer.h,
          wrappedLines.length * layer.lineHeight
        );

        if (isModified) {
          if (!layer.isNew) {
            ctx.fillStyle = layer.bgColor;
            ctx.fillRect(
              Math.max(0, layer.x - 4),
              Math.max(0, layer.y - 4),
              layer.w + 8,
              Math.max(layer.h, renderedHeight) + 8
            );
          }

          if (layer.text.trim().length > 0) {
            ctx.fillStyle = layer.textColor;
            ctx.textBaseline = "top";
            ctx.textAlign = layer.align;

            const drawX =
              layer.align === "center"
                ? layer.x + layer.w / 2
                : layer.align === "right"
                  ? layer.x + layer.w
                  : layer.x;

            wrappedLines.forEach((line, idx) => {
              ctx.fillText(line, drawX, layer.y + idx * layer.lineHeight);
            });
            ctx.textAlign = "left";
          }
        }

        if (showBoxes) {
          const isSelected = layer.id === activeId;
          ctx.save();
          ctx.strokeStyle = isSelected ? "#52664D" : "rgba(82, 102, 77, 0.45)";
          ctx.lineWidth = isSelected ? 2.5 : 1;
          ctx.setLineDash(isSelected ? [] : [4, 3]);
          ctx.strokeRect(
            Math.max(0, layer.x - 4),
            Math.max(0, layer.y - 4),
            layer.w + 8,
            Math.max(layer.h, renderedHeight) + 8
          );
          ctx.restore();
        }
      }
    },
    []
  );

  useEffect(() => {
    if (hasImage) {
      drawCanvas(textLayers, selectedLayerId, true);
    }
  }, [hasImage, textLayers, selectedLayerId, drawCanvas]);

  const loadSourceFile = useCallback(async (f: File) => {
    setError(null);
    setTextLayers([]);
    setSelectedLayerId(null);
    setIsScanning(true);
    setScanProgress("Converting screenshot into editable text blocks...");

    try {
      const url = await readFileAsDataUrl(f);
      const img = await loadImageElement(url);
      imgRef.current = img;
      setFileName(f.name || "screenshot.png");
      setHasImage(true);

      const offscreen = document.createElement("canvas");
      offscreen.width = img.naturalWidth;
      offscreen.height = img.naturalHeight;
      const oCtx = offscreen.getContext("2d");
      if (!oCtx) return;
      oCtx.drawImage(img, 0, 0);
      const imgData = oCtx.getImageData(0, 0, offscreen.width, offscreen.height);

      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng", 1, {
        logger: (m: { status?: string; progress?: number }) => {
          if (m.status === "recognizing text" && typeof m.progress === "number") {
            setScanProgress(
              `Detecting message & text blocks... ${Math.round(m.progress * 100)}%`
            );
          }
        },
      });

      try {
        const res = await worker.recognize(url, {}, { blocks: true });
        const detected: TextLayer[] = [];
        let idx = 0;

        for (const block of res.data.blocks ?? []) {
          for (const para of block.paragraphs ?? []) {
            const validLines = (para.lines ?? [])
              .map((l) => l.text.replace(/\s+/g, " ").trim())
              .filter(Boolean);

            const joined = validLines.join("\n").trim();
            // Skip tiny 1-char icon/avatar OCR noise or very low confidence noise
            if (joined.length < 2 || para.confidence < 35) continue;

            const { x0, y0, x1, y1 } = para.bbox;
            const w = Math.max(20, x1 - x0);
            const h = Math.max(14, y1 - y0);
            const lineCount = Math.max(1, validLines.length);
            const avgLineH = h / lineCount;
            const fontSize = Math.max(11, Math.round(avgLineH * 0.72));

            const { bgColor, textColor } = sampleLayerColors(
              imgData,
              x0,
              y0,
              x1,
              y1
            );

            detected.push({
              id: `txt-${idx++}`,
              x: x0,
              y: y0,
              w,
              h,
              origText: joined,
              text: joined,
              bgColor,
              textColor,
              fontSize,
              lineHeight: Math.round(fontSize * 1.32),
              bold: false,
              align: "left",
            });
          }
        }

        setTextLayers(detected);
        if (detected.length > 0) {
          setSelectedLayerId(detected[0].id);
        }
        setScanProgress(
          detected.length > 0
            ? `${detected.length} editable text block(s) ready — click any message or text to edit.`
            : "No text blocks detected automatically. Click 'Add Text' to place text."
        );
      } finally {
        await worker.terminate();
      }
    } catch {
      setError("Could not process this screenshot. Please try a PNG, JPG, or WebP file.");
      setScanProgress(null);
    } finally {
      setIsScanning(false);
    }
  }, []);

  useEffect(() => {
    function onPaste(e: ClipboardEvent) {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith("image/")) {
          const blob = item.getAsFile();
          if (blob) {
            void loadSourceFile(blob);
            break;
          }
        }
      }
    }
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [loadSourceFile]);

  function getCanvasPos(clientX: number, clientY: number) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!hasImage) return;
    const { x, y } = getCanvasPos(e.clientX, e.clientY);

    const hit = textLayers.find(
      (l) =>
        x >= l.x - 8 &&
        x <= l.x + l.w + 8 &&
        y >= l.y - 8 &&
        y <= l.y + l.h + 8
    );

    if (hit) {
      setSelectedLayerId(hit.id);
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragState({
        layerId: hit.id,
        startX: x,
        startY: y,
        origX: hit.x,
        origY: hit.y,
      });
    } else {
      setSelectedLayerId(null);
    }
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!dragState) return;
    const { x, y } = getCanvasPos(e.clientX, e.clientY);
    const dx = x - dragState.startX;
    const dy = y - dragState.startY;
    if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return;

    setTextLayers((prev) =>
      prev.map((l) =>
        l.id === dragState.layerId
          ? {
              ...l,
              x: Math.round(dragState.origX + dx),
              y: Math.round(dragState.origY + dy),
            }
          : l
      )
    );
  }

  function handlePointerUp() {
    setDragState(null);
  }

  function updateSelectedLayer(patch: Partial<TextLayer>) {
    if (!selectedLayerId) return;
    setTextLayers((prev) =>
      prev.map((l) => (l.id === selectedLayerId ? { ...l, ...patch } : l))
    );
  }

  function addCustomTextLayer() {
    const canvas = canvasRef.current;
    const cx = canvas ? Math.round(canvas.width * 0.22) : 60;
    const cy = canvas ? Math.round(canvas.height * 0.22) : 60;
    const newId = `txt-new-${Date.now()}`;
    setTextLayers((prev) => [
      ...prev,
      {
        id: newId,
        x: cx,
        y: cy,
        w: 220,
        h: 40,
        origText: "",
        text: "New text",
        bgColor: "#ffffff",
        textColor: "#242823",
        fontSize: 20,
        lineHeight: 26,
        bold: false,
        align: "left",
        isNew: true,
      },
    ]);
    setSelectedLayerId(newId);
  }

  function exportCleanCanvas(callback: (blob: Blob | null) => void) {
    drawCanvas(textLayers, null, false);
    canvasRef.current?.toBlob((blob) => {
      drawCanvas(textLayers, selectedLayerId, true);
      callback(blob);
    }, "image/png");
  }

  function handleDownload() {
    exportCleanCanvas((blob) => {
      if (!blob) return;
      const base = (fileName || "screenshot").replace(/\.[^.]+$/, "");
      triggerBlobDownload(blob, `${base}-edited.png`);
    });
  }

  function handleCopyImage() {
    if (!navigator.clipboard || typeof ClipboardItem === "undefined") return;
    exportCleanCanvas(async (blob) => {
      if (!blob) return;
      try {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      } catch {
        // Ignore clipboard write restriction
      }
    });
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 sm:p-6 space-y-5">
      {/* Drag & Drop / Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingFile(true);
        }}
        onDragLeave={() => setIsDraggingFile(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingFile(false);
          const f = e.dataTransfer.files?.[0];
          if (f && f.type.startsWith("image/")) {
            void loadSourceFile(f);
          }
        }}
        className={`rounded-lg border border-dashed p-6 text-center transition-colors ${
          isDraggingFile
            ? "border-[var(--accent-primary)] bg-[var(--bg-accent-soft)]"
            : "border-[var(--border-strong)] bg-[var(--bg-canvas)]"
        }`}
      >
        <Upload
          className="mx-auto h-6 w-6 text-[var(--accent-primary)]"
          aria-hidden="true"
        />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {fileName
            ? `${fileName}`
            : "Drag & drop a screenshot, choose a file, or press Ctrl+V"}
        </p>
        {scanProgress && (
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {scanProgress}
          </p>
        )}
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>{hasImage ? "Load Another Screenshot" : "Upload Screenshot"}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/jpg,image/webp"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) void loadSourceFile(f);
            }}
            className="sr-only"
          />
        </label>
      </div>

      {isScanning && (
        <div className="flex items-center gap-2.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-4 py-3 text-sm text-[var(--text-primary)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-primary)]" />
          <span>{scanProgress}</span>
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}

      {hasImage && (
        <div className="space-y-4">
          {/* Clean Template Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Click any text block on the screenshot to edit, or drag to reposition.
            </span>
            <button
              type="button"
              onClick={addCustomTextLayer}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Text Block
            </button>
          </div>

          {/* Multi-Line Canva-Style Text Block Editor */}
          {selectedLayer && (
            <div className="rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--bg-accent-soft)]/50 p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  Editing Selected Message / Text Block (supports multi-line wrapping)
                </span>
                <div className="flex items-center gap-3">
                  {!selectedLayer.isNew &&
                    selectedLayer.text !== selectedLayer.origText && (
                      <button
                        type="button"
                        onClick={() =>
                          updateSelectedLayer({ text: selectedLayer.origText })
                        }
                        className="text-xs font-medium text-[var(--accent-primary)] hover:underline cursor-pointer"
                      >
                        Restore Original
                      </button>
                    )}
                  <button
                    type="button"
                    onClick={() => updateSelectedLayer({ text: "" })}
                    className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove Text
                  </button>
                </div>
              </div>

              <textarea
                rows={3}
                value={selectedLayer.text}
                onChange={(e) => updateSelectedLayer({ text: e.target.value })}
                placeholder="Type replacement text (supports 1, 2, or 3+ lines)..."
                aria-label="Replace selected screenshot text"
                className="w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] p-2.5 text-sm leading-relaxed text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />

              <div className="flex flex-wrap items-center gap-3 text-xs">
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[var(--text-secondary)]">Size</span>
                  <input
                    type="number"
                    min={8}
                    max={96}
                    value={selectedLayer.fontSize}
                    onChange={(e) => {
                      const fs = Math.max(8, Number(e.target.value) || 14);
                      updateSelectedLayer({
                        fontSize: fs,
                        lineHeight: Math.round(fs * 1.32),
                      });
                    }}
                    className="h-8 w-16 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 text-xs"
                  />
                </label>

                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[var(--text-secondary)]">Box Width</span>
                  <input
                    type="number"
                    min={40}
                    max={1400}
                    step={10}
                    value={Math.round(selectedLayer.w)}
                    onChange={(e) =>
                      updateSelectedLayer({
                        w: Math.max(40, Number(e.target.value) || 120),
                      })
                    }
                    className="h-8 w-18 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 text-xs"
                  />
                </label>

                <button
                  type="button"
                  onClick={() =>
                    updateSelectedLayer({ bold: !selectedLayer.bold })
                  }
                  className={`h-8 rounded-md border px-2.5 font-bold cursor-pointer ${
                    selectedLayer.bold
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                      : "border-[var(--border-default)] bg-[var(--bg-surface)]"
                  }`}
                >
                  B
                </button>

                <select
                  aria-label="Text alignment"
                  value={selectedLayer.align}
                  onChange={(e) =>
                    updateSelectedLayer({
                      align: e.target.value as "left" | "center" | "right",
                    })
                  }
                  className="h-8 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 text-xs"
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>

                <label className="inline-flex items-center gap-1" title="Text color">
                  <span className="text-[var(--text-secondary)]">Text</span>
                  <input
                    type="color"
                    value={selectedLayer.textColor}
                    onChange={(e) =>
                      updateSelectedLayer({ textColor: e.target.value })
                    }
                    className="h-8 w-8 cursor-pointer rounded border border-[var(--border-default)]"
                  />
                </label>
                <label className="inline-flex items-center gap-1" title="Background fill">
                  <span className="text-[var(--text-secondary)]">Bg</span>
                  <input
                    type="color"
                    value={selectedLayer.bgColor}
                    onChange={(e) =>
                      updateSelectedLayer({ bgColor: e.target.value })
                    }
                    className="h-8 w-8 cursor-pointer rounded border border-[var(--border-default)]"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Canvas */}
          <div className="overflow-auto rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-2">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="mx-auto max-h-[580px] w-auto max-w-full cursor-pointer touch-none"
            />
          </div>

          {/* Export Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() =>
                setTextLayers((prev) =>
                  prev
                    .filter((l) => !l.isNew)
                    .map((l) => ({ ...l, text: l.origText }))
                )
              }
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset All Edits
            </Button>

            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="secondary" onClick={handleCopyImage}>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied!" : "Copy PNG"}
              </Button>
              <Button type="button" size="sm" onClick={handleDownload}>
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Edited PNG
              </Button>
            </div>
          </div>

          <Alert variant="info">
            Designed for UI mockups, presentations, tutorials, and authorized creative edits. Do not use to falsify official or financial records.
          </Alert>
        </div>
      )}
    </div>
  );
}
