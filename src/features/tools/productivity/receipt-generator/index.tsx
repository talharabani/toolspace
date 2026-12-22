"use client";

import { useState } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { Download, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Primitives";
import { triggerBlobDownload } from "@/lib/utilities/file-helpers";

export default function ReceiptGeneratorModule() {
  const [storeName, setStoreName] = useState("Greenleaf Supply Co.");
  const [receiptNo, setReceiptNo] = useState("RCPT-1042");
  const [date, setDate] = useState("2026-12-22");
  const [customer, setCustomer] = useState("Walk-in Customer");
  const [paymentMethod, setPaymentMethod] = useState("Card");
  const [taxPct, setTaxPct] = useState(5);
  const [items, setItems] = useState([
    { name: "Hardware Kit", qty: 2, price: 24.5 },
    { name: "Service Fee", qty: 1, price: 15.0 },
  ]);

  const subtotal = items.reduce((s, it) => s + it.qty * it.price, 0);
  const tax = (subtotal * taxPct) / 100;
  const total = subtotal + tax;

  async function handleDownloadPdf() {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Courier);
    const bold = await doc.embedFont(StandardFonts.CourierBold);
    const page = doc.addPage([320, 480]);
    let y = 445;

    const safe = (s: string) => s.replace(/[^\x20-\x7E]/g, " ");
    page.drawText(safe(storeName.toUpperCase()), { x: 24, y, size: 12, font: bold });
    y -= 18;
    page.drawText(safe(`Receipt #: ${receiptNo}`), { x: 24, y, size: 9, font });
    y -= 13;
    page.drawText(safe(`Date: ${date}  |  Paid: ${paymentMethod}`), { x: 24, y, size: 9, font });
    y -= 13;
    page.drawText(safe(`Customer: ${customer}`), { x: 24, y, size: 9, font });
    y -= 14;
    page.drawLine({ start: { x: 24, y }, end: { x: 296, y }, thickness: 0.7, color: rgb(0.3, 0.3, 0.3) });
    y -= 16;

    for (const it of items) {
      const line = `${it.qty}x ${it.name.slice(0, 22)}`;
      const amt = `$${(it.qty * it.price).toFixed(2)}`;
      page.drawText(safe(line), { x: 24, y, size: 9, font });
      page.drawText(amt, { x: 245, y, size: 9, font });
      y -= 15;
    }

    y -= 6;
    page.drawLine({ start: { x: 24, y }, end: { x: 296, y }, thickness: 0.7, color: rgb(0.3, 0.3, 0.3) });
    y -= 16;
    page.drawText("Subtotal:", { x: 24, y, size: 9, font });
    page.drawText(`$${subtotal.toFixed(2)}`, { x: 245, y, size: 9, font });
    y -= 14;
    page.drawText(`Tax (${taxPct}%):`, { x: 24, y, size: 9, font });
    page.drawText(`$${tax.toFixed(2)}`, { x: 245, y, size: 9, font });
    y -= 16;
    page.drawText("TOTAL PAID:", { x: 24, y, size: 11, font: bold });
    page.drawText(`$${total.toFixed(2)}`, { x: 240, y, size: 11, font: bold });

    const bytes = await doc.save();
    triggerBlobDownload(
      new Blob([new Uint8Array(bytes)], { type: "application/pdf" }),
      `${receiptNo}.pdf`
    );
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <label className="block text-xs text-[var(--text-secondary)]">Business / Store Name</label>
          <input
            type="text"
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">Receipt #</label>
          <input
            type="text"
            value={receiptNo}
            onChange={(e) => setReceiptNo(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">Payment Method</label>
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            <option value="Card">Card</option>
            <option value="Cash">Cash</option>
            <option value="Bank Transfer">Bank Transfer</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">Customer Name</label>
          <input
            type="text"
            value={customer}
            onChange={(e) => setCustomer(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">Tax (%)</label>
          <input
            type="number"
            min={0}
            value={taxPct}
            onChange={(e) => setTaxPct(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
      </div>

      <div className="space-y-2">
        {items.map((it, idx) => (
          <div key={idx} className="grid gap-2 sm:grid-cols-[1fr_80px_100px_40px] items-center">
            <input
              type="text"
              value={it.name}
              onChange={(e) =>
                setItems((prev) =>
                  prev.map((row, i) => (i === idx ? { ...row, name: e.target.value } : row))
                )
              }
              className="h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
            <input
              type="number"
              min={1}
              value={it.qty}
              onChange={(e) =>
                setItems((prev) =>
                  prev.map((row, i) => (i === idx ? { ...row, qty: Number(e.target.value) || 1 } : row))
                )
              }
              className="h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-sm"
            />
            <input
              type="number"
              min={0}
              step="any"
              value={it.price}
              onChange={(e) =>
                setItems((prev) =>
                  prev.map((row, i) => (i === idx ? { ...row, price: Number(e.target.value) || 0 } : row))
                )
              }
              className="h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-sm"
            />
            <button
              type="button"
              onClick={() => setItems((p) => p.filter((_, i) => i !== idx))}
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
          onClick={() => setItems((p) => [...p, { name: "Item", qty: 1, price: 10 }])}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Item
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[var(--border-default)] bg-[var(--bg-accent-soft)] p-4">
        <div className="text-sm">
          Total Paid: <strong className="font-mono text-lg">${total.toFixed(2)}</strong>
        </div>
        <Button type="button" onClick={handleDownloadPdf}>
          <Download className="h-4 w-4" aria-hidden="true" />
          Download Receipt PDF
        </Button>
      </div>
    </div>
  );
}
