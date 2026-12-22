"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { ArrowLeft, ArrowRight, Copy, Download, Trash2, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import { loadPdfJs, triggerBlobDownload } from "@/lib/utilities/file-helpers";

interface OrganizedPage {
  uid: string;
  sourceIndex: number;
  dataUrl: string;
}

export default function OrganizePdfModule() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<OrganizedPage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setError(null);
    setSuccess(null);
    setPages([]);
    setIsProcessing(true);

    try {
      const pdfjs = await loadPdfJs();
      const buffer = await f.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: buffer }).promise;
      const items: OrganizedPage[] = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 0.45 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        const ctx = canvas.getContext("2d");
        if (!ctx) continue;

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport, canvas }).promise;

        items.push({
          uid: `orig-${i}-${Date.now()}`,
          sourceIndex: i - 1,
          dataUrl: canvas.toDataURL("image/jpeg", 0.75),
        });
      }

      setFile(f);
      setPages(items);
    } catch {
      setError("Could not read this PDF. Ensure it is not password-protected.");
    } finally {
      setIsProcessing(false);
    }
  }

  function movePage(idx: number, delta: -1 | 1) {
    setPages((prev) => {
      const next = idx + delta;
      if (next < 0 || next >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(next, 0, item);
      return copy;
    });
  }

  function duplicatePage(idx: number) {
    setPages((prev) => {
      const target = prev[idx];
      if (!target) return prev;
      const copy = [...prev];
      copy.splice(idx + 1, 0, {
        ...target,
        uid: `dup-${target.sourceIndex}-${Date.now()}-${Math.random()}`,
      });
      return copy;
    });
  }

  function removePage(idx: number) {
    setPages((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSave() {
    if (!file || pages.length === 0) {
      setError("Keep at least one page before saving.");
      return;
    }

    setIsProcessing(true);
    setError(null);
    setSuccess(null);

    try {
      const buf = await file.arrayBuffer();
      const srcDoc = await PDFDocument.load(buf);
      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(
        srcDoc,
        pages.map((p) => p.sourceIndex)
      );
      copied.forEach((p) => outDoc.addPage(p));

      const outBytes = await outDoc.save();
      const blob = new Blob([new Uint8Array(outBytes)], {
        type: "application/pdf",
      });
      triggerBlobDownload(blob, `organized-${file.name}`);
      setSuccess(`Saved ${pages.length}-page organized PDF.`);
    } catch {
      setError("Failed to save organized PDF.");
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
            ? `${file.name} (${pages.length} pages in current order)`
            : "Select a PDF file to reorder, duplicate, or delete pages"}
        </p>
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>{isProcessing ? "Loading..." : "Choose PDF"}</span>
          <input
            type="file"
            accept="application/pdf"
            onChange={handleSelect}
            disabled={isProcessing}
            className="sr-only"
          />
        </label>
      </div>

      {pages.length > 0 && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button type="button" onClick={handleSave} loading={isProcessing}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Save Organized PDF
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {pages.map((page, idx) => (
              <div
                key={page.uid}
                className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 space-y-2"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={page.dataUrl}
                  alt={`Page ${idx + 1}`}
                  className="mx-auto h-36 w-auto rounded border border-[var(--border-default)] bg-white"
                />
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--text-secondary)]">
                    #{idx + 1} (orig {page.sourceIndex + 1})
                  </span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => movePage(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move left"
                      className="rounded border border-[var(--border-default)] bg-[var(--bg-surface)] p-1 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => movePage(idx, 1)}
                      disabled={idx === pages.length - 1}
                      aria-label="Move right"
                      className="rounded border border-[var(--border-default)] bg-[var(--bg-surface)] p-1 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicatePage(idx)}
                      aria-label="Duplicate page"
                      className="rounded border border-[var(--border-default)] bg-[var(--bg-surface)] p-1 cursor-pointer"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removePage(idx)}
                      aria-label="Delete page"
                      className="rounded border border-[var(--border-default)] bg-[var(--bg-surface)] p-1 text-[var(--status-error)] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
    </div>
  );
}
