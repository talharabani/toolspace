"use client";

import { useState } from "react";
import { Download, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import {
  formatBytes,
  loadImageElement,
  readFileAsDataUrl,
  triggerBlobDownload,
} from "@/lib/utilities/file-helpers";

export default function ImageResizerModule() {
  const [file, setFile] = useState<File | null>(null);
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [origDims, setOrigDims] = useState<{ w: number; h: number } | null>(null);
  const [width, setWidth] = useState<number>(0);
  const [height, setHeight] = useState<number>(0);
  const [lockAspect, setLockAspect] = useState<boolean>(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneMsg, setDoneMsg] = useState<string | null>(null);

  async function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setError(null);
    setDoneMsg(null);

    try {
      const url = await readFileAsDataUrl(f);
      const img = await loadImageElement(url);
      setFile(f);
      setDataUrl(url);
      setOrigDims({ w: img.naturalWidth, h: img.naturalHeight });
      setWidth(img.naturalWidth);
      setHeight(img.naturalHeight);
    } catch {
      setError("Could not read this image.");
    }
  }

  function handleWidthChange(newW: number) {
    setWidth(newW);
    if (lockAspect && origDims && origDims.w > 0 && newW > 0) {
      setHeight(Math.round((newW / origDims.w) * origDims.h));
    }
  }

  function handleHeightChange(newH: number) {
    setHeight(newH);
    if (lockAspect && origDims && origDims.h > 0 && newH > 0) {
      setWidth(Math.round((newH / origDims.h) * origDims.w));
    }
  }

  async function handleResize() {
    if (!file || !dataUrl || width < 1 || height < 1) {
      setError("Enter valid positive width and height values.");
      return;
    }

    setIsProcessing(true);
    setError(null);
    setDoneMsg(null);

    try {
      const img = await loadImageElement(dataUrl);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, width, height);

      const mime = file.type === "image/png" ? "image/png" : "image/jpeg";
      const ext = mime === "image/png" ? "png" : "jpg";

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Resize failed"))),
          mime,
          0.92
        );
      });

      const outName = `${file.name.replace(/\.[^.]+$/, "")}-${width}x${height}.${ext}`;
      triggerBlobDownload(blob, outName);
      setDoneMsg(`Resized to ${width}×${height}px (${formatBytes(blob.size)}).`);
    } catch {
      setError("Failed to resize this image.");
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
            ? `${file.name} (${origDims.w} × ${origDims.h} px)`
            : "Select an image to resize"}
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
              <label
                htmlFor="resize-w"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Width (px)
              </label>
              <input
                id="resize-w"
                type="number"
                min={1}
                max={10000}
                value={width}
                onChange={(e) => handleWidthChange(Number(e.target.value))}
                className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="resize-h"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Height (px)
              </label>
              <input
                id="resize-h"
                type="number"
                min={1}
                max={10000}
                value={height}
                onChange={(e) => handleHeightChange(Number(e.target.value))}
                className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={lockAspect}
                onChange={(e) => setLockAspect(e.target.checked)}
              />
              <span>Lock aspect ratio</span>
            </label>

            <div className="flex flex-wrap gap-2">
              {[
                { label: "HD 1280×720", w: 1280, h: 720 },
                { label: "FHD 1920×1080", w: 1920, h: 1080 },
                { label: "Square 1080×1080", w: 1080, h: 1080 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setLockAspect(false);
                    setWidth(preset.w);
                    setHeight(preset.h);
                  }}
                  className="rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent-primary)] cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <Button type="button" onClick={handleResize} loading={isProcessing}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Resize &amp; Download
          </Button>
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}
      {doneMsg && <Alert variant="success">{doneMsg}</Alert>}
    </div>
  );
}
