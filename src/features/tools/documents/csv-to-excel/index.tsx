"use client";

import { useState } from "react";
import * as XLSX from "xlsx";
import { Download } from "lucide-react";
import { FileDropzone } from "@/components/ui/FileDropzone";
import { Alert, Button } from "@/components/ui/Primitives";
import { triggerBlobDownload } from "@/lib/utilities/file-helpers";

export default function CsvToExcelModule() {
  const [fileName, setFileName] = useState("data.csv");
  const [csvText, setCsvText] = useState("Name,Role,City\nAli,Engineer,Lahore\nSara,Designer,Karachi");
  const [error, setError] = useState<string | null>(null);

  async function processFile(f: File) {
    setFileName(f.name);
    setCsvText(await f.text());
    setError(null);
  }

  function handleExportXlsx() {
    setError(null);
    try {
      const wb = XLSX.read(csvText, { type: "string" });
      const out = XLSX.write(wb, { bookType: "xlsx", type: "array" });
      const blob = new Blob([out], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      triggerBlobDownload(blob, `${fileName.replace(/\.csv$/i, "")}.xlsx`);
    } catch {
      setError("Could not parse CSV data into an Excel workbook.");
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <FileDropzone
        accept=".csv,text/csv"
        title="Upload a .csv file or paste CSV data below"
        buttonLabel="Choose CSV"
        onFiles={(files) => {
          if (files[0]) void processFile(files[0]);
        }}
      />

      <textarea
        rows={8}
        value={csvText}
        onChange={(e) => setCsvText(e.target.value)}
        aria-label="CSV input"
        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
      />

      {error && <Alert variant="error">{error}</Alert>}

      <Button type="button" onClick={handleExportXlsx} disabled={!csvText.trim()}>
        <Download className="h-4 w-4" aria-hidden="true" />
        Convert &amp; Download Excel (.xlsx)
      </Button>
    </div>
  );
}
