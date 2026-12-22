"use client";

import { useEffect, useState } from "react";
import { Download, Upload } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import { formatBytes, loadImageElement } from "@/lib/utilities/file-helpers";

function parseSvgDimensions(svgText: string): { w: number; h: number } {
  const doc = new DOMParser().parseFromString(svgText, "image/svg+xml");
  const svg = doc.querySelector("svg");
  if (!svg) return { w: 512, h: 512 };

  const viewBox = svg.getAttribute("viewBox");
  if (viewBox) {
    const parts = viewBox.trim().split(/[\s,]+/).map(Number);
    if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
      return { w: Math.round(parts[2]), h: Math.round(parts[3]) };
    }
  }

  const wAttr = parseFloat(svg.getAttribute("width") || "0");
  const hAttr = parseFloat(svg.getAttribute("height") || "0");
  if (wAttr > 0 && hAttr > 0) {
    return { w: Math.round(wAttr), h: Math.round(hAttr) };
  }

  return { w: 512, h: 512 };
}

export default function SvgToPngModule() {
  const [fileName, setFileName] = useState("graphic.svg");
  const [svgText, setSvgText] = useState("");
  const [baseDims, setBaseDims] = useState({ w: 512, h: 512 });
  const [scale, setScale] = useState(2);
  const [transparentBg, setTransparentBg] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    downloadUrl: string;
    filename: string;
    size: number;
    w: number;
    h: number;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (result?.downloadUrl) URL.revokeObjectURL(result.downloadUrl);
    };
  }, [result]);

  async function handleSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    e.target.value = "";
    setError(null);
    setResult(null);

    try {
      const text = await f.text();
      setFileName(f.name);
      setSvgText(text);
      setBaseDims(parseSvgDimensions(text));
    } catch {
      setError("Could not read this SVG file.");
    }
  }

  async function handleConvert() {
    if (!svgText.trim()) {
      setError("Upload an SVG file or paste SVG markup first.");
      return;
    }
    setError(null);

    try {
      const dims = parseSvgDimensions(svgText);
      const outW = Math.max(16, Math.round(dims.w * scale));
      const outH = Math.max(16, Math.round(dims.h * scale));

      const svgBlob = new Blob([svgText], {
        type: "image/svg+xml;charset=utf-8",
      });
      const svgUrl = URL.createObjectURL(svgBlob);

      try {
        const img = await loadImageElement(svgUrl);
        const canvas = document.createElement("canvas");
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas unavailable");

        if (!transparentBg) {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, outW, outH);
        }
        ctx.drawImage(img, 0, 0, outW, outH);

        const pngBlob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error("PNG export failed"))),
            "image/png"
          );
        });

        const outName = `${fileName.replace(/\.svg$/i, "")}.png`;
        const downloadUrl = URL.createObjectURL(pngBlob);
        setResult({
          downloadUrl,
          filename: outName,
          size: pngBlob.size,
          w: outW,
          h: outH,
        });
      } finally {
        URL.revokeObjectURL(svgUrl);
      }
    } catch {
      setError("Could not render this SVG. Check that the SVG markup is valid.");
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          Select an .svg file or paste SVG code below
        </p>
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>Choose SVG</span>
          <input
            type="file"
            accept=".svg,image/svg+xml"
            onChange={handleSelect}
            className="sr-only"
          />
        </label>
      </div>

      <div>
        <label
          htmlFor="svg-code"
          className="block text-xs font-medium text-[var(--text-secondary)]"
        >
          SVG Markup ({baseDims.w} &times; {baseDims.h} base)
        </label>
        <textarea
          id="svg-code"
          rows={4}
          value={svgText}
          onChange={(e) => {
            setSvgText(e.target.value);
            if (e.target.value.includes("<svg")) {
              setBaseDims(parseSvgDimensions(e.target.value));
            }
          }}
          placeholder='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">...</svg>'
          className="mt-1.5 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs text-[var(--text-primary)]"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Output Scale
            </label>
            <select
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="mt-1 h-9 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            >
              <option value={1}>1x ({baseDims.w}×{baseDims.h})</option>
              <option value={2}>2x ({baseDims.w * 2}×{baseDims.h * 2})</option>
              <option value={3}>3x ({baseDims.w * 3}×{baseDims.h * 3})</option>
              <option value={4}>4x ({baseDims.w * 4}×{baseDims.h * 4})</option>
            </select>
          </div>
          <label className="mt-4 inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={transparentBg}
              onChange={(e) => setTransparentBg(e.target.checked)}
            />
            <span>Transparent background</span>
          </label>
        </div>

        <Button type="button" onClick={handleConvert} disabled={!svgText.trim()}>
          Convert to PNG
        </Button>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {result && (
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 flex flex-wrap items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={result.downloadUrl}
            alt="Rendered PNG preview"
            className="h-20 w-20 rounded border border-[var(--border-default)] object-contain bg-white"
          />
          <div className="space-y-2">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              {result.filename} — {result.w}×{result.h}px ({formatBytes(result.size)})
            </p>
            <a
              href={result.downloadUrl}
              download={result.filename}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-[var(--accent-primary)] px-4 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download PNG
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
