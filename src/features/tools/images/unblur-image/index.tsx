"use client";

import { useRef, useState } from "react";
import { Download, Loader2, MoveHorizontal, Sparkles, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import {
  formatBytes,
  loadImageElement,
  readFileAsDataUrl,
  triggerBlobDownload,
} from "@/lib/utilities/file-helpers";

/**
 * Edge-preserving bilateral filter on RGB channels to smooth JPEG blotches
 * and blur artifacts while keeping strong edges intact.
 */
function bilateralSmoothRgb(
  src: Uint8ClampedArray,
  w: number,
  h: number,
  radius: number,
  rangeSigma: number
): Float32Array {
  const out = new Float32Array(w * h * 3);
  const invTwoSigmaR2 = 1 / (2 * rangeSigma * rangeSigma);

  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - radius);
    const y1 = Math.min(h - 1, y + radius);
    for (let x = 0; x < w; x++) {
      const cIdx = (y * w + x) * 4;
      const cr = src[cIdx];
      const cg = src[cIdx + 1];
      const cb = src[cIdx + 2];

      let wSum = 0;
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;

      const x0 = Math.max(0, x - radius);
      const x1 = Math.min(w - 1, x + radius);

      for (let ky = y0; ky <= y1; ky++) {
        for (let kx = x0; kx <= x1; kx++) {
          const p = (ky * w + kx) * 4;
          const dr = src[p] - cr;
          const dg = src[p + 1] - cg;
          const db = src[p + 2] - cb;
          const dist2 = 0.299 * dr * dr + 0.587 * dg * dg + 0.114 * db * db;
          const weight = Math.exp(-dist2 * invTwoSigmaR2);
          wSum += weight;
          rSum += weight * src[p];
          gSum += weight * src[p + 1];
          bSum += weight * src[p + 2];
        }
      }

      const oIdx = (y * w + x) * 3;
      out[oIdx] = rSum / wSum;
      out[oIdx + 1] = gSum / wSum;
      out[oIdx + 2] = bSum / wSum;
    }
  }
  return out;
}

function separableBlurChannel(
  src: Float32Array,
  w: number,
  h: number,
  radius: number
): Float32Array {
  const temp = new Float32Array(w * h);
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const off = y * w;
    for (let x = 0; x < w; x++) {
      let sum = 0;
      let count = 0;
      const x0 = Math.max(0, x - radius);
      const x1 = Math.min(w - 1, x + radius);
      for (let kx = x0; kx <= x1; kx++) {
        sum += src[off + kx];
        count++;
      }
      temp[off + x] = sum / count;
    }
  }
  for (let y = 0; y < h; y++) {
    let sum = 0;
    const y0 = Math.max(0, y - radius);
    const y1 = Math.min(h - 1, y + radius);
    const count = y1 - y0 + 1;
    for (let x = 0; x < w; x++) {
      sum = 0;
      for (let ky = y0; ky <= y1; ky++) {
        sum += temp[ky * w + x];
      }
      out[y * w + x] = sum / count;
    }
  }
  return out;
}

/**
 * Zero-ringing smooth image clarifier:
 * 1. Bilateral smoothing removes JPEG/blur blotches
 * 2. Multi-scale clamped luminance sharpening boosts edges without white/black border halos
 * 3. Gentle S-curve contrast lift makes details pop naturally
 */
function autoClearImageData(source: ImageData): ImageData {
  const { width: w, height: h, data: src } = source;
  const total = w * h;
  const out = new ImageData(new Uint8ClampedArray(src), w, h);
  const dst = out.data;

  // Step 1: Smooth noisy/blurry patches while preserving edges
  const smoothRgb = bilateralSmoothRgb(src, w, h, 2, 18);

  // Extract luminance from smoothed image
  const lum = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const o = i * 3;
    lum[i] = 0.299 * smoothRgb[o] + 0.587 * smoothRgb[o + 1] + 0.114 * smoothRgb[o + 2];
  }

  // Step 2: Multi-scale detail extraction (fine 2px + medium 5px)
  const blurFine = separableBlurChannel(lum, w, h, 2);
  const blurMed = separableBlurChannel(lum, w, h, 5);

  for (let i = 0; i < total; i++) {
    const o = i * 3;
    const p = i * 4;

    const dFine = lum[i] - blurFine[i];
    const dMed = lum[i] - blurMed[i];

    // Clamp overshoot so borders and high-contrast edges never show halo rings
    const rawBoost = dFine * 1.65 + dMed * 0.95;
    const clampedBoost = Math.max(-28, Math.min(28, rawBoost));

    // Gentle midtone contrast lift
    const baseY = lum[i];
    const contrastDelta = ((baseY - 128) * 0.08);

    const totalDelta = clampedBoost + contrastDelta;

    for (let c = 0; c < 3; c++) {
      const val = smoothRgb[o + c] + totalDelta;
      dst[p + c] = val < 0 ? 0 : val > 255 ? 255 : Math.round(val);
    }
  }

  return out;
}

export default function UnblurImageModule() {
  const sliderContainerRef = useRef<HTMLDivElement>(null);
  const beforeCanvasRef = useRef<HTMLCanvasElement>(null);
  const afterCanvasRef = useRef<HTMLCanvasElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [hasResult, setHasResult] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [sliderPos, setSliderPos] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [format, setFormat] = useState<"image/png" | "image/jpeg">("image/png");
  const [error, setError] = useState<string | null>(null);

  async function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setError(null);
    setIsProcessing(true);

    try {
      const url = await readFileAsDataUrl(f);
      const img = await loadImageElement(url);

      const maxDim = 1200;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      const targetW = Math.max(16, Math.round(img.naturalWidth * scale));
      const targetH = Math.max(16, Math.round(img.naturalHeight * scale));

      const beforeCanvas = beforeCanvasRef.current;
      const afterCanvas = afterCanvasRef.current;
      if (!beforeCanvas || !afterCanvas) return;

      beforeCanvas.width = targetW;
      beforeCanvas.height = targetH;
      afterCanvas.width = targetW;
      afterCanvas.height = targetH;

      const bCtx = beforeCanvas.getContext("2d");
      const aCtx = afterCanvas.getContext("2d");
      if (!bCtx || !aCtx) return;

      bCtx.drawImage(img, 0, 0, targetW, targetH);
      const origData = bCtx.getImageData(0, 0, targetW, targetH);

      // Run automatic smooth clarification
      const cleared = autoClearImageData(origData);
      aCtx.putImageData(cleared, 0, 0);

      setFile(f);
      setHasResult(true);
      setSliderPos(50);
    } catch {
      setError("Could not process this image. Please try a PNG, JPG, or WebP file.");
    } finally {
      setIsProcessing(false);
    }
  }

  function updateSliderFromClientX(clientX: number) {
    const el = sliderContainerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.min(100, Math.max(0, Math.round(pct))));
  }

  function handleDownload() {
    const canvas = afterCanvasRef.current;
    if (!canvas || !file) return;
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const ext = format === "image/png" ? "png" : "jpg";
        const outName = `${file.name.replace(/\.[^.]+$/, "")}-clear.${ext}`;
        triggerBlobDownload(blob, outName);
      },
      format,
      0.94
    );
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload
          className="mx-auto h-6 w-6 text-[var(--accent-primary)]"
          aria-hidden="true"
        />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {file
            ? `${file.name} (${formatBytes(file.size)})`
            : "Upload your blurry photo — it will be smoothed & clarified automatically"}
        </p>
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>{isProcessing ? "Clearing..." : file ? "Upload Another Image" : "Choose Image"}</span>
          <input
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            onChange={handleSelect}
            disabled={isProcessing}
            className="sr-only"
          />
        </label>
      </div>

      {isProcessing && (
        <div className="flex items-center gap-2.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-4 py-3 text-sm text-[var(--text-primary)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-primary)]" aria-hidden="true" />
          <span>Smoothing and enhancing image details...</span>
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}

      <div className={hasResult ? "space-y-4" : "hidden"}>
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-[var(--text-secondary)]">
            Drag or swipe the slider to compare Before &amp; After
          </span>
          <div className="flex items-center gap-1.5">
            {[
              { label: "Before", val: 0 },
              { label: "50/50", val: 50 },
              { label: "Clear", val: 100 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setSliderPos(preset.val)}
                className={`rounded-md px-2.5 py-1.5 font-medium cursor-pointer border transition-colors ${
                  sliderPos === preset.val
                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                    : "border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div
          ref={sliderContainerRef}
          role="slider"
          tabIndex={0}
          aria-label="Compare original image with clarified output"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={sliderPos}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setSliderPos((p) => Math.max(0, p - 5));
            if (e.key === "ArrowRight") setSliderPos((p) => Math.min(100, p + 5));
          }}
          onPointerDown={(e) => {
            setDragging(true);
            e.currentTarget.setPointerCapture(e.pointerId);
            updateSliderFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (dragging) updateSliderFromClientX(e.clientX);
          }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          className="relative mx-auto flex max-h-[520px] w-full items-center justify-center overflow-hidden rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] touch-none select-none cursor-ew-resize"
        >
          <canvas
            ref={afterCanvasRef}
            className="block max-h-[520px] w-full object-contain"
          />

          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
            style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
          >
            <canvas
              ref={beforeCanvasRef}
              className="block max-h-[520px] w-full object-contain"
            />
          </div>

          <span className="pointer-events-none absolute left-3 top-3 rounded-md bg-[#242823]/80 px-2.5 py-1 text-[11px] font-medium text-white">
            Original (Before)
          </span>
          <span className="pointer-events-none absolute right-3 top-3 rounded-md bg-[#52664D]/90 px-2.5 py-1 text-[11px] font-medium text-white">
            Clear (After)
          </span>

          <div
            className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-sm"
            style={{ left: `${sliderPos}%` }}
          >
            <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#52664D] text-white shadow-md">
              <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <select
            aria-label="Export format"
            value={format}
            onChange={(e) =>
              setFormat(e.target.value as "image/png" | "image/jpeg")
            }
            className="h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            <option value="image/png">PNG (Lossless)</option>
            <option value="image/jpeg">JPG (94% Quality)</option>
          </select>
          <Button type="button" onClick={handleDownload}>
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Download Clear Image</span>
            <Download className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}
