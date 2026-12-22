"use client";

import { useEffect, useState } from "react";
import { Download, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import {
  formatBytes,
  loadImageElement,
  readFileAsDataUrl,
} from "@/lib/utilities/file-helpers";

export default function ImageCompressorModule() {
  const [file, setFile] = useState<File | null>(null);
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [quality, setQuality] = useState<number>(0.75);
  const [format, setFormat] = useState<"image/jpeg" | "image/webp" | "image/png">(
    "image/jpeg"
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    size: number;
    downloadUrl: string;
    filename: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (result?.downloadUrl) {
        URL.revokeObjectURL(result.downloadUrl);
      }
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
      setFile(f);
      setDataUrl(url);
    } catch {
      setError("Could not read this image.");
    }
  }

  async function handleCompress() {
    if (!file || !dataUrl) return;
    setIsProcessing(true);
    setError(null);

    try {
      const img = await loadImageElement(dataUrl);
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");

      if (format === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Compression failed"))),
          format,
          format === "image/png" ? undefined : quality
        );
      });

      const ext =
        format === "image/webp" ? "webp" : format === "image/png" ? "png" : "jpg";
      const filename = `${file.name.replace(/\.[^.]+$/, "")}-compressed.${ext}`;
      const downloadUrl = URL.createObjectURL(blob);

      setResult({
        size: blob.size,
        downloadUrl,
        filename,
      });
    } catch {
      setError("Failed to compress image.");
    } finally {
      setIsProcessing(false);
    }
  }

  const savingsPct =
    file && result
      ? Math.round(((file.size - result.size) / file.size) * 100)
      : 0;

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {file
            ? `${file.name} (${formatBytes(file.size)})`
            : "Select a JPG, PNG, or WebP image to compress"}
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

      {dataUrl && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="compress-fmt"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Output Format
              </label>
              <select
                id="compress-fmt"
                value={format}
                onChange={(e) =>
                  setFormat(
                    e.target.value as "image/jpeg" | "image/webp" | "image/png"
                  )
                }
                className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
              >
                <option value="image/jpeg">JPEG (.jpg)</option>
                <option value="image/webp">WebP (.webp — smallest)</option>
                <option value="image/png">PNG (.png — lossless)</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="compress-qual"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Quality ({Math.round(quality * 100)}%)
              </label>
              <input
                id="compress-qual"
                type="range"
                min={0.1}
                max={0.95}
                step={0.05}
                value={quality}
                disabled={format === "image/png"}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-3 w-full accent-[var(--accent-primary)] disabled:opacity-40"
              />
            </div>
          </div>

          <Button type="button" onClick={handleCompress} loading={isProcessing}>
            Compress Image
          </Button>
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}

      {result && file && (
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span>
              Original: <strong>{formatBytes(file.size)}</strong>
            </span>
            <span>
              Compressed: <strong>{formatBytes(result.size)}</strong>
            </span>
            <span className="font-semibold text-[var(--accent-primary)]">
              {savingsPct >= 0
                ? `${savingsPct}% smaller`
                : "Larger than original (try WebP or lower quality)"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={result.downloadUrl}
              alt="Compressed preview"
              className="h-20 w-20 rounded border border-[var(--border-default)] object-cover bg-white"
            />
            <a
              href={result.downloadUrl}
              download={result.filename}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[var(--accent-primary)] px-4 text-sm font-medium text-white hover:bg-[var(--accent-hover)] transition-colors"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download Compressed Image</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
