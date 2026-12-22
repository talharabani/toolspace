"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { ArrowDown, ArrowUp, Download, Trash2, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import { formatBytes, triggerBlobDownload } from "@/lib/utilities/file-helpers";

type PageSizeOption = "fit" | "a4" | "letter";

export default function JpgToPdfModule() {
  const [files, setFiles] = useState<File[]>([]);
  const [pageSize, setPageSize] = useState<PageSizeOption>("a4");
  const [margin, setMargin] = useState<number>(24);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneInfo, setDoneInfo] = useState<string | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    setDoneInfo(null);
    const selected = Array.from(e.target.files ?? []).filter((f) =>
      ["image/jpeg", "image/jpg", "image/png"].includes(f.type)
    );
    if (selected.length === 0) {
      setError("Please select JPG, JPEG, or PNG images.");
      return;
    }
    setFiles((prev) => [...prev, ...selected]);
    e.target.value = "";
  }

  function moveFile(index: number, delta: -1 | 1) {
    setFiles((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleConvert() {
    if (files.length === 0) {
      setError("Add at least one JPG or PNG image first.");
      return;
    }
    setIsProcessing(true);
    setError(null);
    setDoneInfo(null);

    try {
      const pdfDoc = await PDFDocument.create();

      for (const file of files) {
        const bytes = await file.arrayBuffer();
        const isPng = file.type === "image/png";
        const embedded = isPng
          ? await pdfDoc.embedPng(bytes)
          : await pdfDoc.embedJpg(bytes);

        const imgWidth = embedded.width;
        const imgHeight = embedded.height;

        let pageWidth = imgWidth + margin * 2;
        let pageHeight = imgHeight + margin * 2;

        if (pageSize === "a4") {
          pageWidth = 595.28;
          pageHeight = 841.89;
        } else if (pageSize === "letter") {
          pageWidth = 612;
          pageHeight = 792;
        }

        const page = pdfDoc.addPage([pageWidth, pageHeight]);
        const maxW = Math.max(10, pageWidth - margin * 2);
        const maxH = Math.max(10, pageHeight - margin * 2);
        const scale = Math.min(maxW / imgWidth, maxH / imgHeight, 1);
        const drawW = imgWidth * scale;
        const drawH = imgHeight * scale;

        page.drawImage(embedded, {
          x: (pageWidth - drawW) / 2,
          y: (pageHeight - drawH) / 2,
          width: drawW,
          height: drawH,
        });
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], {
        type: "application/pdf",
      });
      triggerBlobDownload(blob, "toolspace-images.pdf");
      setDoneInfo(
        `Created ${files.length}-page PDF (${formatBytes(blob.size)}).`
      );
    } catch {
      setError(
        "Failed to convert one of the images. Ensure all files are valid JPG or PNG images."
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
          Select JPG or PNG images to combine into a PDF
        </p>
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>Choose Images</span>
          <input
            type="file"
            accept="image/jpeg,image/jpg,image/png"
            multiple
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>
      </div>

      {files.length > 0 && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pdf-page-size"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Page Size
              </label>
              <select
                id="pdf-page-size"
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value as PageSizeOption)}
                className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
              >
                <option value="a4">A4 (595 &times; 842 pt)</option>
                <option value="letter">US Letter (612 &times; 792 pt)</option>
                <option value="fit">Fit to Image</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="pdf-margin"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Page Margin ({margin} pt)
              </label>
              <input
                id="pdf-margin"
                type="range"
                min={0}
                max={48}
                step={8}
                value={margin}
                onChange={(e) => setMargin(Number(e.target.value))}
                className="mt-3 w-full accent-[var(--accent-primary)]"
              />
            </div>
          </div>

          <ul className="divide-y divide-[var(--border-default)] rounded-lg border border-[var(--border-default)]">
            {files.map((file, idx) => (
              <li
                key={`${file.name}-${idx}`}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
              >
                <span className="min-w-0 flex-1 truncate text-[var(--text-primary)]">
                  {idx + 1}. {file.name}{" "}
                  <span className="text-xs text-[var(--text-muted)]">
                    ({formatBytes(file.size)})
                  </span>
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveFile(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move up"
                    className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveFile(idx, 1)}
                    disabled={idx === files.length - 1}
                    aria-label="Move down"
                    className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFile(idx)}
                    aria-label="Remove image"
                    className="rounded p-1 text-[var(--status-error)] hover:bg-[var(--status-error-bg)] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" onClick={handleConvert} loading={isProcessing}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Create &amp; Download PDF
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setFiles([]);
                setDoneInfo(null);
                setError(null);
              }}
            >
              Clear all
            </Button>
          </div>
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}
      {doneInfo && <Alert variant="success">{doneInfo}</Alert>}
    </div>
  );
}
