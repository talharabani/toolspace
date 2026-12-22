"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Eraser, Pipette, RotateCcw, Upload, Wand2 } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import {
  loadImageElement,
  readFileAsDataUrl,
  triggerBlobDownload,
} from "@/lib/utilities/file-helpers";

function colorDistance(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
): number {
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
}

function sampleBorderColor(imgData: ImageData): [number, number, number] {
  const { width: w, height: h, data } = imgData;
  const samples: [number, number, number][] = [];
  const stepX = Math.max(1, Math.floor(w / 6));
  const stepY = Math.max(1, Math.floor(h / 6));

  for (let x = 0; x < w; x += stepX) {
    const pTop = x * 4;
    const pBot = ((h - 1) * w + x) * 4;
    if (data[pTop + 3] > 20) samples.push([data[pTop], data[pTop + 1], data[pTop + 2]]);
    if (data[pBot + 3] > 20) samples.push([data[pBot], data[pBot + 1], data[pBot + 2]]);
  }
  for (let y = 0; y < h; y += stepY) {
    const pLeft = (y * w) * 4;
    const pRight = (y * w + (w - 1)) * 4;
    if (data[pLeft + 3] > 20) samples.push([data[pLeft], data[pLeft + 1], data[pLeft + 2]]);
    if (data[pRight + 3] > 20) samples.push([data[pRight], data[pRight + 1], data[pRight + 2]]);
  }

  if (samples.length === 0) return [255, 255, 255];

  const rList = samples.map((s) => s[0]).sort((a, b) => a - b);
  const gList = samples.map((s) => s[1]).sort((a, b) => a - b);
  const bList = samples.map((s) => s[2]).sort((a, b) => a - b);
  const mid = Math.floor(samples.length / 2);
  return [rList[mid], gList[mid], bList[mid]];
}

export default function ImageBackgroundRemoverModule() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [origImageData, setOrigImageData] = useState<ImageData | null>(null);
  const [tolerance, setTolerance] = useState<number>(58);
  const [feather, setFeather] = useState<number>(16);
  const [removalMode, setRemovalMode] = useState<"flood" | "global">("flood");
  const [toolMode, setToolMode] = useState<"pick" | "erase">("pick");
  const [brushSize, setBrushSize] = useState<number>(24);
  const [isErasing, setIsErasing] = useState(false);
  const [targetColor, setTargetColor] = useState<[number, number, number] | null>(
    null
  );
  const [removedPct, setRemovedPct] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const applyRemoval = useCallback(
    (
      base: ImageData,
      rgb: [number, number, number],
      tol: number,
      soft: number,
      mode: "flood" | "global"
    ) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const w = base.width;
      const h = base.height;
      const out = new ImageData(new Uint8ClampedArray(base.data), w, h);
      const data = out.data;
      const maxDist = tol + soft;
      let cleared = 0;

      if (mode === "global") {
        for (let i = 0; i < w * h; i++) {
          const p = i * 4;
          const dist = colorDistance(
            data[p],
            data[p + 1],
            data[p + 2],
            rgb[0],
            rgb[1],
            rgb[2]
          );
          if (dist <= maxDist) {
            if (dist <= tol) {
              data[p + 3] = 0;
              cleared += 1;
            } else {
              const alphaFactor = (dist - tol) / Math.max(1, soft);
              data[p + 3] = Math.round(data[p + 3] * alphaFactor);
            }
          }
        }
      } else {
        const visited = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const enqueue = (idx: number) => {
          if (visited[idx]) return;
          visited[idx] = 1;
          queue[tail++] = idx;
        };

        for (let x = 0; x < w; x++) {
          enqueue(x);
          enqueue((h - 1) * w + x);
        }
        for (let y = 0; y < h; y++) {
          enqueue(y * w);
          enqueue(y * w + (w - 1));
        }

        while (head < tail) {
          const idx = queue[head++];
          const p = idx * 4;
          const dist = colorDistance(
            data[p],
            data[p + 1],
            data[p + 2],
            rgb[0],
            rgb[1],
            rgb[2]
          );

          if (dist <= maxDist) {
            if (dist <= tol) {
              data[p + 3] = 0;
              cleared += 1;
            } else {
              const alphaFactor = (dist - tol) / Math.max(1, soft);
              data[p + 3] = Math.round(data[p + 3] * alphaFactor);
            }

            const x = idx % w;
            const y = (idx - x) / w;
            if (x > 0) enqueue(idx - 1);
            if (x < w - 1) enqueue(idx + 1);
            if (y > 0) enqueue(idx - w);
            if (y < h - 1) enqueue(idx + w);
          }
        }
      }

      ctx.putImageData(out, 0, 0);
      setRemovedPct(Math.round((cleared / (w * h)) * 100));
    },
    []
  );

  useEffect(() => {
    if (origImageData && targetColor) {
      applyRemoval(origImageData, targetColor, tolerance, feather, removalMode);
    }
  }, [origImageData, targetColor, tolerance, feather, removalMode, applyRemoval]);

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
      setOrigImageData(imgData);
      setTargetColor(sampleBorderColor(imgData));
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
      x: Math.min(canvas.width - 1, Math.max(0, Math.floor((clientX - rect.left) * scaleX))),
      y: Math.min(canvas.height - 1, Math.max(0, Math.floor((clientY - rect.top) * scaleY))),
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

  function handleCanvasPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!origImageData) return;
    if (toolMode === "erase") {
      setIsErasing(true);
      eraseAt(e.clientX, e.clientY);
      return;
    }

    const coords = getCanvasCoords(e.clientX, e.clientY);
    if (!coords) return;
    const p = (coords.y * origImageData.width + coords.x) * 4;
    setTargetColor([
      origImageData.data[p],
      origImageData.data[p + 1],
      origImageData.data[p + 2],
    ]);
  }

  function handleReset() {
    if (!origImageData || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;
    ctx.putImageData(origImageData, 0, 0);
    setTargetColor(null);
    setRemovedPct(0);
  }

  function handleDownload() {
    if (!canvasRef.current || !file) return;
    canvasRef.current.toBlob((blob) => {
      if (!blob) return;
      const outName = `${file.name.replace(/\.[^.]+$/, "")}-transparent.png`;
      triggerBlobDownload(blob, outName);
    }, "image/png");
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {file
            ? `${file.name} — ${removedPct}% background cleared`
            : "Select an image to remove its background"}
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

      <div className={origImageData ? "space-y-4" : "hidden"}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setToolMode("pick")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                toolMode === "pick"
                  ? "bg-[var(--accent-primary)] text-white"
                  : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
              }`}
            >
              <Pipette className="h-3.5 w-3.5" aria-hidden="true" />
              Click to Sample Color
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
              Manual Eraser Brush
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-[var(--text-secondary)]">Match Mode:</span>
            <select
              value={removalMode}
              onChange={(e) => setRemovalMode(e.target.value as "flood" | "global")}
              className="h-8 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2 text-xs"
            >
              <option value="flood">Edge Flood-Fill (keeps inner details)</option>
              <option value="global">Global Color Match (removes enclosed areas)</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Color Tolerance ({tolerance})
            </label>
            <input
              type="range"
              min={10}
              max={150}
              value={tolerance}
              onChange={(e) => setTolerance(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent-primary)]"
            />
          </div>
          {toolMode === "erase" ? (
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Eraser Brush Size ({brushSize}px)
              </label>
              <input
                type="range"
                min={6}
                max={72}
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--accent-primary)]"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Edge Feathering ({feather})
              </label>
              <input
                type="range"
                min={0}
                max={45}
                value={feather}
                onChange={(e) => setFeather(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--accent-primary)]"
              />
            </div>
          )}
        </div>

        <div
          className="overflow-hidden rounded-lg border border-[var(--border-default)] p-2"
          style={{
            backgroundImage:
              "linear-gradient(45deg, #e5e7eb 25%, transparent 25%), linear-gradient(-45deg, #e5e7eb 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e7eb 75%), linear-gradient(-45deg, transparent 75%, #e5e7eb 75%)",
            backgroundSize: "16px 16px",
            backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
          }}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={(e) => {
              if (isErasing && toolMode === "erase") {
                eraseAt(e.clientX, e.clientY);
              }
            }}
            onPointerUp={() => setIsErasing(false)}
            onPointerLeave={() => setIsErasing(false)}
            className="mx-auto max-h-96 w-auto max-w-full cursor-crosshair touch-none"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              if (!origImageData) return;
              setTargetColor(sampleBorderColor(origImageData));
            }}
          >
            <Wand2 className="h-4 w-4" aria-hidden="true" />
            Auto-Detect Background
          </Button>
          <Button type="button" onClick={handleDownload}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Download Transparent PNG
          </Button>
          <Button type="button" variant="ghost" onClick={handleReset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset
          </Button>
        </div>
      </div>
    </div>
  );
}
