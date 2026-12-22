"use client";

import { useState } from "react";
import { jsPDF } from "jspdf";
import { Lock, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import { loadPdfJs, triggerBlobDownload } from "@/lib/utilities/file-helpers";

export default function ProtectPdfModule() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [allowPrint, setAllowPrint] = useState(true);
  const [allowCopy, setAllowCopy] = useState(false);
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

  async function handleProtect(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    if (password.length < 4) {
      setError("Please enter a password of at least 4 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsProcessing(true);
    setError(null);
    setSuccess(null);

    try {
      const pdfjs = await loadPdfJs();
      const buffer = await file.arrayBuffer();
      const srcPdf = await pdfjs.getDocument({ data: buffer }).promise;

      const permissions: ("print" | "copy" | "modify" | "annot-forms")[] = [];
      if (allowPrint) permissions.push("print");
      if (allowCopy) permissions.push("copy");

      let outDoc: jsPDF | null = null;

      for (let i = 1; i <= srcPdf.numPages; i++) {
        const page = await srcPdf.getPage(i);
        const origViewport = page.getViewport({ scale: 1 });
        const renderViewport = page.getViewport({ scale: 1.5 });

        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(renderViewport.width);
        canvas.height = Math.floor(renderViewport.height);
        const ctx = canvas.getContext("2d");
        if (!ctx) continue;

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport: renderViewport, canvas }).promise;

        const imgData = canvas.toDataURL("image/jpeg", 0.9);
        const orientation =
          origViewport.width > origViewport.height ? "landscape" : "portrait";

        if (!outDoc) {
          outDoc = new jsPDF({
            orientation,
            unit: "pt",
            format: [origViewport.width, origViewport.height],
            encryption: {
              userPassword: password,
              ownerPassword: `${password}-owner`,
              userPermissions: permissions,
            },
          });
        } else {
          outDoc.addPage(
            [origViewport.width, origViewport.height],
            orientation
          );
        }

        outDoc.addImage(
          imgData,
          "JPEG",
          0,
          0,
          origViewport.width,
          origViewport.height
        );
      }

      if (!outDoc) throw new Error("Empty PDF");
      const blob = outDoc.output("blob");
      triggerBlobDownload(blob, `protected-${file.name}`);
      setSuccess("Password-protected PDF created and downloaded.");
    } catch {
      setError("Could not encrypt this PDF. Ensure the source PDF is not already locked.");
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {file ? file.name : "Select a PDF file to password-protect"}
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
        <form onSubmit={handleProtect} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pdf-pass"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Open Password
              </label>
              <input
                id="pdf-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password..."
                className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="pdf-pass-confirm"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Confirm Password
              </label>
              <input
                id="pdf-pass-confirm"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm password..."
                className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-sm">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={allowPrint}
                onChange={(e) => setAllowPrint(e.target.checked)}
              />
              <span>Allow printing</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={allowCopy}
                onChange={(e) => setAllowCopy(e.target.checked)}
              />
              <span>Allow text copying</span>
            </label>
          </div>

          <Button type="submit" loading={isProcessing}>
            <Lock className="h-4 w-4" aria-hidden="true" />
            Protect &amp; Download PDF
          </Button>
        </form>
      )}

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
    </div>
  );
}
