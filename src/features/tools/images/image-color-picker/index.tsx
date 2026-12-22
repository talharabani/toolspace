"use client";

import { useRef, useState } from "react";
import { Check, Copy, Pipette, Upload } from "lucide-react";
import { Alert } from "@/components/ui/Primitives";
import {
  loadImageElement,
  readFileAsDataUrl,
} from "@/lib/utilities/file-helpers";

interface ColorInfo {
  hex: string;
  rgb: string;
  hsl: string;
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function rgbToHsl(r: number, g: number, b: number): string {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(
    l * 100
  )}%)`;
}

function extractDominantColors(imgData: ImageData, count = 6): string[] {
  const buckets = new Map<string, { r: number; g: number; b: number; n: number }>();
  const data = imgData.data;
  const step = Math.max(4, Math.floor((imgData.width * imgData.height) / 3000) * 4);

  for (let i = 0; i < data.length; i += step) {
    if (data[i + 3] < 128) continue;
    // Quantize into 24-step buckets
    const qr = Math.round(data[i] / 24) * 24;
    const qg = Math.round(data[i + 1] / 24) * 24;
    const qb = Math.round(data[i + 2] / 24) * 24;
    const key = `${qr},${qg},${qb}`;
    const prev = buckets.get(key);
    if (prev) {
      prev.r += data[i];
      prev.g += data[i + 1];
      prev.b += data[i + 2];
      prev.n += 1;
    } else {
      buckets.set(key, { r: data[i], g: data[i + 1], b: data[i + 2], n: 1 });
    }
  }

  return Array.from(buckets.values())
    .sort((a, b) => b.n - a.n)
    .slice(0, count)
    .map((b) =>
      rgbToHex(Math.round(b.r / b.n), Math.round(b.g / b.n), Math.round(b.b / b.n))
    );
}

export default function ImageColorPickerModule() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [hasImage, setHasImage] = useState(false);
  const [activeColor, setActiveColor] = useState<ColorInfo | null>(null);
  const [savedColors, setSavedColors] = useState<string[]>([]);
  const [dominantColors, setDominantColors] = useState<string[]>([]);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setError(null);
    setSavedColors([]);

    try {
      const url = await readFileAsDataUrl(f);
      const img = await loadImageElement(url);
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const dom = extractDominantColors(imgData, 6);

      setFile(f);
      setHasImage(true);
      setDominantColors(dom);
      setActiveColor({
        hex: rgbToHex(imgData.data[0], imgData.data[1], imgData.data[2]),
        rgb: `rgb(${imgData.data[0]}, ${imgData.data[1]}, ${imgData.data[2]})`,
        hsl: rgbToHsl(imgData.data[0], imgData.data[1], imgData.data[2]),
      });
    } catch {
      setError("Could not load this image.");
    }
  }

  function readPixelAt(clientX: number, clientY: number): ColorInfo | null {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const rect = canvas.getBoundingClientRect();
    const x = Math.min(
      canvas.width - 1,
      Math.max(0, Math.floor(((clientX - rect.left) / rect.width) * canvas.width))
    );
    const y = Math.min(
      canvas.height - 1,
      Math.max(0, Math.floor(((clientY - rect.top) / rect.height) * canvas.height))
    );
    const pixel = ctx.getImageData(x, y, 1, 1).data;
    return {
      hex: rgbToHex(pixel[0], pixel[1], pixel[2]),
      rgb: `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`,
      hsl: rgbToHsl(pixel[0], pixel[1], pixel[2]),
    };
  }

  async function copyColor(val: string) {
    await navigator.clipboard?.writeText(val);
    setCopiedHex(val);
    setTimeout(() => setCopiedHex(null), 1200);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {file
            ? `${file.name} — move cursor or click anywhere on the image to pick colors`
            : "Select an image to pick pixel colors and extract its palette"}
        </p>
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>Choose Image</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleSelect}
            className="sr-only"
          />
        </label>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      <div className={hasImage ? "space-y-5" : "hidden"}>
        <div className="grid gap-5 md:grid-cols-[1fr_260px]">
          <div className="overflow-hidden rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-2">
            <canvas
              ref={canvasRef}
              onMouseMove={(e) => {
                const c = readPixelAt(e.clientX, e.clientY);
                if (c) setActiveColor(c);
              }}
              onClick={(e) => {
                const c = readPixelAt(e.clientX, e.clientY);
                if (c) {
                  setActiveColor(c);
                  setSavedColors((prev) =>
                    prev.includes(c.hex) ? prev : [c.hex, ...prev].slice(0, 12)
                  );
                }
              }}
              className="mx-auto max-h-96 w-auto max-w-full cursor-crosshair"
            />
          </div>

          {activeColor && (
            <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div
                  className="h-12 w-12 rounded-md border border-[var(--border-default)] shrink-0"
                  style={{ backgroundColor: activeColor.hex }}
                />
                <div>
                  <p className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
                    <Pipette className="h-3.5 w-3.5" aria-hidden="true" />
                    Active Color
                  </p>
                  <p className="text-base font-bold font-mono text-[var(--text-primary)]">
                    {activeColor.hex}
                  </p>
                </div>
              </div>

              {[activeColor.hex, activeColor.rgb, activeColor.hsl].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => copyColor(val)}
                  className="flex w-full items-center justify-between rounded border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-mono text-[var(--text-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
                >
                  <span className="truncate">{val}</span>
                  {copiedHex === val ? (
                    <Check className="h-3.5 w-3.5 text-[var(--status-success)] shrink-0" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {dominantColors.length > 0 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Dominant Image Palette (click to copy)
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {dominantColors.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => copyColor(hex)}
                  className="inline-flex items-center gap-2 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-mono hover:border-[var(--accent-primary)] cursor-pointer"
                >
                  <span
                    className="h-4 w-4 rounded-sm border border-[var(--border-default)]"
                    style={{ backgroundColor: hex }}
                  />
                  <span>{copiedHex === hex ? "Copied!" : hex}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {savedColors.length > 0 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Picked Swatches (click image to add)
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {savedColors.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => copyColor(hex)}
                  className="inline-flex items-center gap-2 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-mono hover:border-[var(--accent-primary)] cursor-pointer"
                >
                  <span
                    className="h-4 w-4 rounded-sm border border-[var(--border-default)]"
                    style={{ backgroundColor: hex }}
                  />
                  <span>{copiedHex === hex ? "Copied!" : hex}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
