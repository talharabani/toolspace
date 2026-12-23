"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Eye, RotateCcw, Sparkles, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import {
  formatBytes,
  loadImageElement,
  readFileAsDataUrl,
  triggerBlobDownload,
} from "@/lib/utilities/file-helpers";

/**
 * Applies separable box-blur approximation + Unsharp Mask + subtle local contrast
 * to sharpen soft or slightly out-of-focus images cleanly in the browser.
 */
function applyUnsharpMask(
  source: ImageData,
  amountPct: number,
  radius: number,
  threshold: number,
  clarityPct: number
): ImageData {
  const { width: w, height: h, data: src } = source;
  const out = new ImageData(new Uint8ClampedArray(src), w, h);
  const dst = out.data;

  const r = Math.max(1, Math.min(6, Math.round(radius)));
  const temp = new Float32Array(w * h * 3);
  const blurred = new Float32Array(w * h * 3);

  // Horizontal pass
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sr = 0;
      let sg = 0;
      let sb = 0;
      let count = 0;
      const xStart = Math.max(0, x - r);
      const xEnd = Math.min(w - 1, x + r);
      for (let kx = xStart; kx <= xEnd; kx++) {
        const p = (y * w + kx) * 4;
        sr += src[p];
        sg += src[p + 1];
        sb += src[p + 2];
        count++;
      }
      const idx = (y * w + x) * 3;
      temp[idx] = sr / count;
      temp[idx + 1] = sg / count;
      temp[idx + 2] = sb / count;
    }
  }

  // Vertical pass
  for (let y = 0; y < h; y++) {
    const yStart = Math.max(0, y - r);
    const yEnd = Math.min(h - 1, y + r);
    const count = yEnd - yStart + 1;
    for (let x = 0; x < w; x++) {
      let sr = 0;
      let sg = 0;
      let sb = 0;
      for (let ky = yStart; ky <= yEnd; ky++) {
        const idx = (ky * w + x) * 3;
        sr += temp[idx];
        sg += temp[idx + 1];
        sb += temp[idx + 2];
      }
      const idx = (y * w + x) * 3;
      blurred[idx] = sr / count;
      blurred[idx + 1] = sg / count;
      blurred[idx + 2] = sb / count;
    }
  }

  const amount = amountPct / 100;
  const contrastFactor = 1 + (clarityPct / 100) * 0.45;

  for (let i = 0; i < w * h; i++) {
    const p = i * 4;
    const bIdx = i * 3;

    for (let c = 0; c < 3; c++) {
      const orig = src[p + c];
      const diff = orig - blurred[bIdx + c];
      let val = orig;

      if (Math.abs(diff) >= threshold) {
        val = orig + amount * diff;
      }

      if (clarityPct > 0) {
        val = (val - 128) * contrastFactor + 128;
      }

      dst[p + c] = val < 0 ? 0 : val > 255 ? 255 : Math.round(val);
    }
  }

  return out;
}

export default function UnblurImageModule() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [origData, setOrigData] = useState<ImageData | null>(null);
  const [amount, setAmount] = useState(110);
  const [radius, setRadius] = useState(2);
  const [threshold, setThreshold] = useState(4);
  const [clarity, setClarity] = useState(15);
  const [showOriginal, setShowOriginal] = useState(false);
  const [format, setFormat] = useState<"image/png" | "image/jpeg">("image/png");
  const [error, setError] = useState<string | null>(null);

  const renderCanvas = useCallback(
    (
      base: ImageData,
      amt: number,
      rad: number,
      thresh: number,
      clar: number,
      originalOnly: boolean
    ) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      if (originalOnly) {
        ctx.putImageData(base, 0, 0);
        return;
      }
      const sharpened = applyUnsharpMask(base, amt, rad, thresh, clar);
      ctx.putImageData(sharpened, 0, 0);
    },
    []
  );

  useEffect(() => {
    if (origData) {
      renderCanvas(origData, amount, radius, threshold, clarity, showOriginal);
    }
  }, [origData, amount, radius, threshold, clarity, showOriginal, renderCanvas]);

  async function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setError(null);

    try {
      const url = await readFileAsDataUrl(f);
      const img = await loadImageElement(url);
      const canvas = canvasRef.current;
      if (!canvas) return;

      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);

      setFile(f);
      setOrigData(imgData);
      setShowOriginal(false);
    } catch {
      setError("Could not load this image. Please try a PNG, JPG, or WebP file.");
    }
  }

  function handleReset() {
    setAmount(110);
    setRadius(2);
    setThreshold(4);
    setClarity(15);
    setShowOriginal(false);
  }

  function handleDownload() {
    const canvas = canvasRef.current;
    if (!canvas || !file) return;
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const ext = format === "image/png" ? "png" : "jpg";
        const outName = `${file.name.replace(/\.[^.]+$/, "")}-sharpened.${ext}`;
        triggerBlobDownload(blob, outName);
      },
      format,
      0.92
    );
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload
          className="mx-auto h-6 w-6 text-[var(--accent-primary)]"
          aria-hidden="true"
        />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {file
            ? `${file.name} (${formatBytes(file.size)})`
            : "Select a blurry or soft image (JPG, PNG, WebP) to sharpen and clarify"}
        </p>
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>{file ? "Choose Another Image" : "Choose Image"}</span>
          <input
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            onChange={handleSelect}
            className="sr-only"
          />
        </label>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      <div className={origData ? "space-y-4" : "hidden"}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Sharpness Strength ({amount}%)
            </label>
            <input
              type="range"
              min={0}
              max={250}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Edge Radius ({radius}px)
            </label>
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Noise Threshold ({threshold})
            </label>
            <input
              type="range"
              min={0}
              max={25}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Local Clarity ({clarity}%)
            </label>
            <input
              type="range"
              min={0}
              max={50}
              value={clarity}
              onChange={(e) => setClarity(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent-primary)]"
            />
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-2">
          <canvas
            ref={canvasRef}
            className="mx-auto max-h-[460px] w-auto max-w-full"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2.5">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowOriginal((prev) => !prev)}
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              {showOriginal ? "Show Sharpened" : "Compare Original"}
            </Button>
            <Button type="button" variant="ghost" onClick={handleReset}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Export format"
              value={format}
              onChange={(e) =>
                setFormat(e.target.value as "image/png" | "image/jpeg")
              }
              className="h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            >
              <option value="image/png">PNG (Lossless)</option>
              <option value="image/jpeg">JPG (92% Quality)</option>
            </select>
            <Button type="button" onClick={handleDownload}>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Download Clear Image</span>
              <Download className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
