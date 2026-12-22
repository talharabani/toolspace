"use client";

import { useState } from "react";
import * as XLSX from "xlsx";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { Download, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import { formatBytes, triggerBlobDownload } from "@/lib/utilities/file-helpers";

export default function ExcelToPdfModule() {
  const [file, setFile] = useState<File | null>(null);
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<string>("");
  const [rows, setRows] = useState<string[][]>([]);
  const [workbook, setWorkbook] = useState<XLSX.WorkBook | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function loadSheetRows(wb: XLSX.WorkBook, name: string) {
    const sheet = wb.Sheets[name];
    if (!sheet) return;
    const raw = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      defval: "",
    });
    const normalized = raw.map((r) =>
      Array.isArray(r) ? r.map((cell) => String(cell ?? "")) : []
    );
    setRows(normalized);
  }

  async function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setError(null);
    setSuccess(null);

    try {
      const buf = await f.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      if (wb.SheetNames.length === 0) {
        setError("No sheets found in this spreadsheet.");
        return;
      }
      setFile(f);
      setWorkbook(wb);
      setSheetNames(wb.SheetNames);
      const first = wb.SheetNames[0];
      setSelectedSheet(first);
      loadSheetRows(wb, first);
    } catch {
      setError("Could not parse this spreadsheet. Supported formats: .xlsx, .xls, .csv.");
    }
  }

  async function handleConvert() {
    if (!file || rows.length === 0) {
      setError("No rows found in the selected sheet.");
      return;
    }

    setIsProcessing(true);
    setError(null);
    setSuccess(null);

    try {
      const pdfDoc = await PDFDocument.create();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

      // Landscape US Letter
      const pageWidth = 792;
      const pageHeight = 612;
      const margin = 36;
      const rowHeight = 18;
      const fontSize = 9;

      const maxCols = Math.max(
        1,
        Math.min(10, ...rows.map((r) => r.length))
      );
      const usableWidth = pageWidth - margin * 2;
      const colWidth = usableWidth / maxCols;

      let page = pdfDoc.addPage([pageWidth, pageHeight]);
      let y = pageHeight - margin;

      // Sheet title
      page.drawText(
        `${selectedSheet || "Sheet"}`.replace(/[^\x20-\x7E\xA0-\xFF]/g, " "),
        {
          x: margin,
          y,
          size: 12,
          font: boldFont,
          color: rgb(0.14, 0.16, 0.14),
        }
      );
      y -= 24;

      rows.forEach((row, rIdx) => {
        if (y < margin + rowHeight) {
          page = pdfDoc.addPage([pageWidth, pageHeight]);
          y = pageHeight - margin;
        }

        const isHeader = rIdx === 0;
        if (isHeader) {
          page.drawRectangle({
            x: margin,
            y: y - 4,
            width: usableWidth,
            height: rowHeight,
            color: rgb(0.93, 0.95, 0.92),
          });
        }

        for (let c = 0; c < maxCols; c++) {
          const rawCell = (row[c] ?? "").replace(/[^\x20-\x7E\xA0-\xFF]/g, " ");
          const maxChars = Math.max(4, Math.floor(colWidth / 5.2));
          const cellText =
            rawCell.length > maxChars
              ? rawCell.slice(0, maxChars - 1) + "…"
              : rawCell;

          page.drawText(cellText, {
            x: margin + c * colWidth + 4,
            y: y + 1,
            size: fontSize,
            font: isHeader ? boldFont : font,
            color: rgb(0.15, 0.17, 0.15),
          });
        }

        page.drawLine({
          start: { x: margin, y: y - 4 },
          end: { x: pageWidth - margin, y: y - 4 },
          thickness: 0.4,
          color: rgb(0.85, 0.87, 0.84),
        });

        y -= rowHeight;
      });

      const outBytes = await pdfDoc.save();
      const blob = new Blob([new Uint8Array(outBytes)], {
        type: "application/pdf",
      });
      const outName = `${file.name.replace(/\.[^.]+$/, "")}.pdf`;
      triggerBlobDownload(blob, outName);
      setSuccess(
        `Converted "${selectedSheet}" (${rows.length} rows) to ${pdfDoc.getPageCount()}-page PDF.`
      );
    } catch {
      setError("Failed to generate PDF from this spreadsheet.");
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
            : "Select an Excel (.xlsx, .xls) or CSV file"}
        </p>
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>Choose Spreadsheet</span>
          <input
            type="file"
            accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
            onChange={handleSelect}
            className="sr-only"
          />
        </label>
      </div>

      {sheetNames.length > 0 && (
        <div className="space-y-4">
          {sheetNames.length > 1 && (
            <div className="max-w-xs">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Select Sheet
              </label>
              <select
                value={selectedSheet}
                onChange={(e) => {
                  setSelectedSheet(e.target.value);
                  if (workbook) loadSheetRows(workbook, e.target.value);
                }}
                className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
              >
                {sheetNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {rows.length > 0 && (
            <div className="overflow-x-auto rounded-lg border border-[var(--border-default)]">
              <table className="min-w-full divide-y divide-[var(--border-default)] text-xs">
                <tbody className="divide-y divide-[var(--border-default)] bg-[var(--bg-canvas)]">
                  {rows.slice(0, 6).map((row, rIdx) => (
                    <tr key={rIdx} className={rIdx === 0 ? "bg-[var(--bg-subtle)] font-semibold" : ""}>
                      {row.slice(0, 8).map((cell, cIdx) => (
                        <td key={cIdx} className="px-3 py-2 text-[var(--text-primary)] whitespace-nowrap">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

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
