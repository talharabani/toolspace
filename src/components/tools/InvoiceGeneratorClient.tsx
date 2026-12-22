"use client";

import { useState } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { Download, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Primitives";
import { triggerBlobDownload } from "@/lib/utilities/file-helpers";

export interface InvoiceLineItem {
  description: string;
  qty: number;
  rate: number;
}

interface InvoiceGeneratorClientProps {
  titleLabel: string;
  defaultBusinessName: string;
  defaultNotes: string;
  defaultItems: InvoiceLineItem[];
  filePrefix: string;
}

export function InvoiceGeneratorClient({
  titleLabel,
  defaultBusinessName,
  defaultNotes,
  defaultItems,
  filePrefix,
}: InvoiceGeneratorClientProps) {
  const [businessName, setBusinessName] = useState(defaultBusinessName);
  const [businessContact, setBusinessContact] = useState("billing@example.com | (555) 123-4567");
  const [clientName, setClientName] = useState("Alex Morgan");
  const [clientAddress, setClientAddress] = useState("420 Oak Avenue, Suite 3");
  const [invoiceNo, setInvoiceNo] = useState("INV-2026-001");
  const [issueDate, setIssueDate] = useState("2026-12-22");
  const [dueDate, setDueDate] = useState("2027-01-05");
  const [currency, setCurrency] = useState("USD $");
  const [taxPct, setTaxPct] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState(defaultNotes);
  const [items, setItems] = useState<InvoiceLineItem[]>(defaultItems);
  const [isGenerating, setIsGenerating] = useState(false);

  const subtotal = items.reduce((sum, it) => sum + it.qty * it.rate, 0);
  const taxAmount = (Math.max(0, subtotal - discount) * taxPct) / 100;
  const total = Math.max(0, subtotal - discount) + taxAmount;
  const sym = currency.split(" ")[1] || "$";

  async function handleDownloadPdf() {
    setIsGenerating(true);
    try {
      const pdfDoc = await PDFDocument.create();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const page = pdfDoc.addPage([612, 792]);
      const margin = 48;
      let y = 744;

      const safe = (s: string) => s.replace(/[^\x20-\x7E\xA0-\xFF]/g, " ");

      page.drawText(safe(titleLabel.toUpperCase()), {
        x: margin,
        y,
        size: 20,
        font: bold,
        color: rgb(0.32, 0.4, 0.3),
      });
      page.drawText(safe(`# ${invoiceNo}`), {
        x: 430,
        y,
        size: 12,
        font: bold,
        color: rgb(0.14, 0.16, 0.14),
      });
      y -= 24;

      page.drawText(safe(businessName), { x: margin, y, size: 12, font: bold });
      page.drawText(safe(`Issued: ${issueDate}`), { x: 430, y, size: 10, font });
      y -= 15;
      page.drawText(safe(businessContact), {
        x: margin,
        y,
        size: 9,
        font,
        color: rgb(0.4, 0.42, 0.38),
      });
      page.drawText(safe(`Due: ${dueDate}`), { x: 430, y, size: 10, font });
      y -= 30;

      page.drawText("BILL TO:", {
        x: margin,
        y,
        size: 9,
        font: bold,
        color: rgb(0.4, 0.42, 0.38),
      });
      y -= 14;
      page.drawText(safe(clientName), { x: margin, y, size: 11, font: bold });
      y -= 14;
      page.drawText(safe(clientAddress), { x: margin, y, size: 10, font });
      y -= 28;

      // Table Header
      page.drawRectangle({
        x: margin,
        y: y - 5,
        width: 516,
        height: 22,
        color: rgb(0.93, 0.95, 0.92),
      });
      page.drawText("Description", { x: margin + 8, y, size: 10, font: bold });
      page.drawText("Qty", { x: 350, y, size: 10, font: bold });
      page.drawText("Rate", { x: 410, y, size: 10, font: bold });
      page.drawText("Amount", { x: 485, y, size: 10, font: bold });
      y -= 24;

      for (const item of items) {
        if (y < 120) break;
        const lineTotal = item.qty * item.rate;
        page.drawText(safe(item.description.slice(0, 48)), { x: margin + 8, y, size: 10, font });
        page.drawText(String(item.qty), { x: 350, y, size: 10, font });
        page.drawText(`${sym}${item.rate.toFixed(2)}`, { x: 410, y, size: 10, font });
        page.drawText(`${sym}${lineTotal.toFixed(2)}`, { x: 485, y, size: 10, font });
        y -= 20;
      }

      y -= 10;
      page.drawLine({
        start: { x: 350, y },
        end: { x: 564, y },
        thickness: 0.6,
        color: rgb(0.8, 0.82, 0.78),
      });
      y -= 18;

      page.drawText("Subtotal:", { x: 390, y, size: 10, font });
      page.drawText(`${sym}${subtotal.toFixed(2)}`, { x: 485, y, size: 10, font });
      y -= 16;

      if (discount > 0) {
        page.drawText("Discount:", { x: 390, y, size: 10, font });
        page.drawText(`-${sym}${discount.toFixed(2)}`, { x: 485, y, size: 10, font });
        y -= 16;
      }
      if (taxPct > 0) {
        page.drawText(`Tax (${taxPct}%):`, { x: 390, y, size: 10, font });
        page.drawText(`${sym}${taxAmount.toFixed(2)}`, { x: 485, y, size: 10, font });
        y -= 16;
      }

      page.drawText("TOTAL:", { x: 390, y, size: 12, font: bold });
      page.drawText(`${sym}${total.toFixed(2)}`, {
        x: 485,
        y,
        size: 12,
        font: bold,
        color: rgb(0.32, 0.4, 0.3),
      });
      y -= 36;

      if (notes.trim()) {
        page.drawText("Notes:", { x: margin, y, size: 9, font: bold });
        y -= 14;
        page.drawText(safe(notes.slice(0, 95)), { x: margin, y, size: 9, font });
      }

      const bytes = await pdfDoc.save();
      triggerBlobDownload(
        new Blob([new Uint8Array(bytes)], { type: "application/pdf" }),
        `${filePrefix}-${invoiceNo}.pdf`
      );
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            From (Your Business)
          </p>
          <input
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Business Name"
            className="h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm font-medium"
          />
          <input
            type="text"
            value={businessContact}
            onChange={(e) => setBusinessContact(e.target.value)}
            placeholder="Email / Phone / Address"
            className="h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Bill To (Client)
          </p>
          <input
            type="text"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Client Name"
            className="h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm font-medium"
          />
          <input
            type="text"
            value={clientAddress}
            onChange={(e) => setClientAddress(e.target.value)}
            placeholder="Client Address"
            className="h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">Invoice #</label>
          <input
            type="text"
            value={invoiceNo}
            onChange={(e) => setInvoiceNo(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">Issue Date</label>
          <input
            type="date"
            value={issueDate}
            onChange={(e) => setIssueDate(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">Due Date</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">Currency</label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            <option value="USD $">USD ($)</option>
            <option value="EUR €">EUR (€)</option>
            <option value="GBP £">GBP (£)</option>
            <option value="PKR Rs.">PKR (Rs.)</option>
          </select>
        </div>
      </div>

      {/* Line Items */}
      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Line Items
        </p>
        {items.map((it, idx) => (
          <div key={idx} className="grid gap-2 sm:grid-cols-[1fr_80px_100px_100px_40px] items-center">
            <input
              type="text"
              value={it.description}
              onChange={(e) =>
                setItems((prev) =>
                  prev.map((row, i) => (i === idx ? { ...row, description: e.target.value } : row))
                )
              }
              placeholder="Service or item description"
              className="h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
            <input
              type="number"
              min={0}
              step="any"
              value={it.qty}
              onChange={(e) =>
                setItems((prev) =>
                  prev.map((row, i) => (i === idx ? { ...row, qty: Number(e.target.value) || 0 } : row))
                )
              }
              aria-label="Quantity"
              className="h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-sm"
            />
            <input
              type="number"
              min={0}
              step="any"
              value={it.rate}
              onChange={(e) =>
                setItems((prev) =>
                  prev.map((row, i) => (i === idx ? { ...row, rate: Number(e.target.value) || 0 } : row))
                )
              }
              aria-label="Rate"
              className="h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-sm"
            />
            <span className="text-right font-mono text-sm font-medium">
              {sym}
              {(it.qty * it.rate).toFixed(2)}
            </span>
            <button
              type="button"
              onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
              disabled={items.length <= 1}
              aria-label="Remove item"
              className="flex h-10 w-10 items-center justify-center rounded-md border border-[var(--border-default)] text-[var(--status-error)] disabled:opacity-40 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() =>
            setItems((prev) => [...prev, { description: "Additional Service", qty: 1, rate: 50 }])
          }
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Line Item
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 items-start border-t border-[var(--border-default)] pt-4">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[var(--text-secondary)]">Discount ({sym})</label>
              <input
                type="number"
                min={0}
                value={discount}
                onChange={(e) => setDiscount(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 h-9 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)]">Tax (%)</label>
              <input
                type="number"
                min={0}
                value={taxPct}
                onChange={(e) => setTaxPct(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 h-9 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-[var(--text-secondary)]">Payment Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] p-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="font-mono">{sym}{subtotal.toFixed(2)}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between">
              <span>Discount</span>
              <span className="font-mono">-{sym}{discount.toFixed(2)}</span>
            </div>
          )}
          {taxPct > 0 && (
            <div className="flex justify-between">
              <span>Tax ({taxPct}%)</span>
              <span className="font-mono">{sym}{taxAmount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-[var(--border-strong)] pt-2 text-base font-bold">
            <span>Total</span>
            <span className="font-mono">{sym}{total.toFixed(2)}</span>
          </div>
          <Button type="button" onClick={handleDownloadPdf} loading={isGenerating} className="w-full mt-2">
            <Download className="h-4 w-4" aria-hidden="true" />
            Download Invoice PDF
          </Button>
        </div>
      </div>
    </div>
  );
}
