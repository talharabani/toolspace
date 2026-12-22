"use client";

import { useState } from "react";
import { Check, Copy, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import { formatBytes, readFileAsDataUrl } from "@/lib/utilities/file-helpers";

export default function ImageToBase64Module() {
  const [file, setFile] = useState<File | null>(null);
  const [dataUri, setDataUri] = useState<string>("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setError(null);

    try {
      const url = await readFileAsDataUrl(f);
      setFile(f);
      setDataUri(url);
    } catch {
      setError("Could not read this image.");
    }
  }

  const rawBase64 = dataUri.includes(",") ? dataUri.split(",")[1] : dataUri;
  const htmlTag = dataUri ? `<img src="${dataUri}" alt="${file?.name || "image"}" />` : "";
  const cssSnippet = dataUri ? `background-image: url("${dataUri}");` : "";

  async function copyValue(key: string, value: string) {
    if (!value) return;
    await navigator.clipboard?.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {file
            ? `${file.name} (${formatBytes(file.size)})`
            : "Select any image (PNG, JPG, WebP, SVG, GIF) to encode as Base64"}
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

      {dataUri && (
        <div className="space-y-4">
          <div className="flex items-center gap-4 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={dataUri}
              alt="Encoded preview"
              className="h-16 w-16 rounded border border-[var(--border-default)] object-contain bg-white"
            />
            <div className="text-xs text-[var(--text-secondary)] space-y-1">
              <p>
                Data URI length:{" "}
                <strong className="text-[var(--text-primary)]">
                  {dataUri.length.toLocaleString()} chars
                </strong>
              </p>
              <p>
                MIME Type:{" "}
                <strong className="text-[var(--text-primary)]">
                  {file?.type || "image"}
                </strong>
              </p>
            </div>
          </div>

          {[
            { key: "uri", label: "Data URI (src / CSS)", value: dataUri },
            { key: "raw", label: "Raw Base64 String", value: rawBase64 },
            { key: "html", label: "HTML <img> Tag", value: htmlTag },
            { key: "css", label: "CSS background-image", value: cssSnippet },
          ].map((item) => (
            <div key={item.key} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  {item.label}
                </label>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => copyValue(item.key, item.value)}
                >
                  {copiedKey === item.key ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedKey === item.key ? "Copied" : "Copy"}
                </Button>
              </div>
              <textarea
                readOnly
                rows={2}
                value={item.value}
                className="w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] p-2.5 font-mono text-xs text-[var(--text-primary)]"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
