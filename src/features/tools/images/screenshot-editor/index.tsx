"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  EyeOff,
  Loader2,
  MousePointerClick,
  Pencil,
  Plus,
  RotateCcw,
  Square,
  Trash2,
  Undo2,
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
  bold: boolean;
  isNew?: boolean;
}

type EditorMode = "edit-text" | "arrow" | "rect" | "pen" | "blur";

type Annotation =
  | { kind: "rect"; x1: number; y1: number; x2: number; y2: number; color: string; width: number }
  | { kind: "arrow"; x1: number; y1: number; x2: number; y2: number; color: string; width: number }
  | { kind: "blur"; x1: number; y1: number; x2: number; y2: number }
  | { kind: "pen"; points: { x: number; y: number }[]; color: string; width: number };

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Samples the perimeter just outside a text bbox for background color,
 * and finds the highest-contrast pixel inside the bbox for text color.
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

  const pad = 3;
  const sx0 = Math.max(0, Math.floor(x0) - pad);
  const sy0 = Math.max(0, Math.floor(y0) - pad);
  const sx1 = Math.min(w - 1, Math.ceil(x1) + pad);
  const sy1 = Math.min(h - 1, Math.ceil(y1) + pad);

  const stepX = Math.max(1, Math.floor((sx1 - sx0) / 10));
  for (let x = sx0; x <= sx1; x += stepX) {
    const pTop = (sy0 * w + x) * 4;
    const pBot = (sy1 * w + x) * 4;
    bgSamples.push([data[pTop], data[pTop + 1], data[pTop + 2]]);
    bgSamples.push([data[pBot], data[pBot + 1], data[pBot + 2]]);
  }

  const rs = bgSamples.map((s) => s[0]).sort((a, b) => a - b);
  const gs = bgSamples.map((s) => s[1]).sort((a, b) => a - b);
  const bs = bgSamples.map((s) => s[2]).sort((a, b) => a - b);
  const mid = Math.floor(bgSamples.length / 2);
  const bgR = rs[mid] ?? 255;
  const bgG = gs[mid] ?? 255;
  const bgB = bs[mid] ?? 255;

  // Find pixel inside box with maximum Euclidean distance from bg
  let bestDist = -1;
  let fgR = bgR > 128 ? 30 : 245;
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

export default function ScreenshotEditorModule() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const [fileName, setFileName] = useState<string | null>(null);
  const [hasImage, setHasImage] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  const [mode, setMode] = useState<EditorMode>("edit-text");
  const [textLayers, setTextLayers] = useState<TextLayer[]>([]);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);

  const [annotColor, setAnnotColor] = useState("#D9383A");
  const [strokeWidth, setStrokeWidth] = useState(4);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [draft, setDraft] = useState<Annotation | null>(null);

  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedLayer =
    textLayers.find((l) => l.id === selectedLayerId) ?? null;

  const drawCanvas = useCallback(
    (
      layers: TextLayer[],
      items: Annotation[],
      activeDraft: Annotation | null,
      activeId: string | null,
      showBoxes: boolean
    ) => {
      const canvas = canvasRef.current;
      const img = imgRef.current;
      if (!canvas || !img) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);

      // Render edited or new text layers over original pixels
      for (const layer of layers) {
        const isModified = layer.text !== layer.origText || layer.isNew;
        if (isModified) {
          if (!layer.isNew) {
            ctx.fillStyle = layer.bgColor;
            ctx.fillRect(
              Math.max(0, layer.x - 3),
              Math.max(0, layer.y - 3),
              layer.w + 6,
              layer.h + 6
            );
          }
          if (layer.text.length > 0) {
            ctx.font = `${layer.bold ? "600" : "400"} ${layer.fontSize}px system-ui, -apple-system, sans-serif`;
            ctx.fillStyle = layer.textColor;
            ctx.textBaseline = "middle";
            ctx.fillText(layer.text, layer.x, layer.y + layer.h / 2);
          }
        }

        if (showBoxes) {
          const isSelected = layer.id === activeId;
          ctx.save();
          ctx.strokeStyle = isSelected ? "#52664D" : "rgba(82, 102, 77, 0.45)";
          ctx.lineWidth = isSelected ? 2 : 1;
          ctx.setLineDash(isSelected ? [] : [4, 3]);
          ctx.strokeRect(
            Math.max(0, layer.x - 3),
            Math.max(0, layer.y - 3),
            layer.w + 6,
            layer.h + 6
          );
          ctx.restore();
        }
      }

      const renderAnnot = (item: Annotation) => {
        if (item.kind === "blur") {
          const bx = Math.min(item.x1, item.x2);
          const by = Math.min(item.y1, item.y2);
          const bw = Math.abs(item.x2 - item.x1);
          const bh = Math.abs(item.y2 - item.y1);
          if (bw < 4 || bh < 4) return;
          const block = Math.max(8, Math.round(Math.min(bw, bh) / 8));
          const temp = document.createElement("canvas");
          temp.width = Math.max(1, Math.floor(bw / block));
          temp.height = Math.max(1, Math.floor(bh / block));
          const tCtx = temp.getContext("2d");
          if (tCtx) {
            tCtx.drawImage(img, bx, by, bw, bh, 0, 0, temp.width, temp.height);
            ctx.save();
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(temp, 0, 0, temp.width, temp.height, bx, by, bw, bh);
            ctx.restore();
          }
        } else if (item.kind === "rect") {
          ctx.strokeStyle = item.color;
          ctx.lineWidth = item.width;
          ctx.strokeRect(item.x1, item.y1, item.x2 - item.x1, item.y2 - item.y1);
        } else if (item.kind === "arrow") {
          const headLen = Math.max(14, item.width * 3.5);
          const angle = Math.atan2(item.y2 - item.y1, item.x2 - item.x1);
          ctx.strokeStyle = item.color;
          ctx.fillStyle = item.color;
          ctx.lineWidth = item.width;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(item.x1, item.y1);
          ctx.lineTo(item.x2, item.y2);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(item.x2, item.y2);
          ctx.lineTo(
            item.x2 - headLen * Math.cos(angle - Math.PI / 6),
            item.y2 - headLen * Math.sin(angle - Math.PI / 6)
          );
          ctx.lineTo(
            item.x2 - headLen * Math.cos(angle + Math.PI / 6),
            item.y2 - headLen * Math.sin(angle + Math.PI / 6)
          );
          ctx.closePath();
          ctx.fill();
        } else if (item.kind === "pen" && item.points.length > 1) {
          ctx.strokeStyle = item.color;
          ctx.lineWidth = item.width;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          ctx.moveTo(item.points[0].x, item.points[0].y);
          for (let i = 1; i < item.points.length; i++) {
            ctx.lineTo(item.points[i].x, item.points[i].y);
          }
          ctx.stroke();
        }
      };

      for (const item of items) renderAnnot(item);
      if (activeDraft) renderAnnot(activeDraft);
    },
    []
  );

  useEffect(() => {
    if (hasImage) {
      drawCanvas(
        textLayers,
        annotations,
        draft,
        selectedLayerId,
        mode === "edit-text"
      );
    }
  }, [hasImage, textLayers, annotations, draft, selectedLayerId, mode, drawCanvas]);

  const loadSourceFile = useCallback(async (f: File) => {
    setError(null);
    setTextLayers([]);
    setAnnotations([]);
    setSelectedLayerId(null);
    setIsScanning(true);
    setScanProgress("Converting screenshot into editable text layers...");

    try {
      const url = await readFileAsDataUrl(f);
      const img = await loadImageElement(url);
      imgRef.current = img;
      setFileName(f.name || "screenshot.png");
      setHasImage(true);
      setMode("edit-text");

      // Sample image pixels for background/foreground color detection
      const offscreen = document.createElement("canvas");
      offscreen.width = img.naturalWidth;
      offscreen.height = img.naturalHeight;
      const oCtx = offscreen.getContext("2d");
      if (!oCtx) return;
      oCtx.drawImage(img, 0, 0);
      const imgData = oCtx.getImageData(0, 0, offscreen.width, offscreen.height);

      // Extract clickable OCR text blocks
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng", 1, {
        logger: (m: { status?: string; progress?: number }) => {
          if (m.status === "recognizing text" && typeof m.progress === "number") {
            setScanProgress(
              `Detecting editable text... ${Math.round(m.progress * 100)}%`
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
            for (const line of para.lines ?? []) {
              const clean = line.text.replace(/\s+/g, " ").trim();
              if (!clean) continue;
              const { x0, y0, x1, y1 } = line.bbox;
              const w = Math.max(12, x1 - x0);
              const h = Math.max(12, y1 - y0);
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
                origText: clean,
                text: clean,
                bgColor,
                textColor,
                fontSize: Math.max(12, Math.round(h * 0.78)),
                bold: false,
              });
            }
          }
        }

        setTextLayers(detected);
        if (detected.length > 0) {
          setSelectedLayerId(detected[0].id);
        }
        setScanProgress(
          detected.length > 0
            ? `${detected.length} editable text block(s) ready — click any text on the image to edit.`
            : "No text blocks detected automatically. You can still add new text or annotate."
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

    if (mode === "edit-text") {
      // Find clicked text layer (with slight 6px hit tolerance)
      const hit = textLayers.find(
        (l) =>
          x >= l.x - 6 &&
          x <= l.x + l.w + 6 &&
          y >= l.y - 6 &&
          y <= l.y + l.h + 6
      );
      setSelectedLayerId(hit ? hit.id : null);
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    if (mode === "pen") {
      setDraft({ kind: "pen", points: [{ x, y }], color: annotColor, width: strokeWidth });
    } else if (mode === "blur") {
      setDraft({ kind: "blur", x1: x, y1: y, x2: x, y2: y });
    } else if (mode === "rect") {
      setDraft({
        kind: "rect",
        x1: x,
        y1: y,
        x2: x,
        y2: y,
        color: annotColor,
        width: strokeWidth,
      });
    } else {
      setDraft({
        kind: "arrow",
        x1: x,
        y1: y,
        x2: x,
        y2: y,
        color: annotColor,
        width: strokeWidth,
      });
    }
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!draft) return;
    const { x, y } = getCanvasPos(e.clientX, e.clientY);
    if (draft.kind === "pen") {
      setDraft({ ...draft, points: [...draft.points, { x, y }] });
    } else {
      setDraft({ ...draft, x2: x, y2: y });
    }
  }

  function handlePointerUp() {
    if (!draft) return;
    setAnnotations((prev) => [...prev, draft]);
    setDraft(null);
  }

  function updateSelectedLayer(patch: Partial<TextLayer>) {
    if (!selectedLayerId) return;
    setTextLayers((prev) =>
      prev.map((l) => (l.id === selectedLayerId ? { ...l, ...patch } : l))
    );
  }

  function addCustomTextLayer() {
    const canvas = canvasRef.current;
    const cx = canvas ? Math.round(canvas.width * 0.25) : 60;
    const cy = canvas ? Math.round(canvas.height * 0.25) : 60;
    const newId = `txt-new-${Date.now()}`;
    setTextLayers((prev) => [
      ...prev,
      {
        id: newId,
        x: cx,
        y: cy,
        w: 180,
        h: 34,
        origText: "",
        text: "New text",
        bgColor: "#ffffff",
        textColor: "#242823",
        fontSize: 24,
        bold: true,
        isNew: true,
      },
    ]);
    setSelectedLayerId(newId);
    setMode("edit-text");
  }

  function exportCleanCanvas(callback: (blob: Blob | null) => void) {
    // Render cleanly WITHOUT selection dashed boxes before exporting!
    drawCanvas(textLayers, annotations, null, null, false);
    canvasRef.current?.toBlob((blob) => {
      // Restore selection boxes in editor view
      drawCanvas(
        textLayers,
        annotations,
        null,
        selectedLayerId,
        mode === "edit-text"
      );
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
          {/* Mode & Annotation Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "edit-text", label: "Edit Text", Icon: MousePointerClick },
                  { id: "arrow", label: "Arrow", Icon: ArrowUpRight },
                  { id: "rect", label: "Box", Icon: Square },
                  { id: "pen", label: "Draw", Icon: Pencil },
                  { id: "blur", label: "Blur / Hide", Icon: EyeOff },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMode(id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer border transition-colors ${
                    mode === id
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                      : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={addCustomTextLayer}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Text
              </button>
            </div>

            {mode !== "edit-text" && (
              <div className="flex items-center gap-2.5 text-xs">
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[var(--text-secondary)]">Color</span>
                  <input
                    type="color"
                    value={annotColor}
                    onChange={(e) => setAnnotColor(e.target.value)}
                    className="h-7 w-8 cursor-pointer rounded border border-[var(--border-default)]"
                  />
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[var(--text-secondary)]">Size</span>
                  <input
                    type="range"
                    min={2}
                    max={10}
                    value={strokeWidth}
                    onChange={(e) => setStrokeWidth(Number(e.target.value))}
                    className="w-20 accent-[var(--accent-primary)]"
                  />
                </label>
              </div>
            )}
          </div>

          {/* Canva-style Selected Text Layer Editor */}
          {mode === "edit-text" && selectedLayer && (
            <div className="rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--bg-accent-soft)]/50 p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  Editing Selected Text Block
                </span>
                <div className="flex items-center gap-2">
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

              <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                <input
                  type="text"
                  value={selectedLayer.text}
                  onChange={(e) => updateSelectedLayer({ text: e.target.value })}
                  placeholder="Type replacement text (backspace to remove)..."
                  aria-label="Replace selected screenshot text"
                  className="h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <label className="inline-flex items-center gap-1">
                    <span>Size</span>
                    <input
                      type="number"
                      min={8}
                      max={96}
                      value={selectedLayer.fontSize}
                      onChange={(e) =>
                        updateSelectedLayer({
                          fontSize: Math.max(8, Number(e.target.value) || 14),
                        })
                      }
                      className="h-9 w-16 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 text-xs"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateSelectedLayer({ bold: !selectedLayer.bold })
                    }
                    className={`h-9 rounded-md border px-2.5 font-bold cursor-pointer ${
                      selectedLayer.bold
                        ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                        : "border-[var(--border-default)] bg-[var(--bg-surface)]"
                    }`}
                  >
                    B
                  </button>
                  <label className="inline-flex items-center gap-1" title="Text color">
                    <span>Text</span>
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
                    <span>Bg</span>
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
              className={`mx-auto max-h-[560px] w-auto max-w-full touch-none ${
                mode === "edit-text" ? "cursor-pointer" : "cursor-crosshair"
              }`}
            />
          </div>

          {/* Export Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={annotations.length === 0}
                onClick={() => setAnnotations((prev) => prev.slice(0, -1))}
              >
                <Undo2 className="h-4 w-4" aria-hidden="true" />
                Undo Drawing
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  setAnnotations([]);
                  setTextLayers((prev) =>
                    prev
                      .filter((l) => !l.isNew)
                      .map((l) => ({ ...l, text: l.origText }))
                  );
                }}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset All Edits
              </Button>
            </div>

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
