"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import { triggerBlobDownload } from "@/lib/utilities/file-helpers";

function parseCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current);
  return cells;
}

export default function CsvFormatterValidatorModule() {
  const [input, setInput] = useState("name, age , city\nAli,28,Lahore\n\"Sara, Khan\",25,Islamabad");
  const [inDelim, setInDelim] = useState(",");
  const [outDelim, setOutDelim] = useState(",");
  const [trimCells, setTrimCells] = useState(true);
  const [copied, setCopied] = useState(false);

  const analysis = useMemo(() => {
    const rawLines = input.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (rawLines.length === 0) {
      return { valid: true, expectedCols: 0, errors: [] as string[], formatted: "" };
    }

    const parsedRows = rawLines.map((l) => parseCsvLine(l, inDelim));
    const expectedCols = parsedRows[0].length;
    const errors: string[] = [];

    parsedRows.forEach((row, idx) => {
      if (row.length !== expectedCols) {
        errors.push(`Row ${idx + 1}: expected ${expectedCols} columns, found ${row.length}.`);
      }
    });

    const formatted = parsedRows
      .map((row) =>
        row
          .map((cell) => {
            const val = trimCells ? cell.trim() : cell;
            return val.includes(outDelim) || val.includes('"')
              ? `"${val.replace(/"/g, '""')}"`
              : val;
          })
          .join(outDelim)
      )
      .join("\n");

    return {
      valid: errors.length === 0,
      expectedCols,
      rowCount: parsedRows.length,
      errors,
      formatted,
    };
  }, [input, inDelim, outDelim, trimCells]);

  async function handleCopy() {
    if (!analysis.formatted) return;
    await navigator.clipboard?.writeText(analysis.formatted);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
        <div className="flex items-center gap-2">
          <span>Input delimiter:</span>
          <select
            value={inDelim}
            onChange={(e) => setInDelim(e.target.value)}
            className="h-8 rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2 text-xs"
          >
            <option value=",">Comma (,)</option>
            <option value=";">Semicolon (;)</option>
            <option value={"\t"}>Tab</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <span>Output delimiter:</span>
          <select
            value={outDelim}
            onChange={(e) => setOutDelim(e.target.value)}
            className="h-8 rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2 text-xs"
          >
            <option value=",">Comma (,)</option>
            <option value=";">Semicolon (;)</option>
            <option value={"\t"}>Tab</option>
          </select>
        </div>
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={trimCells}
            onChange={(e) => setTrimCells(e.target.checked)}
          />
          <span>Trim cell spaces</span>
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <textarea
          rows={9}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          spellCheck={false}
          aria-label="Raw CSV input"
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
        />
        <textarea
          rows={9}
          readOnly
          value={analysis.formatted}
          aria-label="Formatted CSV output"
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
        />
      </div>

      {analysis.expectedCols > 0 &&
        (analysis.valid ? (
          <Alert variant="success">
            Valid CSV: {analysis.rowCount} rows &times; {analysis.expectedCols} columns.
          </Alert>
        ) : (
          <Alert variant="error" title="Column mismatch detected">
            <ul className="list-disc pl-4">
              {analysis.errors.slice(0, 5).map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          </Alert>
        ))}

      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" size="sm" variant="secondary" onClick={handleCopy} disabled={!analysis.formatted}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy Formatted"}
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={() =>
            triggerBlobDownload(
              new Blob([analysis.formatted], { type: "text/csv;charset=utf-8" }),
              "formatted.csv"
            )
          }
          disabled={!analysis.formatted}
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Download CSV
        </Button>
      </div>
    </div>
  );
}
