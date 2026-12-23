"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, MoveHorizontal, RotateCcw, Sparkles, Upload, Wand2 } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import {
  formatBytes,
  loadImageElement,
  readFileAsDataUrl,
  triggerBlobDownload,
} from "@/lib/utilities/file-helpers";

function nextPow2(n: number): number {
  let p = 1;
  while (p < n) p <<= 1;
  return p;
}

function fft1d(re: Float32Array, im: Float32Array, dir: 1 | -1) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) {
      j ^= bit;
    }
    j ^= bit;
    if (i < j) {
      const tr = re[i];
      re[i] = re[j];
      re[j] = tr;
      const ti = im[i];
      im[i] = im[j];
      im[j] = ti;
    }
  }

  for (let len = 2; len <= n; len <<= 1) {
    const ang = (2 * Math.PI * -dir) / len;
    const wlenRe = Math.cos(ang);
    const wlenIm = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let wRe = 1;
      let wIm = 0;
      const half = len >> 1;
      for (let j = 0; j < half; j++) {
        const uIdx = i + j;
        const vIdx = uIdx + half;
        const vRe = re[vIdx] * wRe - im[vIdx] * wIm;
        const vIm = re[vIdx] * wIm + im[vIdx] * wRe;
        re[vIdx] = re[uIdx] - vRe;
        im[vIdx] = im[uIdx] - vIm;
        re[uIdx] += vRe;
        im[uIdx] += vIm;
        const nextWRe = wRe * wlenRe - wIm * wlenIm;
        wIm = wRe * wlenIm + wIm * wlenRe;
        wRe = nextWRe;
      }
    }
  }

  if (dir === -1) {
    for (let i = 0; i < n; i++) {
      re[i] /= n;
      im[i] /= n;
    }
  }
}

function fft2d(re: Float32Array, im: Float32Array, pw: number, ph: number, dir: 1 | -1) {
  const rowRe = new Float32Array(pw);
  const rowIm = new Float32Array(pw);
  for (let y = 0; y < ph; y++) {
    const off = y * pw;
    rowRe.set(re.subarray(off, off + pw));
    rowIm.set(im.subarray(off, off + pw));
    fft1d(rowRe, rowIm, dir);
    re.set(rowRe, off);
    im.set(rowIm, off);
  }

  const colRe = new Float32Array(ph);
  const colIm = new Float32Array(ph);
  for (let x = 0; x < pw; x++) {
    for (let y = 0; y < ph; y++) {
      const idx = y * pw + x;
      colRe[y] = re[idx];
      colIm[y] = im[idx];
    }
    fft1d(colRe, colIm, dir);
    for (let y = 0; y < ph; y++) {
      const idx = y * pw + x;
      re[idx] = colRe[y];
      im[idx] = colIm[y];
    }
  }
}

/**
 * Estimates optimal blur sigma (1.5..12px) from normalized Laplacian edge energy.
 */
function estimateBlurSigma(source: ImageData): number {
  const { width: w, height: h, data: src } = source;
  const stepX = Math.max(1, Math.floor(w / 160));
  const stepY = Math.max(1, Math.floor(h / 160));
  let edgeSum = 0;
  let count = 0;

  const lumAt = (x: number, y: number) => {
    const p = (y * w + x) * 4;
    return 0.299 * src[p] + 0.587 * src[p + 1] + 0.114 * src[p + 2];
  };

  for (let y = stepY; y < h - stepY; y += stepY) {
    for (let x = stepX; x < w - stepX; x += stepX) {
      const c = lumAt(x, y);
      const lap = Math.abs(
        4 * c - lumAt(x - 1, y) - lumAt(x + 1, y) - lumAt(x, y - 1) - lumAt(x, y + 1)
      );
      edgeSum += lap;
      count++;
    }
  }

  const avgLap = count > 0 ? edgeSum / count : 8;
  // Sharper images have avgLap ~12+; heavily blurred portraits have avgLap ~1..4
  if (avgLap < 2.2) return 10.5;
  if (avgLap < 4.0) return 7.5;
  if (avgLap < 6.5) return 5.0;
  return 2.5;
}

/**
 * Fast 3x3 edge-preserving bilateral filter on luminance to remove Wiener ringing
 * in flat regions (skin/sky) while keeping restored edges intact.
 */
function bilateralClean(yBuf: Float32Array, w: number, h: number, rangeSigma: number): Float32Array {
  const out = new Float32Array(w * h);
  const invTwoSigmaR2 = 1 / (2 * rangeSigma * rangeSigma);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const center = yBuf[y * w + x];
      let wSum = 0;
      let vSum = 0;
      const y0 = Math.max(0, y - 1);
      const y1 = Math.min(h - 1, y + 1);
      const x0 = Math.max(0, x - 1);
      const x1 = Math.min(w - 1, x + 1);

      for (let ky = y0; ky <= y1; ky++) {
        for (let kx = x0; kx <= x1; kx++) {
          const val = yBuf[ky * w + kx];
          const diff = val - center;
          const weight = Math.exp(-(diff * diff) * invTwoSigmaR2);
          wSum += weight;
          vSum += weight * val;
        }
      }
      out[y * w + x] = vSum / wSum;
    }
  }
  return out;
}

/**
 * Fast separable 1-px box blur for fine-detail high-pass extraction.
 */
function boxBlur1px(src: Float32Array, w: number, h: number): Float32Array {
  const temp = new Float32Array(w * h);
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const off = y * w;
    for (let x = 0; x < w; x++) {
      const l = src[off + Math.max(0, x - 1)];
      const c = src[off + x];
      const r = src[off + Math.min(w - 1, x + 1)];
      temp[off + x] = (l + c + r) / 3;
    }
  }
  for (let y = 0; y < h; y++) {
    const ym = Math.max(0, y - 1) * w;
    const yc = y * w;
    const yp = Math.min(h - 1, y + 1) * w;
    for (let x = 0; x < w; x++) {
      out[yc + x] = (temp[ym + x] + temp[yc + x] + temp[yp + x]) / 3;
    }
  }
  return out;
}

/**
 * 3-Stage Hybrid Deblur Pipeline:
 * 1. 2D FFT Wiener Deconvolution (inverts Gaussian/focus blur up to 16px)
 * 2. Edge-Preserving Bilateral Ringing Suppression
 * 3. Fine-Scale High-Pass Edge Enhancement + Micro-Contrast
 */
function hybridDeblurImageData(
  source: ImageData,
  sigma: number,
  strengthPct: number,
  edgeCrispPct: number
): ImageData {
  const { width: w, height: h, data: src } = source;
  const out = new ImageData(new Uint8ClampedArray(src), w, h);
  const dst = out.data;

  if (strengthPct <= 0 || sigma <= 0.2) return out;

  const pw = nextPow2(w + Math.ceil(sigma * 4));
  const ph = nextPow2(h + Math.ceil(sigma * 4));
  const totalP = pw * ph;

  const imgRe = new Float32Array(totalP);
  const imgIm = new Float32Array(totalP);
  const psfRe = new Float32Array(totalP);
  const psfIm = new Float32Array(totalP);

  const origY = new Float32Array(w * h);
  for (let y = 0; y < ph; y++) {
    const sy = y < h ? y : Math.max(0, 2 * h - 1 - y) % h;
    for (let x = 0; x < pw; x++) {
      const sx = x < w ? x : Math.max(0, 2 * w - 1 - x) % w;
      const p = (sy * w + sx) * 4;
      const lum = 0.299 * src[p] + 0.587 * src[p + 1] + 0.114 * src[p + 2];
      if (y < h && x < w) origY[y * w + x] = lum;
      imgRe[y * pw + x] = lum;
    }
  }

  const twoSigma2 = 2 * sigma * sigma;
  let psfSum = 0;
  for (let y = 0; y < ph; y++) {
    const dy = y <= ph / 2 ? y : y - ph;
    for (let x = 0; x < pw; x++) {
      const dx = x <= pw / 2 ? x : x - pw;
      const d2 = dx * dx + dy * dy;
      if (d2 <= twoSigma2 * 9) {
        const v = Math.exp(-d2 / twoSigma2);
        psfRe[y * pw + x] = v;
        psfSum += v;
      }
    }
  }
  for (let i = 0; i < totalP; i++) psfRe[i] /= psfSum;

  fft2d(imgRe, imgIm, pw, ph, 1);
  fft2d(psfRe, psfIm, pw, ph, 1);

  const normStr = Math.min(1, Math.max(0.05, strengthPct / 100));
  const K = 0.05 * Math.pow(0.025, normStr);

  for (let i = 0; i < totalP; i++) {
    const hr = psfRe[i];
    const hi = psfIm[i];
    const mag2 = hr * hr + hi * hi;
    const denom = mag2 + K;
    const yr = imgRe[i];
    const yi = imgIm[i];
    imgRe[i] = (yr * hr + yi * hi) / denom;
    imgIm[i] = (yi * hr - yr * hi) / denom;
  }

  fft2d(imgRe, imgIm, pw, ph, -1);

  // Extract restored luminance crop
  const wienerY = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const v = imgRe[y * pw + x];
      wienerY[y * w + x] = v < 0 ? 0 : v > 255 ? 255 : v;
    }
  }

  // Stage 2: Edge-preserving bilateral clean to suppress flat-region ringing
  const cleanedY = bilateralClean(wienerY, w, h, 14);

  // Stage 3: Fine-scale high-pass edge crispness boost
  const smooth1px = boxBlur1px(cleanedY, w, h);
  const crispGain = (edgeCrispPct / 100) * 1.45;

  for (let i = 0; i < w * h; i++) {
    const p = i * 4;
    const fineDetail = cleanedY[i] - smooth1px[i];
    const finalY = cleanedY[i] + fineDetail * crispGain;
    const deltaY = finalY - origY[i];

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
  const [sigma, setSigma] = useState(6.0);
  const [strength, setStrength] = useState(78);
  const [edgeCrisp, setEdgeCrisp] = useState(40);
  const [sliderPos, setSliderPos] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [format, setFormat] = useState<"image/png" | "image/jpeg">("image/png");
  const [error, setError] = useState<string | null>(null);

  const renderCanvases = useCallback(
    (base: ImageData, sig: number, str: number, crisp: number) => {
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
      const cleared = hybridDeblurImageData(base, sig, str, crisp);
      aCtx.putImageData(cleared, 0, 0);
    },
    []
  );

  useEffect(() => {
    if (origData) {
      renderCanvases(origData, sigma, strength, edgeCrisp);
    }
  }, [origData, sigma, strength, edgeCrisp, renderCanvases]);

  async function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setError(null);

    try {
      const url = await readFileAsDataUrl(f);
      const img = await loadImageElement(url);

      const maxDim = 960;
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      const targetW = Math.max(16, Math.round(img.naturalWidth * scale));
      const targetH = Math.max(16, Math.round(img.naturalHeight * scale));

      const offscreen = document.createElement("canvas");
      offscreen.width = targetW;
      offscreen.height = targetH;
      const ctx = offscreen.getContext("2d");
      if (!ctx) return;

      ctx.drawImage(img, 0, 0, targetW, targetH);
      const imgData = ctx.getImageData(0, 0, targetW, targetH);

      const autoSigma = estimateBlurSigma(imgData);
      setSigma(autoSigma);
      setStrength(autoSigma >= 7 ? 84 : 72);
      setEdgeCrisp(autoSigma >= 7 ? 45 : 30);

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

  function applyPreset(preset: "soft" | "medium" | "heavy" | "text") {
    if (preset === "soft") {
      setSigma(2.5);
      setStrength(65);
      setEdgeCrisp(25);
    } else if (preset === "medium") {
      setSigma(6.0);
      setStrength(78);
      setEdgeCrisp(40);
    } else if (preset === "heavy") {
      setSigma(10.5);
      setStrength(86);
      setEdgeCrisp(50);
    } else {
      setSigma(4.0);
      setStrength(90);
      setEdgeCrisp(60);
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
            : "Upload your blurry photo (JPG, PNG, WebP) to deblur and compare live"}
        </p>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Auto-detects blur radius and runs 3-stage Wiener Deconvolution + Bilateral Denoise + Edge Enhancement.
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
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-medium text-[var(--text-secondary)]">Presets:</span>
            {(
              [
                { id: "soft", label: "Soft Focus" },
                { id: "medium", label: "Medium Blur" },
                { id: "heavy", label: "Heavy Blur" },
                { id: "text", label: "Blurry Text" },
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
            {origData && (
              <button
                type="button"
                onClick={() => {
                  const est = estimateBlurSigma(origData);
                  setSigma(est);
                  setStrength(est >= 7 ? 84 : 72);
                  setEdgeCrisp(est >= 7 ? 45 : 30);
                }}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--accent-primary)] bg-[var(--bg-accent-soft)] px-2.5 py-1.5 font-medium text-[var(--accent-primary)] cursor-pointer"
              >
                <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                Auto-Detect
              </button>
            )}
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

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Estimated Blur Radius ({sigma.toFixed(1)}px)
            </label>
            <input
              type="range"
              min={1}
              max={16}
              step={0.5}
              value={sigma}
              onChange={(e) => setSigma(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Deconvolution Strength ({strength}%)
            </label>
            <input
              type="range"
              min={10}
              max={100}
              step={2}
              value={strength}
              onChange={(e) => setStrength(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Edge Crispness ({edgeCrisp}%)
            </label>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={edgeCrisp}
              onChange={(e) => setEdgeCrisp(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent-primary)]"
            />
          </div>
        </div>

        <div
          ref={sliderContainerRef}
          role="slider"
          tabIndex={0}
          aria-label="Compare original blurry image with deconvolved clear output"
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
          <canvas
            ref={afterCanvasRef}
            className="block max-h-[500px] w-full object-contain"
          />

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

        <Alert variant="info">
          Wiener deconvolution mathematically inverts optical/Gaussian blur up to ~16px.
          If a photo has extreme blur where fine facial details were completely erased,
          no mathematical filter can fully invent missing features without generative AI.
        </Alert>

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
