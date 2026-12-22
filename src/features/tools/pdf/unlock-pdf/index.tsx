"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Download, Unlock, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import { loadPdfJs, triggerBlobDownload } from "@/lib/utilities/file-helpers";

export default function UnlockPdfModule() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setFile(f);
    setError(null);
    setSuccess(null);
  }

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    if (!password) {
      setError("Enter the known PDF password.");
      return;
    }

    setIsProcessing(true);
    setError(null);
    setSuccess(null);

    try {
      const pdfjs = await loadPdfJs();
      const buffer = await file.arrayBuffer();

      // First probe without a password to detect unprotected PDFs
      let requiresPassword = false;
      try {
        await pdfjs.getDocument({ data: buffer.slice(0) }).promise;
      } catch (probeErr) {
        const errName =
          probeErr && typeof probeErr === "object" && "name" in probeErr
            ? String((probeErr as { name?: string }).name)
            : "";
        if (errName === "PasswordException") {
          requiresPassword = true;
        } else {
          throw probeErr;
        }
      }

      if (!requiresPassword) {
        setError(
          "This PDF is not password-protected. No password is needed to open it."
        );
        return;
      }

      const srcPdf = await pdfjs.getDocument({
        data: buffer.slice(0),
        password,
      }).promise;

      const outDoc = await PDFDocument.create();

      for (let i = 1; i <= srcPdf.numPages; i++) {
        const page = await srcPdf.getPage(i);
        const origViewport = page.getViewport({ scale: 1 });
        const renderViewport = page.getViewport({ scale: 1.6 });

        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(renderViewport.width);
        canvas.height = Math.floor(renderViewport.height);
        const ctx = canvas.getContext("2d");
        if (!ctx) continue;

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport: renderViewport, canvas }).promise;

        const jpgDataUrl = canvas.toDataURL("image/jpeg", 0.92);
        const jpgBytes = await fetch(jpgDataUrl).then((r) => r.arrayBuffer());
        const embedded = await outDoc.embedJpg(jpgBytes);

        const outPage = outDoc.addPage([origViewport.width, origViewport.height]);
        outPage.drawImage(embedded, {
          x: 0,
          y: 0,
          width: origViewport.width,
          height: origViewport.height,
        });
      }

      const outBytes = await outDoc.save();
      const blob = new Blob([new Uint8Array(outBytes)], {
        type: "application/pdf",
      });
      triggerBlobDownload(blob, `unlocked-${file.name}`);
      setSuccess(
        `Unlocked ${srcPdf.numPages} page(s) and downloaded an unencrypted PDF copy.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (msg.toLowerCase().includes("password")) {
        setError("Incorrect password. Please check the password and try again.");
      } else {
        setError("Could not unlock this PDF. Verify the password is correct.");
      }
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {file ? file.name : "Select a password-protected PDF file"}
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
        <form onSubmit={handleUnlock} className="space-y-4">
          <div className="max-w-sm">
            <label
              htmlFor="unlock-pass"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              Known PDF Password
            </label>
            <input
              id="unlock-pass"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter known password..."
              className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>

          <Button type="submit" loading={isProcessing}>
            <Unlock className="h-4 w-4" aria-hidden="true" />
            <span>Unlock &amp; Download PDF</span>
            <Download className="h-4 w-4" aria-hidden="true" />
          </Button>
        </form>
      )}

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
    </div>
  );
}
