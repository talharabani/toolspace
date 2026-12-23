"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, MoveHorizontal, RotateCcw, Sparkles, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import {
  formatBytes,
  loadImageElement,
  readFileAsDataUrl,
  triggerBlobDownload,
} from "@/lib/utilities/file-helpers";

/**
 * Separable Gaussian-approximated blur on a single-channel Float32Array (luminance).
 */
function blurChannel(
  src: Float32Array,
  w: number,
  h: number,
  radius: number
): Float32Array {
  const r = Math.max(1, Math.min(8, Math.round(radius)));
  const temp = new Float32Array(w * h);
  const out = new Float32Array(w * h);

  // Horizontal pass
  for (let y = 0; y < h; y++) {
    const rowOffset = y * w;
    for (let x = 0; x < w; x++) {
      let sum = 0;
      let count = 0;
      const x0 = Math.max(0, x - r);
      const x1 = Math.min(w - 1, x + r);
      for (let kx = x0; kx <= x1; kx++) {
        sum += src[rowOffset + kx];
        count++;
      }
      temp[rowOffset + x] = sum / count;
    }
  }

  // Vertical pass
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - r);
    const y1 = Math.min(h - 1, y + r);
    const count = y1 - y0 + 1;
    for (let x = 0; x < w; x++) {
      let sum = 0;
      for (let ky = y0; ky <= y1; ky++) {
        sum += temp[ky * w + x];
      }
      out[y * w + x] = sum / count;
    }
  }

  return out;
}

/**
 * Iterative luminance-domain deconvolution / unsharp sharpening.
 * Sharpens edges and recovers soft/blurred details without shifting image colors.
 */
function deblurImageData(
  source: ImageData,
  strengthPct: number,
  radius: number,
  passes: number,
  noiseThreshold: number
): ImageData {
  const { width: w, height: h, data: src } = source;
  const total = w * h;
  const out = new ImageData(new Uint8ClampedArray(src), w, h);
  const dst = out.data;

  if (strengthPct <= 0) return out;

  // Extract luminance (Y) so color ratios stay faithful
  const origY = new Float32Array(total);
  const currY = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const p = i * 4;
    const y = 0.299 * src[p] + 0.587 * src[p + 1] + 0.114 * src[p + 2];
    origY[i] = y;
    currY[i] = y;
  }

  const perPassGain = (strengthPct / 100) / Math.max(1, passes);

  for (let pass = 0; pass < passes; pass++) {
    const blurredY = blurChannel(currY, w, h, radius);
    for (let i = 0; i < total; i++) {
      const detail = currY[i] - blurredY[i];
      if (Math.abs(detail) >= noiseThreshold) {
        const next = currY[i] + perPassGain * detail;
        currY[i] = next < 0 ? 0 : next > 255 ? 255 : next;
      }
    }
  }

  // Apply luminance delta back to RGB proportionally
  for (let i = 0; i < total; i++) {
    const p = i * 4;
    const deltaY = currY[i] - origY[i];
    for (let c = 0; c < 3; c++) {
      const val = src[p + c] + deltaY;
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
  const [origData, setOrigData] = useState<ImageData | null>(null);
  const [strength, setStrength] = useState(220);
  const [radius, setRadius] = useState(2);
  const [passes, setPasses] = useState(3);
  const [threshold, setThreshold] = useState(2);
  const [sliderPos, setSliderPos] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [format, setFormat] = useState<"image/png" | "image/jpeg">("image/png");
  const [error, setError] = useState<string | null>(null);

  const renderCanvases = useCallback(
    (
      base: ImageData,
      str: number,
      rad: number,
      pss: number,
      thresh: number
    ) => {
      const beforeCanvas = beforeCanvasRef.current;
      const afterCanvas = afterCanvasRef.current;
      if (!beforeCanvas || !afterCanvas) return;

      beforeCanvas.width = base.width;
      beforeCanvas.height = base.height;
      afterCanvas.width = base.width;
      afterCanvas.height = base.height;

      const bCtx = beforeCanvas.getContext("2d");
      const aCtx = afterCanvas.getContext("2d");
      if (!bCtx || !aCtx) return;

      bCtx.putImageData(base, 0, 0);
      const cleared = deblurImageData(base, str, rad, pss, thresh);
      aCtx.putImageData(cleared, 0, 0);
    },
    []
  );

  useEffect(() => {
    if (origData) {
      renderCanvases(origData, strength, radius, passes, threshold);
    }
  }, [origData, strength, radius, passes, threshold, renderCanvases]);

  async function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setError(null);

    try {
      const url = await readFileAsDataUrl(f);
      const img = await loadImageElement(url);

      const offscreen = document.createElement("canvas");
      offscreen.width = img.naturalWidth;
      offscreen.height = img.naturalHeight;
      const ctx = offscreen.getContext("2d");
      if (!ctx) return;

      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, offscreen.width, offscreen.height);

      setFile(f);
      setOrigData(imgData);
      setSliderPos(50);
    } catch {
      setError("Could not load this image. Please try a PNG, JPG, or WebP file.");
    }
  }

  function updateSliderFromClientX(clientX: number) {
    const el = sliderContainerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.min(100, Math.max(0, Math.round(pct))));
  }

  function applyPreset(preset: "light" | "medium" | "strong" | "text") {
    if (preset === "light") {
      setStrength(140);
      setRadius(1);
      setPasses(2);
      setThreshold(3);
    } else if (preset === "medium") {
      setStrength(220);
      setRadius(2);
      setPasses(3);
      setThreshold(2);
    } else if (preset === "strong") {
      setStrength(340);
      setRadius(3);
      setPasses(4);
      setThreshold(2);
    } else {
      setStrength(300);
      setRadius(2);
      setPasses(3);
      setThreshold(1);
    }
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
            : "Upload your blurry photo (JPG, PNG, WebP) to sharpen and compare live"}
        </p>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Uses multi-pass luminance deconvolution to clarify edges without distorting colors.
        </p>
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>{file ? "Choose Another Image" : "Upload Blurry Image"}</span>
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
        {/* Quick Presets */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-medium text-[var(--text-secondary)]">Presets:</span>
            {(
              [
                { id: "light", label: "Light" },
                { id: "medium", label: "Balanced" },
                { id: "strong", label: "Strong Deblur" },
                { id: "text", label: "Text / Document" },
              ] as const
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                className="rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 py-1.5 font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-xs">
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

        {/* Sliders */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Deblur Strength ({strength}%)
            </label>
            <input
              type="range"
              min={0}
              max={400}
              step={10}
              value={strength}
              onChange={(e) => setStrength(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Blur Radius ({radius}px)
            </label>
            <input
              type="range"
              min={1}
              max={6}
              step={1}
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Refinement Passes ({passes})
            </label>
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={passes}
              onChange={(e) => setPasses(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Noise Protection ({threshold})
            </label>
            <input
              type="range"
              min={0}
              max={20}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent-primary)]"
            />
          </div>
        </div>

        {/* Interactive Before-After Slider on the User's Uploaded Image */}
        <div
          ref={sliderContainerRef}
          role="slider"
          tabIndex={0}
          aria-label="Compare original blurry image with sharpened output"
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
          className="relative mx-auto flex max-h-[500px] w-full items-center justify-center overflow-hidden rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] touch-none select-none cursor-ew-resize"
        >
          {/* Clear/After Canvas */}
          <canvas
            ref={afterCanvasRef}
            className="block max-h-[500px] w-full object-contain"
          />

          {/* Original/Before Canvas clipped by slider position */}
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
            style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
          >
            <canvas
              ref={beforeCanvasRef}
              className="block max-h-[500px] w-full object-contain"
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

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button type="button" variant="ghost" onClick={() => applyPreset("medium")}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset Defaults
          </Button>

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
    </div>
  );
}
