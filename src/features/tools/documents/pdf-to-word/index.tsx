"use client";

import { useState } from "react";
import { Document, Packer, PageBreak, Paragraph, TextRun } from "docx";
import { Download, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import {
  formatBytes,
  loadPdfJs,
  triggerBlobDownload,
} from "@/lib/utilities/file-helpers";

export default function PdfToWordModule() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setFile(f);
    setError(null);
    setSuccess(null);
  }

  async function handleConvert() {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    setSuccess(null);

    try {
      const pdfjs = await loadPdfJs();
      const buffer = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: buffer }).promise;

      const children: Paragraph[] = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const items = content.items as { str?: string; hasEOL?: boolean }[];

        let currentLine = "";
        for (const item of items) {
          const text = item.str ?? "";
          currentLine += (currentLine && text ? " " : "") + text;
          if (item.hasEOL) {
            if (currentLine.trim()) {
              children.push(
                new Paragraph({
                  children: [new TextRun({ text: currentLine.trim(), size: 22 })],
                })
              );
            }
            currentLine = "";
          }
        }
        if (currentLine.trim()) {
          children.push(
            new Paragraph({
              children: [new TextRun({ text: currentLine.trim(), size: 22 })],
            })
          );
        }

        if (i < pdf.numPages) {
          children.push(new Paragraph({ children: [new PageBreak()] }));
        }
      }

      if (children.length === 0) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: "No selectable text layer was found in this PDF.",
                size: 22,
              }),
            ],
          })
        );
      }

      const doc = new Document({
        sections: [{ children }],
      });

      const blob = await Packer.toBlob(doc);
      const outName = file.name.replace(/\.pdf$/i, "") + ".docx";
      triggerBlobDownload(blob, outName);
      setSuccess(
        `Converted ${pdf.numPages} page(s) to Word (.docx, ${formatBytes(blob.size)}).`
      );
    } catch {
      setError("Could not extract text from this PDF. Ensure it is not password-protected.");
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
            : "Select a text-based PDF to convert to Word (.docx)"}
        </p>
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>Choose PDF</span>
          <input
            type="file"
            accept="application/pdf"
            onChange={handleSelect}
            className="sr-only"
          />
        </label>
      </div>

      {file && (
        <Button type="button" onClick={handleConvert} loading={isProcessing}>
          <Download className="h-4 w-4" aria-hidden="true" />
          Convert &amp; Download DOCX
        </Button>
      )}

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
    </div>
  );
}
