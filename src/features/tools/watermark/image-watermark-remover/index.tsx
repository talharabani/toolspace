"use client";

import { useRef, useState } from "react";
import { Download, Eraser, RotateCcw } from "lucide-react";
import { FileDropzone } from "@/components/ui/FileDropzone";
import { Alert, Button } from "@/components/ui/Primitives";
import {
  loadImageElement,
  readFileAsDataUrl,
  triggerBlobDownload,
} from "@/lib/utilities/file-helpers";

export default function ImageWatermarkRemoverModule() {
  const imageCanvasRef = useRef<HTMLCanvasElement>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [origData, setOrigData] = useState<ImageData | null>(null);
  const [brushSize, setBrushSize] = useState<number>(18);
  const [isDrawing, setIsDrawing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function processFile(f: File) {
    setError(null);

    try {
      const url = await readFileAsDataUrl(f);
      const img = await loadImageElement(url);
      const imgCanvas = imageCanvasRef.current;
      const maskCanvas = maskCanvasRef.current;
      if (!imgCanvas || !maskCanvas) return;

      imgCanvas.width = img.naturalWidth;
      imgCanvas.height = img.naturalHeight;
      maskCanvas.width = img.naturalWidth;
      maskCanvas.height = img.naturalHeight;

      const ctx = imgCanvas.getContext("2d");
      const mCtx = maskCanvas.getContext("2d");
      if (!ctx || !mCtx) return;

      ctx.drawImage(img, 0, 0);
      mCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
      setOrigData(ctx.getImageData(0, 0, imgCanvas.width, imgCanvas.height));
      setFile(f);
    } catch {
      setError("Could not load this image.");
    }
  }

  function paintAt(clientX: number, clientY: number) {
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas || !origData) return;
    const rect = maskCanvas.getBoundingClientRect();
    const scaleX = maskCanvas.width / rect.width;
    const scaleY = maskCanvas.height / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    const mCtx = maskCanvas.getContext("2d");
    if (!mCtx) return;
    mCtx.fillStyle = "rgba(180, 45, 45, 0.55)";
    mCtx.beginPath();
    mCtx.arc(x, y, brushSize * scaleX * 0.5, 0, Math.PI * 2);
    mCtx.fill();
  }

  function handleCleanArea() {
    const imgCanvas = imageCanvasRef.current;
    const maskCanvas = maskCanvasRef.current;
    if (!imgCanvas || !maskCanvas || !origData) return;

    const ctx = imgCanvas.getContext("2d");
    const mCtx = maskCanvas.getContext("2d");
    if (!ctx || !mCtx) return;

    const w = imgCanvas.width;
    const h = imgCanvas.height;
    const imgData = ctx.getImageData(0, 0, w, h);
    const maskData = mCtx.getImageData(0, 0, w, h).data;
    const pixels = imgData.data;

    const maskedIndices: number[] = [];
    const isMasked = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      if (maskData[i * 4 + 3] > 10) {
        isMasked[i] = 1;
        maskedIndices.push(i);
      }
    }

    if (maskedIndices.length === 0) {
      setError("Brush over the mark or timestamp on the image first.");
      return;
    }

    setError(null);
    // Order masked pixels by Manhattan distance to nearest unmasked boundary (onion-peel)
    const dist = new Int32Array(w * h).fill(-1);
    const bfsQueue = new Int32Array(w * h);
    let qHead = 0;
    let qTail = 0;

    for (let i = 0; i < w * h; i++) {
      if (!isMasked[i]) {
        dist[i] = 0;
        bfsQueue[qTail++] = i;
      }
    }

    while (qHead < qTail) {
      const idx = bfsQueue[qHead++];
      const x = idx % w;
      const y = (idx - x) / w;
      const dNext = dist[idx] + 1;
      const neighbors = [
        x > 0 ? idx - 1 : -1,
        x + 1 < w ? idx + 1 : -1,
        y > 0 ? idx - w : -1,
        y + 1 < h ? idx + w : -1,
      ];
      for (const n of neighbors) {
        if (n >= 0 && dist[n] === -1) {
          dist[n] = dNext;
          bfsQueue[qTail++] = n;
        }
      }
    }

    // Sort masked pixels from outside edge inward so clean texture propagates sharply
    const orderedMask = [...maskedIndices].sort((a, b) => dist[a] - dist[b]);

    const passes = 48;
    for (let pass = 0; pass < passes; pass++) {
      for (const idx of orderedMask) {
        const x = idx % w;
        const y = (idx - x) / w;

        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let weightSum = 0;

        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
            const nIdx = ny * w + nx;
            if (pass === 0 && isMasked[nIdx] && dist[nIdx] >= dist[idx]) continue;
            const distSq = dx * dx + dy * dy;
            const baseW = isMasked[nIdx] ? 0.6 : 2.5;
            const weight = baseW / distSq;
            const p = nIdx * 4;
            rSum += pixels[p] * weight;
            gSum += pixels[p + 1] * weight;
            bSum += pixels[p + 2] * weight;
            weightSum += weight;
          }
        }

        if (weightSum > 0) {
          const p = idx * 4;
          pixels[p] = Math.round(rSum / weightSum);
          pixels[p + 1] = Math.round(gSum / weightSum);
          pixels[p + 2] = Math.round(bSum / weightSum);
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
    mCtx.clearRect(0, 0, w, h);
  }

  function handleReset() {
    if (!origData || !imageCanvasRef.current || !maskCanvasRef.current) return;
    imageCanvasRef.current.getContext("2d")?.putImageData(origData, 0, 0);
    maskCanvasRef.current
      .getContext("2d")
      ?.clearRect(0, 0, origData.width, origData.height);
    setError(null);
  }

  function handleDownload() {
    if (!imageCanvasRef.current || !file) return;
    imageCanvasRef.current.toBlob((blob) => {
      if (!blob) return;
      triggerBlobDownload(
        blob,
        `${file.name.replace(/\.[^.]+$/, "")}-cleaned.png`
      );
    }, "image/png");
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <FileDropzone
        accept="image/jpeg,image/jpg,image/png,image/webp"
        title={
          file
            ? `${file.name} — brush over the mark below, then click Clean Marked Area`
            : "Select your own authorized image to clean"
        }
        buttonLabel="Choose Image"
        onFiles={(files) => {
          if (files[0]) void processFile(files[0]);
        }}
      />

      {error && <Alert variant="error">{error}</Alert>}

      <div className={origData ? "space-y-4" : "hidden"}>
        <div className="max-w-xs">
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Brush Size ({brushSize}px)
          </label>
          <input
            type="range"
            min={6}
            max={60}
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            className="mt-1.5 w-full accent-[var(--accent-primary)]"
          />
        </div>

        <div className="relative flex justify-center overflow-hidden rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-2">
          <div className="relative inline-block max-w-full">
            <canvas
              ref={imageCanvasRef}
              className="block max-h-96 w-auto max-w-full"
            />
            <canvas
              ref={maskCanvasRef}
              onPointerDown={(e) => {
                setIsDrawing(true);
                paintAt(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (isDrawing) paintAt(e.clientX, e.clientY);
              }}
              onPointerUp={() => setIsDrawing(false)}
              onPointerLeave={() => setIsDrawing(false)}
              className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button type="button" onClick={handleCleanArea}>
            <Eraser className="h-4 w-4" aria-hidden="true" />
            Clean Marked Area
          </Button>
          <Button type="button" variant="secondary" onClick={handleDownload}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Download Image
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
