"use client";

import { useEffect, useRef, useState } from "react";
import { Crop, Download, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import {
  formatBytes,
  loadImageElement,
  readFileAsDataUrl,
} from "@/lib/utilities/file-helpers";

type AspectPreset = "free" | "1:1" | "16:9" | "4:3" | "9:16";

interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export default function ImageCropperModule() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [crop, setCrop] = useState<CropRect>({ x: 0, y: 0, w: 0, h: 0 });
  const [aspect, setAspect] = useState<AspectPreset>("free");
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    downloadUrl: string;
    filename: string;
    size: number;
    w: number;
    h: number;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (result?.downloadUrl) URL.revokeObjectURL(result.downloadUrl);
    };
  }, [result]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !dims) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);

    // Dim outside crop area
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.fillRect(0, 0, canvas.width, crop.y);
    ctx.fillRect(0, crop.y + crop.h, canvas.width, canvas.height - (crop.y + crop.h));
    ctx.fillRect(0, crop.y, crop.x, crop.h);
    ctx.fillRect(crop.x + crop.w, crop.y, canvas.width - (crop.x + crop.w), crop.h);

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = Math.max(2, Math.round(canvas.width / 300));
    ctx.strokeRect(crop.x, crop.y, crop.w, crop.h);
  }, [crop, dims]);

  async function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setError(null);
    setResult(null);

    try {
      const url = await readFileAsDataUrl(f);
      const img = await loadImageElement(url);
      imgRef.current = img;
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;

      const padX = Math.round(img.naturalWidth * 0.1);
      const padY = Math.round(img.naturalHeight * 0.1);
      setFile(f);
      setDims({ w: img.naturalWidth, h: img.naturalHeight });
      setCrop({
        x: padX,
        y: padY,
        w: img.naturalWidth - padX * 2,
        h: img.naturalHeight - padY * 2,
      });
    } catch {
      setError("Could not load this image.");
    }
  }

  function applyAspect(preset: AspectPreset, baseCrop: CropRect) {
    setAspect(preset);
    if (!dims || preset === "free") return;
    const [rw, rh] = preset.split(":").map(Number);
    const ratio = rw / rh;
    let w = baseCrop.w;
    let h = Math.round(w / ratio);
    if (baseCrop.y + h > dims.h) {
      h = dims.h - baseCrop.y;
      w = Math.round(h * ratio);
    }
    setCrop({ ...baseCrop, w: Math.max(10, w), h: Math.max(10, h) });
  }

  function getImgCoords(clientX: number, clientY: number) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.min(canvas.width, Math.max(0, Math.round(((clientX - rect.left) / rect.width) * canvas.width))),
      y: Math.min(canvas.height, Math.max(0, Math.round(((clientY - rect.top) / rect.height) * canvas.height))),
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!dims) return;
    const pt = getImgCoords(e.clientX, e.clientY);
    setDragStart(pt);
    setCrop({ x: pt.x, y: pt.y, w: 1, h: 1 });
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!dragStart || !dims) return;
    const pt = getImgCoords(e.clientX, e.clientY);
    const x = Math.min(dragStart.x, pt.x);
    const y = Math.min(dragStart.y, pt.y);
    let w = Math.abs(pt.x - dragStart.x);
    let h = Math.abs(pt.y - dragStart.y);

    if (aspect !== "free") {
      const [rw, rh] = aspect.split(":").map(Number);
      const ratio = rw / rh;
      h = Math.round(w / ratio);
      if (y + h > dims.h) {
        h = dims.h - y;
        w = Math.round(h * ratio);
      }
      if (x + w > dims.w) {
        w = dims.w - x;
        h = Math.round(w / ratio);
      }
    }

    setCrop({ x, y, w: Math.max(10, w), h: Math.max(10, h) });
  }

  async function handleCropExport() {
    const img = imgRef.current;
    if (!img || !file || crop.w < 2 || crop.h < 2) return;

    const outCanvas = document.createElement("canvas");
    outCanvas.width = crop.w;
    outCanvas.height = crop.h;
    const ctx = outCanvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(img, crop.x, crop.y, crop.w, crop.h, 0, 0, crop.w, crop.h);
    const mime = file.type === "image/png" ? "image/png" : "image/jpeg";
    const ext = mime === "image/png" ? "png" : "jpg";

    const blob = await new Promise<Blob>((resolve, reject) => {
      outCanvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Crop failed"))),
        mime,
        0.92
      );
    });

    const filename = `${file.name.replace(/\.[^.]+$/, "")}-cropped.${ext}`;
    setResult({
      downloadUrl: URL.createObjectURL(blob),
      filename,
      size: blob.size,
      w: crop.w,
      h: crop.h,
    });
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {file && dims
            ? `${file.name} (${dims.w}×${dims.h}) — drag on image to select crop area`
            : "Select an image to crop"}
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

      <div className={dims ? "space-y-4" : "hidden"}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(["free", "1:1", "16:9", "4:3", "9:16"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => applyAspect(p, crop)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  aspect === p
                    ? "bg-[var(--accent-primary)] text-white"
                    : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
                }`}
              >
                {p === "free" ? "Freeform" : p}
              </button>
            ))}
          </div>
          <span className="text-xs font-mono text-[var(--text-secondary)]">
            Selection: {crop.w} &times; {crop.h} px
          </span>
        </div>

        <div className="overflow-hidden rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-2">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDragStart(null)}
            onPointerLeave={() => setDragStart(null)}
            className="mx-auto max-h-96 w-auto max-w-full cursor-crosshair touch-none"
          />
        </div>

        <Button type="button" onClick={handleCropExport}>
          <Crop className="h-4 w-4" aria-hidden="true" />
          Crop Image
        </Button>
      </div>

      {result && (
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 flex flex-wrap items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={result.downloadUrl}
            alt="Cropped preview"
            className="h-20 w-20 rounded border border-[var(--border-default)] object-contain bg-white"
          />
          <div className="space-y-2">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              {result.filename} — {result.w}×{result.h}px ({formatBytes(result.size)})
            </p>
            <a
              href={result.downloadUrl}
              download={result.filename}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-[var(--accent-primary)] px-4 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download Cropped Image
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
