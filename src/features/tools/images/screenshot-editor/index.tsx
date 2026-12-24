"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  EyeOff,
  Pencil,
  RotateCcw,
  Square,
  Type,
  Undo2,
  Upload,
} from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import {
  loadImageElement,
  readFileAsDataUrl,
  triggerBlobDownload,
} from "@/lib/utilities/file-helpers";

type AnnotTool = "arrow" | "rect" | "pen" | "blur" | "text";

type Annotation =
  | { kind: "rect"; x1: number; y1: number; x2: number; y2: number; color: string; width: number }
  | { kind: "arrow"; x1: number; y1: number; x2: number; y2: number; color: string; width: number }
  | { kind: "blur"; x1: number; y1: number; x2: number; y2: number }
  | { kind: "pen"; points: { x: number; y: number }[]; color: string; width: number }
  | { kind: "text"; x: number; y: number; text: string; color: string; size: number };

const FRAME_BG_OPTIONS = [
  { id: "none", label: "No Frame", value: "transparent" },
  { id: "sage", label: "Sage Soft", value: "#EEF2EC" },
  { id: "ivory", label: "Warm Ivory", value: "#FAFAF7" },
  { id: "olive", label: "Olive Dark", value: "#52664D" },
  { id: "charcoal", label: "Charcoal", value: "#242823" },
] as const;

export default function ScreenshotEditorModule() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const [fileName, setFileName] = useState<string | null>(null);
  const [hasImage, setHasImage] = useState(false);
  const [tool, setTool] = useState<AnnotTool>("arrow");
  const [color, setColor] = useState("#D9383A");
  const [strokeWidth, setStrokeWidth] = useState(4);
  const [textInput, setTextInput] = useState("Check here");
  const [frameBg, setFrameBg] = useState<string>("transparent");
  const [framePadding, setFramePadding] = useState(24);
  const [cornerRadius, setCornerRadius] = useState(12);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [draft, setDraft] = useState<Annotation | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const drawCanvas = useCallback(
    (items: Annotation[], activeDraft: Annotation | null) => {
      const canvas = canvasRef.current;
      const img = imgRef.current;
      if (!canvas || !img) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const pad = frameBg === "transparent" ? 0 : framePadding;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      canvas.width = iw + pad * 2;
      canvas.height = ih + pad * 2;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (frameBg !== "transparent") {
        ctx.fillStyle = frameBg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // Draw screenshot with optional rounded corners
      ctx.save();
      if (pad > 0 && cornerRadius > 0) {
        const r = Math.min(cornerRadius, iw / 2, ih / 2);
        ctx.beginPath();
        ctx.roundRect(pad, pad, iw, ih, r);
        ctx.clip();
      }
      ctx.drawImage(img, pad, pad, iw, ih);

      const renderItem = (item: Annotation) => {
        if (item.kind === "blur") {
          const bx = Math.min(item.x1, item.x2);
          const by = Math.min(item.y1, item.y2);
          const bw = Math.abs(item.x2 - item.x1);
          const bh = Math.abs(item.y2 - item.y1);
          if (bw < 4 || bh < 4) return;
          // Pixelate / redact region cleanly
          const block = Math.max(8, Math.round(Math.min(bw, bh) / 8));
          const temp = document.createElement("canvas");
          temp.width = Math.max(1, Math.floor(bw / block));
          temp.height = Math.max(1, Math.floor(bh / block));
          const tCtx = temp.getContext("2d");
          if (tCtx) {
            tCtx.drawImage(img, bx - pad, by - pad, bw, bh, 0, 0, temp.width, temp.height);
            ctx.save();
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(temp, 0, 0, temp.width, temp.height, bx, by, bw, bh);
            ctx.restore();
          }
          return;
        }

        if (item.kind === "rect") {
          ctx.strokeStyle = item.color;
          ctx.lineWidth = item.width;
          ctx.strokeRect(
            item.x1,
            item.y1,
            item.x2 - item.x1,
            item.y2 - item.y1
          );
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
        } else if (item.kind === "text") {
          ctx.font = `700 ${item.size}px system-ui, sans-serif`;
          const metrics = ctx.measureText(item.text);
          const padX = 8;
          const padY = 4;
          ctx.fillStyle = "rgba(255,255,255,0.9)";
          ctx.fillRect(
            item.x - padX,
            item.y - item.size,
            metrics.width + padX * 2,
            item.size + padY * 2
          );
          ctx.fillStyle = item.color;
          ctx.fillText(item.text, item.x, item.y);
        }
      };

      for (const item of items) renderItem(item);
      if (activeDraft) renderItem(activeDraft);

      ctx.restore();
    },
    [frameBg, framePadding, cornerRadius]
  );

  useEffect(() => {
    if (hasImage) {
      drawCanvas(annotations, draft);
    }
  }, [hasImage, annotations, draft, drawCanvas]);

  const loadSourceFile = useCallback(async (f: File) => {
    setError(null);
    try {
      const url = await readFileAsDataUrl(f);
      const img = await loadImageElement(url);
      imgRef.current = img;
      setFileName(f.name || "screenshot.png");
      setAnnotations([]);
      setDraft(null);
      setHasImage(true);
    } catch {
      setError("Could not load this image. Please try PNG, JPG, or WebP.");
    }
  }, []);

  // Support Ctrl+V pasting screenshots directly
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
    e.currentTarget.setPointerCapture(e.pointerId);
    const { x, y } = getCanvasPos(e.clientX, e.clientY);

    if (tool === "text") {
      const label = textInput.trim() || "Note";
      setAnnotations((prev) => [
        ...prev,
        {
          kind: "text",
          x,
          y,
          text: label,
          color,
          size: Math.max(20, strokeWidth * 5),
        },
      ]);
      return;
    }

    if (tool === "pen") {
      setDraft({ kind: "pen", points: [{ x, y }], color, width: strokeWidth });
    } else if (tool === "blur") {
      setDraft({ kind: "blur", x1: x, y1: y, x2: x, y2: y });
    } else if (tool === "rect") {
      setDraft({ kind: "rect", x1: x, y1: y, x2: x, y2: y, color, width: strokeWidth });
    } else {
      setDraft({ kind: "arrow", x1: x, y1: y, x2: x, y2: y, color, width: strokeWidth });
    }
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!draft) return;
    const { x, y } = getCanvasPos(e.clientX, e.clientY);
    if (draft.kind === "pen") {
      setDraft({ ...draft, points: [...draft.points, { x, y }] });
    } else if (draft.kind !== "text") {
      setDraft({ ...draft, x2: x, y2: y });
    }
  }

  function handlePointerUp() {
    if (!draft) return;
    setAnnotations((prev) => [...prev, draft]);
    setDraft(null);
  }

  function handleDownload() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const base = (fileName || "screenshot").replace(/\.[^.]+$/, "");
      triggerBlobDownload(blob, `${base}-edited.png`);
    }, "image/png");
  }

  async function handleCopyImage() {
    const canvas = canvasRef.current;
    if (!canvas || !navigator.clipboard || typeof ClipboardItem === "undefined") return;
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      try {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      } catch {
        // Clipboard image write not supported in this context
      }
    }, "image/png");
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {fileName
            ? `${fileName} — Draw arrows, boxes, blur redactions, or text below`
            : "Upload a screenshot or press Ctrl+V to paste directly from clipboard"}
        </p>
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>{hasImage ? "Load Another Screenshot" : "Choose Screenshot"}</span>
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

      {error && <Alert variant="error">{error}</Alert>}

      {hasImage && (
        <div className="space-y-4">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "arrow", label: "Arrow", Icon: ArrowUpRight },
                  { id: "rect", label: "Box", Icon: Square },
                  { id: "pen", label: "Draw", Icon: Pencil },
                  { id: "blur", label: "Blur / Hide", Icon: EyeOff },
                  { id: "text", label: "Text", Icon: Type },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTool(id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer border transition-colors ${
                    tool === id
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                      : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              {tool === "text" && (
                <input
                  type="text"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="Label text..."
                  aria-label="Annotation text"
                  className="h-8 w-32 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 text-xs"
                />
              )}
              <label className="inline-flex items-center gap-1.5">
                <span className="text-[var(--text-secondary)]">Color</span>
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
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
          </div>

          {/* Frame Options */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="font-medium text-[var(--text-secondary)]">Frame:</span>
            {FRAME_BG_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFrameBg(opt.value)}
                className={`rounded-md px-2.5 py-1 border font-medium cursor-pointer ${
                  frameBg === opt.value
                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                    : "border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
            {frameBg !== "transparent" && (
              <>
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[var(--text-secondary)]">Padding ({framePadding}px)</span>
                  <input
                    type="range"
                    min={8}
                    max={64}
                    step={4}
                    value={framePadding}
                    onChange={(e) => setFramePadding(Number(e.target.value))}
                    className="w-20 accent-[var(--accent-primary)]"
                  />
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[var(--text-secondary)]">Radius ({cornerRadius}px)</span>
                  <input
                    type="range"
                    min={0}
                    max={28}
                    step={2}
                    value={cornerRadius}
                    onChange={(e) => setCornerRadius(Number(e.target.value))}
                    className="w-20 accent-[var(--accent-primary)]"
                  />
                </label>
              </>
            )}
          </div>

          {/* Interactive Canvas */}
          <div className="overflow-auto rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-2">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="mx-auto max-h-[540px] w-auto max-w-full cursor-crosshair touch-none"
            />
          </div>

          {/* Actions */}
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
                Undo
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={annotations.length === 0}
                onClick={() => setAnnotations([])}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Clear Marks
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
        </div>
      )}
    </div>
  );
}
