"use client";

import { useEffect, useState } from "react";
import { Download, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import {
  formatBytes,
  loadImageElement,
  readFileAsDataUrl,
} from "@/lib/utilities/file-helpers";

function applySharpen(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  amount: number
) {
  if (amount <= 0) return;
  const imgData = ctx.getImageData(0, 0, width, height);
  const src = new Uint8ClampedArray(imgData.data);
  const dst = imgData.data;
  const strength = amount / 100; // 0 to 1

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4;
      for (let c = 0; c < 3; c++) {
        const center = src[idx + c];
        const neighbors =
          (src[((y - 1) * width + x) * 4 + c] +
            src[((y + 1) * width + x) * 4 + c] +
            src[(y * width + (x - 1)) * 4 + c] +
            src[(y * width + (x + 1)) * 4 + c]) /
          4;
        const sharpened = center + (center - neighbors) * strength * 1.4;
        dst[idx + c] = Math.min(255, Math.max(0, Math.round(sharpened)));
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
}

export default function ImageUpscalerModule() {
  const [file, setFile] = useState<File | null>(null);
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [origDims, setOrigDims] = useState<{ w: number; h: number } | null>(null);
  const [factor, setFactor] = useState<2 | 3 | 4>(2);
  const [sharpness, setSharpness] = useState<number>(45);
  const [isProcessing, setIsProcessing] = useState(false);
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

  async function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setError(null);
    setResult(null);

    try {
      const url = await readFileAsDataUrl(f);
      const img = await loadImageElement(url);
      setFile(f);
      setDataUrl(url);
      setOrigDims({ w: img.naturalWidth, h: img.naturalHeight });
    } catch {
      setError("Could not load this image.");
    }
  }

  async function handleUpscale() {
    if (!file || !dataUrl || !origDims) return;
    const targetW = origDims.w * factor;
    const targetH = origDims.h * factor;
    if (targetW > 8192 || targetH > 8192) {
      setError(
        `Upscaled dimensions (${targetW}×${targetH}) exceed browser canvas safety limit (8192px). Choose a smaller scale factor.`
      );
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const img = await loadImageElement(dataUrl);
      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, targetW, targetH);

      applySharpen(ctx, targetW, targetH, sharpness);

      const mime = file.type === "image/png" ? "image/png" : "image/jpeg";
      const ext = mime === "image/png" ? "png" : "jpg";
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Upscale failed"))),
          mime,
          0.94
        );
      });

      const filename = `${file.name.replace(/\.[^.]+$/, "")}-${factor}x.${ext}`;
      setResult({
        downloadUrl: URL.createObjectURL(blob),
        filename,
        size: blob.size,
        w: targetW,
        h: targetH,
      });
    } catch {
      setError("Failed to upscale this image.");
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {file && origDims
            ? `${file.name} (${origDims.w}×${origDims.h} px)`
            : "Select an image to upscale"}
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

      {origDims && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Upscale Factor
              </label>
              <div className="mt-1.5 flex gap-2">
                {([2, 3, 4] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFactor(f)}
                    className={`rounded-md px-3.5 py-2 text-xs font-medium cursor-pointer ${
                      factor === f
                        ? "bg-[var(--accent-primary)] text-white"
                        : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {f}x ({origDims.w * f}×{origDims.h * f})
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Edge Sharpening ({sharpness}%)
              </label>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={sharpness}
                onChange={(e) => setSharpness(Number(e.target.value))}
                className="mt-3 w-full accent-[var(--accent-primary)]"
              />
            </div>
          </div>

          <Button type="button" onClick={handleUpscale} loading={isProcessing}>
            Upscale Image
          </Button>
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}

      {result && (
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 flex flex-wrap items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={result.downloadUrl}
            alt="Upscaled preview"
            className="h-20 w-20 rounded border border-[var(--border-default)] object-cover bg-white"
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
              Download Upscaled Image
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
