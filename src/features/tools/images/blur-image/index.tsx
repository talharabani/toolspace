"use client";

import { useEffect, useRef, useState } from "react";
import { Download, RotateCcw, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import {
  loadImageElement,
  readFileAsDataUrl,
  triggerBlobDownload,
} from "@/lib/utilities/file-helpers";

export default function BlurImageModule() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<"full" | "brush">("full");
  const [radius, setRadius] = useState<number>(10);
  const [brushSize, setBrushSize] = useState<number>(36);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasImage, setHasImage] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !hasImage) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (mode === "full") {
      ctx.save();
      ctx.filter = `blur(${radius}px)`;
      ctx.drawImage(img, 0, 0);
      ctx.restore();
    } else {
      ctx.drawImage(img, 0, 0);
    }
  }, [mode, radius, hasImage]);

  async function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setError(null);

    try {
      const url = await readFileAsDataUrl(f);
      const img = await loadImageElement(url);
      imgRef.current = img;
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      setFile(f);
      setHasImage(true);
    } catch {
      setError("Could not load this image.");
    }
  }

  function blurAt(clientX: number, clientY: number) {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleX;
    const r = brushSize * scaleX * 0.5;

    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.filter = `blur(${Math.max(4, radius)}px)`;
    ctx.drawImage(img, 0, 0);
    ctx.restore();
  }

  function handleReset() {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
  }

  function handleDownload() {
    if (!canvasRef.current || !file) return;
    const mime = file.type === "image/png" ? "image/png" : "image/jpeg";
    const ext = mime === "image/png" ? "png" : "jpg";
    canvasRef.current.toBlob(
      (blob) => {
        if (!blob) return;
        triggerBlobDownload(
          blob,
          `${file.name.replace(/\.[^.]+$/, "")}-blurred.${ext}`
        );
      },
      mime,
      0.92
    );
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {file
            ? `${file.name} (${mode === "brush" ? "drag on image to blur areas" : "adjust blur radius"})`
            : "Select an image to blur"}
        </p>
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>Choose Image</span>
          <input
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            onChange={handleSelect}
            className="sr-only"
          />
        </label>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      <div className={hasImage ? "space-y-4" : "hidden"}>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode("full")}
            className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
              mode === "full"
                ? "bg-[var(--accent-primary)] text-white"
                : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
            }`}
          >
            Full Image Blur
          </button>
          <button
            type="button"
            onClick={() => setMode("brush")}
            className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
              mode === "brush"
                ? "bg-[var(--accent-primary)] text-white"
                : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
            }`}
          >
            Privacy Blur Brush (Selective)
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Blur Strength ({radius} px)
            </label>
            <input
              type="range"
              min={1}
              max={40}
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent-primary)]"
            />
          </div>
          {mode === "brush" && (
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Brush Size ({brushSize} px)
              </label>
              <input
                type="range"
                min={10}
                max={90}
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--accent-primary)]"
              />
            </div>
          )}
        </div>

        <div className="overflow-hidden rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-2">
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              if (mode === "brush") {
                setIsDrawing(true);
                blurAt(e.clientX, e.clientY);
              }
            }}
            onPointerMove={(e) => {
              if (isDrawing && mode === "brush") {
                blurAt(e.clientX, e.clientY);
              }
            }}
            onPointerUp={() => setIsDrawing(false)}
            onPointerLeave={() => setIsDrawing(false)}
            className={`mx-auto max-h-96 w-auto max-w-full touch-none ${
              mode === "brush" ? "cursor-crosshair" : ""
            }`}
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <Button type="button" onClick={handleDownload}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Download Blurred Image
          </Button>
          {mode === "brush" && (
            <Button type="button" variant="ghost" onClick={handleReset}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset Brush
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
