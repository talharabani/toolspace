"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import { triggerBlobDownload } from "@/lib/utilities/file-helpers";

type ErrorCorrection = "L" | "M" | "Q" | "H";

export default function QrCodeGeneratorModule() {
  const [content, setContent] = useState("https://toolspace.org");
  const [size, setSize] = useState<number>(280);
  const [fgColor, setFgColor] = useState("#242823");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [ecLevel, setEcLevel] = useState<ErrorCorrection>("M");
  const [pngUrl, setPngUrl] = useState<string>("");
  const [svgMarkup, setSvgMarkup] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function generate() {
      if (!content.trim()) {
        setPngUrl("");
        setSvgMarkup("");
        return;
      }
      try {
        setError(null);
        const [dataUrl, svg] = await Promise.all([
          QRCode.toDataURL(content, {
            width: size,
            margin: 2,
            errorCorrectionLevel: ecLevel,
            color: { dark: fgColor, light: bgColor },
          }),
          QRCode.toString(content, {
            type: "svg",
            width: size,
            margin: 2,
            errorCorrectionLevel: ecLevel,
            color: { dark: fgColor, light: bgColor },
          }),
        ]);
        if (active) {
          setPngUrl(dataUrl);
          setSvgMarkup(svg);
        }
      } catch {
        if (active) setError("Text is too long for the selected QR settings.");
      }
    }
    generate();
    return () => {
      active = false;
    };
  }, [content, size, fgColor, bgColor, ecLevel]);

  async function handleDownloadPng() {
    if (!pngUrl) return;
    const blob = await fetch(pngUrl).then((r) => r.blob());
    triggerBlobDownload(blob, "toolspace-qr-code.png");
  }

  function handleDownloadSvg() {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    triggerBlobDownload(blob, "toolspace-qr-code.svg");
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6">
      <div className="grid gap-6 md:grid-cols-[1fr_auto]">
        <div className="space-y-4">
          <div>
            <label
              htmlFor="qr-content"
              className="block text-sm font-medium text-[var(--text-primary)]"
            >
              URL or Text
            </label>
            <textarea
              id="qr-content"
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Enter a URL, text, email, or Wi-Fi string..."
              className="mt-1.5 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="qr-size"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Size ({size} px)
              </label>
              <input
                id="qr-size"
                type="range"
                min={160}
                max={512}
                step={16}
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--accent-primary)]"
              />
            </div>
            <div>
              <label
                htmlFor="qr-ec"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Error Correction
              </label>
              <select
                id="qr-ec"
                value={ecLevel}
                onChange={(e) => setEcLevel(e.target.value as ErrorCorrection)}
                className="mt-1 h-9 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-sm"
              >
                <option value="L">Low (7%)</option>
                <option value="M">Medium (15%)</option>
                <option value="Q">Quartile (25%)</option>
                <option value="H">High (30%)</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-2.5">
              <input
                id="qr-fg"
                type="color"
                value={fgColor}
                onChange={(e) => setFgColor(e.target.value)}
                className="h-9 w-11 cursor-pointer rounded border border-[var(--border-default)]"
              />
              <label htmlFor="qr-fg" className="text-xs text-[var(--text-secondary)]">
                Foreground ({fgColor})
              </label>
            </div>
            <div className="flex items-center gap-2.5">
              <input
                id="qr-bg"
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="h-9 w-11 cursor-pointer rounded border border-[var(--border-default)]"
              />
              <label htmlFor="qr-bg" className="text-xs text-[var(--text-secondary)]">
                Background ({bgColor})
              </label>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 min-w-[220px]">
          {pngUrl ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={pngUrl}
                alt="Generated QR code"
                className="h-44 w-44 rounded border border-[var(--border-default)] bg-white object-contain"
              />
              <div className="flex gap-2">
                <Button type="button" size="sm" onClick={handleDownloadPng}>
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  PNG
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={handleDownloadSvg}
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  SVG
                </Button>
              </div>
            </>
          ) : (
            <p className="text-xs text-[var(--text-muted)]">
              Enter text to preview QR code
            </p>
          )}
        </div>
      </div>

      {error && <Alert variant="error" className="mt-4">{error}</Alert>}
    </div>
  );
}
