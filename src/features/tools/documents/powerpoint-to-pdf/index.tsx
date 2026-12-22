"use client";

import { useState } from "react";
import JSZip from "jszip";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { Download, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import { formatBytes, triggerBlobDownload } from "@/lib/utilities/file-helpers";

interface SlideData {
  slideNumber: number;
  paragraphs: string[];
}

function wrapText(line: string, maxChars: number): string[] {
  const words = line.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    if ((current + " " + w).trim().length > maxChars) {
      if (current) lines.push(current);
      current = w;
    } else {
      current = (current + " " + w).trim();
    }
  }
  if (current) lines.push(current);
  return lines;
}

export default function PowerPointToPdfModule() {
  const [file, setFile] = useState<File | null>(null);
  const [slides, setSlides] = useState<SlideData[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setError(null);
    setSuccess(null);
    setSlides([]);

    if (!f.name.toLowerCase().endsWith(".pptx")) {
      setError("Please select a .pptx PowerPoint presentation.");
      return;
    }

    setIsProcessing(true);
    try {
      const buf = await f.arrayBuffer();
      const zip = await JSZip.loadAsync(buf);

      const slideFiles = Object.keys(zip.files)
        .filter((name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
        .sort((a, b) => {
          const numA = Number(a.match(/slide(\d+)\.xml/i)?.[1] ?? 0);
          const numB = Number(b.match(/slide(\d+)\.xml/i)?.[1] ?? 0);
          return numA - numB;
        });

      if (slideFiles.length === 0) {
        setError("No slides were found inside this .pptx file.");
        return;
      }

      const parser = new DOMParser();
      const parsedSlides: SlideData[] = [];

      for (let i = 0; i < slideFiles.length; i++) {
        const xmlText = await zip.files[slideFiles[i]].async("string");
        const doc = parser.parseFromString(xmlText, "application/xml");
        const pNodes = Array.from(doc.getElementsByTagName("a:p"));
        const paragraphs: string[] = [];

        for (const p of pNodes) {
          const tNodes = Array.from(p.getElementsByTagName("a:t"));
          const text = tNodes
            .map((t) => t.textContent ?? "")
            .join("")
            .trim();
          if (text) paragraphs.push(text);
        }

        parsedSlides.push({
          slideNumber: i + 1,
          paragraphs,
        });
      }

      setFile(f);
      setSlides(parsedSlides);
    } catch {
      setError("Could not read this .pptx file. Ensure it is a valid PowerPoint file.");
    } finally {
      setIsProcessing(false);
    }
  }

  async function handleConvert() {
    if (!file || slides.length === 0) return;
    setIsProcessing(true);
    setError(null);
    setSuccess(null);

    try {
      const pdfDoc = await PDFDocument.create();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

      // 16:9 widescreen slide proportions
      const slideWidth = 792;
      const slideHeight = 445.5;
      const margin = 44;

      for (const slide of slides) {
        const page = pdfDoc.addPage([slideWidth, slideHeight]);
        let y = slideHeight - margin;

        // Slide number badge
        page.drawText(`Slide ${slide.slideNumber}`, {
          x: slideWidth - margin - 46,
          y: margin / 2,
          size: 9,
          font,
          color: rgb(0.45, 0.47, 0.44),
        });

        slide.paragraphs.forEach((para, idx) => {
          const isTitle = idx === 0;
          const size = isTitle ? 18 : 12;
          const lineHeight = isTitle ? 24 : 18;
          const maxChars = isTitle ? 58 : 88;
          const wrapped = wrapText(para, maxChars);

          for (const line of wrapped) {
            if (y < margin + 12) break;
            const safeLine = line.replace(/[^\x20-\x7E\xA0-\xFF]/g, " ");
            page.drawText(safeLine, {
              x: margin,
              y,
              size,
              font: isTitle ? boldFont : font,
              color: rgb(0.14, 0.16, 0.14),
            });
            y -= lineHeight;
          }
          y -= isTitle ? 10 : 5;
        });
      }

      const outBytes = await pdfDoc.save();
      const blob = new Blob([new Uint8Array(outBytes)], {
        type: "application/pdf",
      });
      const outName = `${file.name.replace(/\.pptx$/i, "")}.pdf`;
      triggerBlobDownload(blob, outName);
      setSuccess(`Converted ${slides.length} slide(s) to PDF (${formatBytes(blob.size)}).`);
    } catch {
      setError("Failed to generate PDF from this presentation.");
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
            ? `${file.name} (${slides.length} slides)`
            : "Select a .pptx PowerPoint presentation"}
        </p>
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>Choose PPTX</span>
          <input
            type="file"
            accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation"
            onChange={handleSelect}
            className="sr-only"
          />
        </label>
      </div>

      {slides.length > 0 && (
        <div className="space-y-4">
          <div className="max-h-48 overflow-y-auto rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 text-xs space-y-2">
            {slides.slice(0, 5).map((s) => (
              <div key={s.slideNumber}>
                <p className="font-semibold text-[var(--text-primary)]">
                  Slide {s.slideNumber}: {s.paragraphs[0] || "(Untitled slide)"}
                </p>
              </div>
            ))}
            {slides.length > 5 && (
              <p className="text-[var(--text-muted)]">
                + {slides.length - 5} more slides
              </p>
            )}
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
