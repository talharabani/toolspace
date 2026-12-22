"use client";

import { useEffect, useState } from "react";
import { Download, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import { formatBytes } from "@/lib/utilities/file-helpers";

export default function HeicToJpgModule() {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState<number>(0.9);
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

  function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setFile(f);
    setResult(null);
    setError(null);
  }

  async function handleConvert() {
    if (!file) return;
    setIsProcessing(true);
    setError(null);

    try {
      const heic2any = (await import("heic2any")).default;
      const converted = await heic2any({
        blob: file,
        toType: "image/jpeg",
        quality,
      });
      const blob = Array.isArray(converted) ? converted[0] : converted;
      const filename = `${file.name.replace(/\.(heic|heif)$/i, "")}.jpg`;
      const downloadUrl = URL.createObjectURL(blob);

      setResult({
        downloadUrl,
        filename,
        size: blob.size,
      });
    } catch {
      setError(
        "Could not decode this HEIC/HEIF file. Ensure it is a valid iPhone/HEIC photo."
      );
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
            : "Select a .heic or .heif photo to convert to JPG"}
        </p>
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>Choose HEIC</span>
          <input
            type="file"
            accept=".heic,.heif,image/heic,image/heif"
            onChange={handleSelect}
            className="sr-only"
          />
        </label>
      </div>

      {file && (
        <div className="space-y-4">
          <div className="max-w-xs">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              JPG Quality ({Math.round(quality * 100)}%)
            </label>
            <input
              type="range"
              min={0.5}
              max={0.98}
              step={0.02}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent-primary)]"
            />
          </div>
          <Button type="button" onClick={handleConvert} loading={isProcessing}>
            {isProcessing ? "Decoding HEIC..." : "Convert to JPG"}
          </Button>
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}

      {result && (
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 flex flex-wrap items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={result.downloadUrl}
            alt="Converted JPG preview"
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
              Download JPG
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
