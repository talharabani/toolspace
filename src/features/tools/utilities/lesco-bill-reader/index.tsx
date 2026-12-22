"use client";

import { useState } from "react";
import { Check, Copy, Download, FileText, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import {
  loadPdfJs,
  readFileAsDataUrl,
  triggerBlobDownload,
} from "@/lib/utilities/file-helpers";
import type { LescoAnalysisReport } from "@/app/api/tools/lesco-bill-analyze/route";

export default function LescoBillReaderModule() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>("");
  const [ocrStatus, setOcrStatus] = useState<string | null>(null);
  const [units, setUnits] = useState("");
  const [previousUnits, setPreviousUnits] = useState("");
  const [peakUnits, setPeakUnits] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [tariff, setTariff] = useState("A-1 (Domestic)");
  const [language, setLanguage] = useState<"en" | "ur">("ur");

  const [isReadingFile, setIsReadingFile] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<LescoAnalysisReport | null>(null);
  const [copied, setCopied] = useState(false);

  async function runOcrOnImageSource(src: string): Promise<string> {
    const { createWorker } = await import("tesseract.js");
    const worker = await createWorker("eng", 1, {
      logger: (m: { status?: string; progress?: number }) => {
        if (m.status === "recognizing text" && typeof m.progress === "number") {
          setOcrStatus(`Reading bill text... ${Math.round(m.progress * 100)}%`);
        }
      },
    });
    try {
      const {
        data: { text },
      } = await worker.recognize(src);
      return text.trim();
    } finally {
      await worker.terminate();
    }
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setError(null);
    setReport(null);
    setExtractedText("");
    setFileName(f.name);
    setIsReadingFile(true);
    setOcrStatus("Preparing bill file...");

    try {
      if (f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")) {
        const pdfjs = await loadPdfJs();
        const buf = await f.arrayBuffer();
        const pdf = await pdfjs.getDocument({ data: buf }).promise;
        let pdfText = "";
        for (let i = 1; i <= Math.min(2, pdf.numPages); i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          const items = content.items as { str?: string }[];
          pdfText += items.map((it) => it.str ?? "").join(" ") + "\n";
        }

        if (pdfText.trim().length >= 40) {
          setExtractedText(pdfText.trim());
          setOcrStatus(`Extracted ${pdfText.trim().length} characters from PDF.`);
        } else {
          // Scanned PDF: render page 1 and run OCR
          setOcrStatus("Scanned PDF detected — running OCR...");
          const page = await pdf.getPage(1);
          const viewport = page.getViewport({ scale: 1.8 });
          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Canvas unavailable");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport, canvas }).promise;
          const ocrText = await runOcrOnImageSource(canvas.toDataURL("image/jpeg", 0.9));
          setExtractedText(ocrText);
          setOcrStatus(`OCR complete (${ocrText.length} characters extracted).`);
        }
      } else {
        setOcrStatus("Loading OCR engine...");
        const url = await readFileAsDataUrl(f);
        const ocrText = await runOcrOnImageSource(url);
        setExtractedText(ocrText);
        setOcrStatus(`OCR complete (${ocrText.length} characters extracted).`);
      }
    } catch {
      setError("Could not read this bill file. Try a clearer JPG/PNG/PDF or enter units manually.");
      setOcrStatus(null);
    } finally {
      setIsReadingFile(false);
    }
  }

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setReport(null);

    if (!extractedText.trim() && !units.trim()) {
      setError("Upload your LESCO bill image/PDF or enter Consumed Units.");
      return;
    }

    setIsProcessing(true);
    try {
      const res = await fetch("/api/tools/lesco-bill-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          extractedText: extractedText.trim() || undefined,
          units: units.trim() ? Number(units) : undefined,
          previousUnits: previousUnits.trim() ? Number(previousUnits) : undefined,
          peakUnits: peakUnits.trim() ? Number(peakUnits) : undefined,
          totalAmount: totalAmount.trim() ? Number(totalAmount) : undefined,
          tariff,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Could not analyze bill.");
        return;
      }
      setReport(data as LescoAnalysisReport);
    } catch {
      setError("Network error while analyzing the bill.");
    } finally {
      setIsProcessing(false);
    }
  }

  function formatReportText(r: LescoAnalysisReport): string {
    const lines = [
      "LESCO BILL ANALYSIS REPORT (Toolspace)",
      "======================================",
      `Units Consumed: ${r.summary.unitsConsumed ?? "N/A"}`,
      `Slab Status: ${r.summary.slabStatus}`,
      `Tariff: ${r.summary.tariffCategory}`,
      `Total Payable (PKR): ${r.summary.totalPayablePkr ?? "N/A"}`,
      "",
      "Why the Bill Increased / Key Drivers:",
      ...r.whyBillIncreased.map((item) => `- ${item}`),
      "",
      "Taxes & Surcharges:",
      ...r.surchargeBreakdown.map((item) => `- ${item}`),
      "",
      "How to Reduce Next Month's Bill:",
      ...r.reductionTips.map((item) => `- ${item}`),
    ];
    return lines.join("\n");
  }

  async function handleCopyReport() {
    if (!report) return;
    await navigator.clipboard?.writeText(formatReportText(report));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-6">
      <form onSubmit={handleAnalyze} className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-medium text-[var(--text-secondary)]">
            Report Language:
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setLanguage("ur")}
              className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                language === "ur"
                  ? "bg-[var(--accent-primary)] text-white"
                  : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
              }`}
            >
              Urdu (اردو)
            </button>
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                language === "en"
                  ? "bg-[var(--accent-primary)] text-white"
                  : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
              }`}
            >
              English
            </button>
          </div>
        </div>

        <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
          <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
            {fileName
              ? `Loaded: ${fileName}`
              : "Upload your LESCO / WAPDA Bill (JPG, PNG, or PDF)"}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {ocrStatus || "Reads bill text locally via OCR, then analyzes with Groq AI"}
          </p>
          <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
            <span>{isReadingFile ? "Reading Bill..." : "Choose Bill File"}</span>
            <input
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp,application/pdf"
              onChange={handleFileSelect}
              disabled={isReadingFile}
              className="sr-only"
            />
          </label>
        </div>

        {extractedText && (
          <details className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 text-xs">
            <summary className="cursor-pointer font-medium text-[var(--text-secondary)]">
              View extracted bill text ({extractedText.length} chars)
            </summary>
            <pre className="mt-2 max-h-40 overflow-y-auto whitespace-pre-wrap font-mono text-[11px] text-[var(--text-muted)]">
              {extractedText}
            </pre>
          </details>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Units Consumed
            </label>
            <input
              type="number"
              min={0}
              value={units}
              onChange={(e) => setUnits(e.target.value)}
              placeholder="e.g. 245"
              className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Prev Month Units
            </label>
            <input
              type="number"
              min={0}
              value={previousUnits}
              onChange={(e) => setPreviousUnits(e.target.value)}
              placeholder="e.g. 185"
              className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Peak Units (ToU)
            </label>
            <input
              type="number"
              min={0}
              value={peakUnits}
              onChange={(e) => setPeakUnits(e.target.value)}
              placeholder="Optional"
              className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Total Bill (PKR)
            </label>
            <input
              type="number"
              min={0}
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
              placeholder="e.g. 12500"
              className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Tariff
            </label>
            <select
              value={tariff}
              onChange={(e) => setTariff(e.target.value)}
              className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            >
              <option value="A-1 (Domestic)">A-1 (Domestic)</option>
              <option value="A-2 (Commercial)">A-2 (Commercial)</option>
              <option value="ToU (Time of Use)">ToU (Peak/Off-Peak)</option>
            </select>
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          loading={isProcessing}
          disabled={isReadingFile}
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          {isProcessing ? "Analyzing with Groq AI..." : "Analyze Bill & Generate Report"}
        </Button>
      </form>

      {error && <Alert variant="error">{error}</Alert>}

      {report && (
        <div className="space-y-5 border-t border-[var(--border-default)] pt-6">
          {report.notice && (
            <Alert variant={report.mode === "needs-api-key" ? "warning" : "info"}>
              {report.notice}
            </Alert>
          )}

          {report.mode !== "needs-api-key" && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] p-3.5">
                  <p className="text-xs text-[var(--accent-primary)] font-medium">
                    Units Consumed
                  </p>
                  <p className="mt-1 text-xl font-bold text-[var(--text-primary)]">
                    {report.summary.unitsConsumed ?? "—"}
                  </p>
                </div>
                <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5">
                  <p className="text-xs text-[var(--text-muted)]">Slab Status</p>
                  <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                    {report.summary.slabStatus}
                  </p>
                </div>
                <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5">
                  <p className="text-xs text-[var(--text-muted)]">Tariff</p>
                  <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                    {report.summary.tariffCategory}
                  </p>
                </div>
                <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5">
                  <p className="text-xs text-[var(--text-muted)]">Total Payable</p>
                  <p className="mt-1 text-xl font-bold text-[var(--text-primary)]">
                    {report.summary.totalPayablePkr
                      ? `Rs. ${report.summary.totalPayablePkr.toLocaleString()}`
                      : "—"}
                  </p>
                </div>
              </div>

              <div
                dir={language === "ur" ? "rtl" : "ltr"}
                className="space-y-4 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-5"
              >
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {language === "ur"
                      ? "بل زیادہ آنے کی وجوہات"
                      : "Why Your Bill Increased"}
                  </h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 pr-5 text-sm text-[var(--text-secondary)]">
                    {report.whyBillIncreased.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {language === "ur"
                      ? "ٹیکسز اور سرچارجز کی تفصیل"
                      : "Surcharges & Taxes Breakdown"}
                  </h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 pr-5 text-sm text-[var(--text-secondary)]">
                    {report.surchargeBreakdown.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {language === "ur"
                      ? "اگلے ماہ بل کم کرنے کے طریقے"
                      : "How to Reduce Your Next Bill"}
                  </h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5 pr-5 text-sm text-[var(--text-secondary)]">
                    {report.reductionTips.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap gap-2.5">
                  <Button type="button" variant="secondary" size="sm" onClick={handleCopyReport}>
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copied ? "Copied Report" : "Copy Report"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() =>
                      triggerBlobDownload(
                        new Blob([formatReportText(report)], {
                          type: "text/plain;charset=utf-8",
                        }),
                        "lesco-bill-report.txt"
                      )
                    }
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download Report (.txt)
                  </Button>
                </div>
                {report.modelUsed && (
                  <span className="text-xs text-[var(--text-muted)]">
                    Analyzed via Groq ({report.modelUsed})
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
