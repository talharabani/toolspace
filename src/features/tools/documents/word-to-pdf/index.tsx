"use client";

import { useState } from "react";
import mammoth from "mammoth";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { Download, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import { formatBytes, triggerBlobDownload } from "@/lib/utilities/file-helpers";

function wrapLine(line: string, maxChars: number): string[] {
  if (!line.trim()) return [""];
  const words = line.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length > maxChars) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = (current + " " + word).trim();
    }
  }
  if (current) lines.push(current);
  return lines;
}

export default function WordToPdfModule() {
  const [file, setFile] = useState<File | null>(null);
  const [previewText, setPreviewText] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setError(null);
    setSuccess(null);

    if (!f.name.toLowerCase().endsWith(".docx")) {
      setError("Please select a .docx Word document.");
      return;
    }

    setIsProcessing(true);
    try {
      const arrayBuffer = await f.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      setFile(f);
      setPreviewText(result.value || "");
    } catch {
      setError("Could not read this .docx file. Ensure it is a valid Word document.");
    } finally {
      setIsProcessing(false);
    }
  }

  async function handleConvert() {
    if (!file || !previewText.trim()) {
      setError("No readable text found in this document.");
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const pdfDoc = await PDFDocument.create();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

      const pageWidth = 612;
      const pageHeight = 792;
      const margin = 54;
      const fontSize = 11;
      const lineHeight = 16;
      const maxCharsPerLine = 82;

      const rawParagraphs = previewText.split(/\r?\n/);
      const allLines: string[] = [];
      for (const p of rawParagraphs) {
        allLines.push(...wrapLine(p, maxCharsPerLine));
      }

      let page = pdfDoc.addPage([pageWidth, pageHeight]);
      let y = pageHeight - margin;

      for (const line of allLines) {
        if (y < margin + lineHeight) {
          page = pdfDoc.addPage([pageWidth, pageHeight]);
          y = pageHeight - margin;
        }
        // Sanitize non-WinAnsi characters safely
        const safeLine = line.replace(/[^\x20-\x7E\xA0-\xFF]/g, " ");
        if (safeLine) {
          page.drawText(safeLine, {
            x: margin,
            y,
            size: fontSize,
            font,
            color: rgb(0.14, 0.16, 0.14),
          });
        }
        y -= lineHeight;
      }

      const bytes = await pdfDoc.save();
      const blob = new Blob([new Uint8Array(bytes)], {
        type: "application/pdf",
      });
      const outName = file.name.replace(/\.docx$/i, "") + ".pdf";
      triggerBlobDownload(blob, outName);
      setSuccess(
        `Converted to ${pdfDoc.getPageCount()}-page PDF (${formatBytes(blob.size)}).`
      );
    } catch {
      setError("Failed to generate PDF from this document.");
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {file ? `${file.name} (${formatBytes(file.size)})` : "Select a .docx Word document"}
        </p>
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>Choose DOCX</span>
          <input
            type="file"
            accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={handleFileSelect}
            className="sr-only"
          />
        </label>
      </div>

      {previewText && (
        <div className="space-y-4">
          <div>
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              Extracted Text Preview
            </p>
            <pre className="mt-1.5 max-h-48 overflow-y-auto whitespace-pre-wrap rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 text-xs text-[var(--text-secondary)] font-sans">
              {previewText.slice(0, 2000)}
              {previewText.length > 2000 ? "\n..." : ""}
            </pre>
          </div>
          <Button type="button" onClick={handleConvert} loading={isProcessing}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Convert &amp; Download PDF
          </Button>
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
    </div>
  );
}
