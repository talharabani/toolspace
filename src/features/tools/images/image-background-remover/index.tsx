"use client";

import { useCallback, useRef, useState } from "react";
import {
  Download,
  Eraser,
  Eye,
  Loader2,
  RotateCcw,
  Sparkles,
  Upload,
} from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import {
  loadImageElement,
  readFileAsDataUrl,
  triggerBlobDownload,
} from "@/lib/utilities/file-helpers";

type BgFill = "transparent" | "#FFFFFF" | "#000000" | "custom";

export default function ImageBackgroundRemoverModule() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [origUrl, setOrigUrl] = useState<string | null>(null);
  const [aiBlobUrl, setAiBlobUrl] = useState<string | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [progressLabel, setProgressLabel] = useState<string>("");
  const [toolMode, setToolMode] = useState<"preview" | "erase">("preview");
  const [brushSize, setBrushSize] = useState<number>(24);
  const [isErasing, setIsErasing] = useState(false);
  const [bgFill, setBgFill] = useState<BgFill>("transparent");
  const [customColor, setCustomColor] = useState("#52664D");
  const [qualityModel, setQualityModel] = useState<"isnet_fp16" | "isnet_quint8">(
    "isnet_quint8"
  );
  const [error, setError] = useState<string | null>(null);

  const drawUrlToCanvas = useCallback(async (url: string) => {
    const img = await loadImageElement(url);
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
  }, []);

  const runAiRemoval = useCallback(
    async (sourceFile: File, modelChoice: "isnet_fp16" | "isnet_quint8") => {
      setProcessing(true);
      setError(null);
      setProgressLabel("Loading AI segmentation model...");
      try {
        const { removeBackground } = await import("@imgly/background-removal");
        const runWithModel = (model: "isnet_fp16" | "isnet_quint8") =>
          removeBackground(sourceFile, {
            model,
            output: { format: "image/png", quality: 1 },
            progress: (key: string, current: number, total: number) => {
              if (total > 0) {
                const pct = Math.min(100, Math.round((current / total) * 100));
                if (key.includes("fetch")) {
                  setProgressLabel(`Downloading AI model (${pct}%)...`);
                } else {
                  setProgressLabel(`Removing background (${pct}%)...`);
                }
              }
            },
          });

        let resultBlob: Blob;
        try {
          resultBlob = await runWithModel(modelChoice);
        } catch (firstErr) {
          if (modelChoice === "isnet_fp16") {
            setProgressLabel("Retrying with fast AI model...");
            resultBlob = await runWithModel("isnet_quint8");
          } else {
            throw firstErr;
          }
        }

        const nextUrl = URL.createObjectURL(resultBlob);
        setAiBlobUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return nextUrl;
        });
        setShowOriginal(false);
        await drawUrlToCanvas(nextUrl);
      } catch (err) {
        setError(
          err instanceof Error
            ? `AI background removal failed: ${err.message}`
            : "Could not process this image with AI segmentation."
        );
      } finally {
        setProcessing(false);
        setProgressLabel("");
      }
    },
    [drawUrlToCanvas]
  );

  async function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setError(null);

    try {
      const dataUrl = await readFileAsDataUrl(f);
      setFile(f);
      setOrigUrl(dataUrl);
      setToolMode("preview");
      await drawUrlToCanvas(dataUrl);
      await runAiRemoval(f, qualityModel);
    } catch {
      setError("Could not load this image.");
    }
  }

  function getCanvasCoords(clientX: number, clientY: number) {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: Math.min(
        canvas.width - 1,
        Math.max(0, Math.floor((clientX - rect.left) * scaleX))
      ),
      y: Math.min(
        canvas.height - 1,
        Math.max(0, Math.floor((clientY - rect.top) * scaleY))
      ),
      scaleX,
    };
  }

  function eraseAt(clientX: number, clientY: number) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const coords = getCanvasCoords(clientX, clientY);
    if (!coords) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(coords.x, coords.y, brushSize * coords.scaleX * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  async function handleToggleOriginal() {
    if (!origUrl || !aiBlobUrl) return;
    const next = !showOriginal;
    setShowOriginal(next);
    await drawUrlToCanvas(next ? origUrl : aiBlobUrl);
  }

  async function handleReset() {
    if (!aiBlobUrl) return;
    setShowOriginal(false);
    setBgFill("transparent");
    await drawUrlToCanvas(aiBlobUrl);
  }

  function handleDownload() {
    const canvas = canvasRef.current;
    if (!canvas || !file) return;

    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = canvas.width;
    exportCanvas.height = canvas.height;
    const ctx = exportCanvas.getContext("2d");
    if (!ctx) return;

    if (bgFill !== "transparent") {
      ctx.fillStyle = bgFill === "custom" ? customColor : bgFill;
      ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
    }
    ctx.drawImage(canvas, 0, 0);

    exportCanvas.toBlob((blob) => {
      if (!blob) return;
      const suffix = bgFill === "transparent" ? "transparent" : "cutout";
      const outName = `${file.name.replace(/\.[^.]+$/, "")}-${suffix}.png`;
      triggerBlobDownload(blob, outName);
    }, "image/png");
  }

  const activePreviewBg =
    bgFill === "transparent"
      ? {
          backgroundImage:
            "linear-gradient(45deg, #e5e7eb 25%, transparent 25%), linear-gradient(-45deg, #e5e7eb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e7eb 75%), linear-gradient(-45deg, transparent 75%, #e5e7eb 75%)",
          backgroundSize: "16px 16px",
          backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
        }
      : {
          backgroundColor: bgFill === "custom" ? customColor : bgFill,
        };

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload
          className="mx-auto h-6 w-6 text-[var(--accent-primary)]"
          aria-hidden="true"
        />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {file
            ? `${file.name} — AI Subject Cutout Ready`
            : "Upload any photo (person, product, object, logo) to remove its background automatically"}
        </p>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Runs 100% in your browser using AI segmentation. No images are uploaded to a server.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <label className="inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
            <span>{file ? "Choose Another Image" : "Choose Image"}</span>
            <input
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleSelect}
              className="sr-only"
            />
          </label>

          <select
            aria-label="AI Model Quality"
            value={qualityModel}
            onChange={(e) =>
              setQualityModel(e.target.value as "isnet_fp16" | "isnet_quint8")
            }
            className="h-9 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)]"
          >
            <option value="isnet_quint8">Fast AI (Recommended)</option>
            <option value="isnet_fp16">High Accuracy AI (Larger Download)</option>
          </select>
        </div>
      </div>

      {processing && (
        <div className="flex items-center gap-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-4 py-3 text-sm text-[var(--text-primary)]">
          <Loader2
            className="h-4 w-4 animate-spin text-[var(--accent-primary)]"
            aria-hidden="true"
          />
          <span>{progressLabel || "Processing image..."}</span>
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}

      <div className={origUrl ? "space-y-4" : "hidden"}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setToolMode("preview")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                toolMode === "preview"
                  ? "bg-[var(--accent-primary)] text-white"
                  : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              AI Cutout View
            </button>
            <button
              type="button"
              onClick={() => setToolMode("erase")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                toolMode === "erase"
                  ? "bg-[var(--accent-primary)] text-white"
                  : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
              }`}
            >
              <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
              Touch-Up Eraser
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[var(--text-secondary)]">Background:</span>
            {(["transparent", "#FFFFFF", "#000000", "custom"] as const).map(
              (opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setBgFill(opt)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer border ${
                    bgFill === opt
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                      : "border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
                  }`}
                >
                  {opt === "transparent"
                    ? "Transparent"
                    : opt === "#FFFFFF"
                      ? "White"
                      : opt === "#000000"
                        ? "Black"
                        : "Custom"}
                </button>
              )
            )}
            {bgFill === "custom" && (
              <input
                type="color"
                aria-label="Custom background color"
                value={customColor}
                onChange={(e) => setCustomColor(e.target.value)}
                className="h-7 w-9 cursor-pointer rounded border border-[var(--border-default)]"
              />
            )}
          </div>
        </div>

        {toolMode === "erase" && (
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Touch-Up Eraser Brush Size ({brushSize}px)
            </label>
            <input
              type="range"
              min={6}
              max={72}
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              className="mt-2 w-full max-w-xs accent-[var(--accent-primary)]"
            />
          </div>
        )}

        <div
          className="overflow-hidden rounded-lg border border-[var(--border-default)] p-2"
          style={activePreviewBg}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              if (toolMode === "erase" && !processing) {
                setIsErasing(true);
                eraseAt(e.clientX, e.clientY);
              }
            }}
            onPointerMove={(e) => {
              if (isErasing && toolMode === "erase") {
                eraseAt(e.clientX, e.clientY);
              }
            }}
            onPointerUp={() => setIsErasing(false)}
            onPointerLeave={() => setIsErasing(false)}
            className={`mx-auto max-h-[460px] w-auto max-w-full touch-none ${
              toolMode === "erase" ? "cursor-crosshair" : ""
            }`}
          />
        </div>

        <div className="flex flex-wrap gap-3">
          {file && (
            <Button
              type="button"
              variant="secondary"
              disabled={processing}
              onClick={() => runAiRemoval(file, qualityModel)}
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Re-Run AI Removal
            </Button>
          )}
          {aiBlobUrl && (
            <Button
              type="button"
              variant="secondary"
              disabled={processing}
              onClick={handleToggleOriginal}
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              {showOriginal ? "Show Cutout" : "Compare Original"}
            </Button>
          )}
          <Button
            type="button"
            disabled={processing || !aiBlobUrl}
            onClick={handleDownload}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download PNG
          </Button>
          {aiBlobUrl && (
            <Button
              type="button"
              variant="ghost"
              disabled={processing}
              onClick={handleReset}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset Touch-Ups
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
