"use client";

import { useEffect, useState } from "react";
import { Download, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import {
  formatBytes,
  loadImageElement,
  readFileAsDataUrl,
} from "@/lib/utilities/file-helpers";

interface ImageFormatConverterClientProps {
  acceptMime: string;
  sourceLabel: string;
  targetMime: "image/jpeg" | "image/png" | "image/webp";
  targetExt: "jpg" | "png" | "webp";
  allowQuality?: boolean;
  allowBgFill?: boolean;
}

export function ImageFormatConverterClient({
  acceptMime,
  sourceLabel,
  targetMime,
  targetExt,
  allowQuality = false,
  allowBgFill = false,
}: ImageFormatConverterClientProps) {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [quality, setQuality] = useState<number>(0.9);
  const [bgColor, setBgColor] = useState<string>("#ffffff");
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    downloadUrl: string;
    filename: string;
    size: number;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (result?.downloadUrl) URL.revokeObjectURL(result.downloadUrl);
    };
  }, [result]);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setError(null);
    setResult(null);
    try {
      const dataUrl = await readFileAsDataUrl(f);
      setFile(f);
      setPreviewUrl(dataUrl);
    } catch {
      setError("Could not read this image file.");
    }
  }

  async function handleConvert() {
    if (!file || !previewUrl) return;
    setIsProcessing(true);
    setError(null);
    setResult(null);

    try {
      const img = await loadImageElement(previewUrl);
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");

      if (allowBgFill || targetMime === "image/jpeg") {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Conversion failed"))),
          targetMime,
          allowQuality ? quality : undefined
        );
      });

      const outName =
        file.name.replace(/\.[^.]+$/, "") + `.${targetExt}`;
      setResult({
        downloadUrl: URL.createObjectURL(blob),
        filename: outName,
        size: blob.size,
      });
    } catch {
      setError("Failed to convert this image.");
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {file
            ? `${file.name} (${formatBytes(file.size)})`
            : `Select a ${sourceLabel} image to convert to ${targetExt.toUpperCase()}`}
        </p>
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>Choose {sourceLabel}</span>
          <input
            type="file"
            accept={acceptMime}
            onChange={handleFileSelect}
            className="sr-only"
          />
        </label>
      </div>

      {previewUrl && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {allowQuality && (
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Output Quality ({Math.round(quality * 100)}%)
                </label>
                <input
                  type="range"
                  min={0.3}
                  max={0.95}
                  step={0.05}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="mt-2 w-full accent-[var(--accent-primary)]"
                />
              </div>
            )}
            {allowBgFill && (
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Background Fill Color
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="h-9 w-12 cursor-pointer rounded border border-[var(--border-default)]"
                  />
                  <span className="text-xs font-mono text-[var(--text-secondary)]">
                    {bgColor}
                  </span>
                </div>
              </div>
            )}
          </div>

          <Button type="button" onClick={handleConvert} loading={isProcessing}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Convert to {targetExt.toUpperCase()}
          </Button>
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}
      {result && file && (
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 flex flex-wrap items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={result.downloadUrl}
            alt="Converted preview"
            className="h-20 w-20 rounded border border-[var(--border-default)] object-cover bg-white"
          />
          <div className="space-y-2">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              {result.filename} ({formatBytes(result.size)})
            </p>
            <a
              href={result.downloadUrl}
              download={result.filename}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-[var(--accent-primary)] px-4 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download {targetExt.toUpperCase()}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
