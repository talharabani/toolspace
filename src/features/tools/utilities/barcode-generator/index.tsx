"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import { triggerBlobDownload } from "@/lib/utilities/file-helpers";

// Standard CODE128B patterns (widths of bars and spaces: 6 digits per symbol, Stop = 7 digits)
const CODE128_PATTERNS: string[] = [
  "212222","222122","222221","121223","121322","131222","122213","122312","132212","221213",
  "221312","231212","112232","122132","122231","113222","123122","123221","223211","221132",
  "221231","213212","223112","312131","311222","321122","321221","312212","322112","322211",
  "212123","212321","232121","111323","131123","131321","112313","132113","132311","211313",
  "231113","231311","112133","112331","132131","113123","113321","133121","313121","211331",
  "231131","213113","213311","213131","311123","311321","331121","312113","312311","332111",
  "314111","221411","431111","111224","111422","121124","121421","141122","141221","112214",
  "112412","122114","122411","142112","142211","241211","221114","413111","241112","134111",
  "111242","121142","121241","114212","124112","124211","411212","421112","421211","212141",
  "214121","412121","111143","111341","131141","114113","114311","411113","411311","113141",
  "114131","311141","411131","211412","211214","211232","2331112",
];

function encodeCode128B(text: string): number[] | null {
  const codes: number[] = [104]; // Start Code B
  let checksum = 104;

  for (let i = 0; i < text.length; i++) {
    const ascii = text.charCodeAt(i);
    if (ascii < 32 || ascii > 126) return null;
    const val = ascii - 32;
    codes.push(val);
    checksum += val * (i + 1);
  }

  codes.push(checksum % 103);
  codes.push(106); // Stop
  return codes;
}

function sanitizeHexColor(color: string, fallback: string): string {
  return /^#[0-9a-fA-F]{3,8}$/.test(color) ? color : fallback;
}

function buildBarcodeSvg(
  text: string,
  barWidth: number,
  barHeight: number,
  showText: boolean,
  fgRaw: string,
  bgRaw: string
): { svg: string; width: number; height: number } | null {
  const fg = sanitizeHexColor(fgRaw, "#000000");
  const bg = sanitizeHexColor(bgRaw, "#ffffff");
  const codes = encodeCode128B(text);
  if (!codes) return null;

  const quiet = 10 * barWidth;
  const rects: string[] = [];
  let x = quiet;

  for (const code of codes) {
    const pattern = CODE128_PATTERNS[code];
    for (let i = 0; i < pattern.length; i++) {
      const w = Number(pattern[i]) * barWidth;
      if (i % 2 === 0) {
        rects.push(`<rect x="${x}" y="10" width="${w}" height="${barHeight}" fill="${fg}" />`);
      }
      x += w;
    }
  }

  const totalWidth = x + quiet;
  const totalHeight = barHeight + (showText ? 36 : 20);
  const safeText = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const textEl = showText
    ? `<text x="${totalWidth / 2}" y="${barHeight + 28}" text-anchor="middle" font-family="monospace" font-size="14" fill="${fg}">${safeText}</text>`
    : "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="${totalHeight}" viewBox="0 0 ${totalWidth} ${totalHeight}">
  <rect width="100%" height="100%" fill="${bg}" />
  ${rects.join("\n  ")}
  ${textEl}
</svg>`;

  return { svg, width: totalWidth, height: totalHeight };
}

export default function BarcodeGeneratorModule() {
  const [text, setText] = useState("TOOLSPACE-2026");
  const [barWidth, setBarWidth] = useState(2);
  const [barHeight, setBarHeight] = useState(80);
  const [showText, setShowText] = useState(true);
  const [fgColor, setFgColor] = useState("#242823");
  const [bgColor, setBgColor] = useState("#ffffff");

  const barcode = useMemo(() => {
    if (!text) return null;
    return buildBarcodeSvg(text, barWidth, barHeight, showText, fgColor, bgColor);
  }, [text, barWidth, barHeight, showText, fgColor, bgColor]);

  async function handleDownloadPng() {
    if (!barcode) return;
    const svgBlob = new Blob([barcode.svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    try {
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Render failed"));
        img.src = url;
      });
      const canvas = document.createElement("canvas");
      canvas.width = barcode.width * 2;
      canvas.height = barcode.height * 2;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((png) => {
        if (png) triggerBlobDownload(png, "barcode.png");
      }, "image/png");
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Barcode Value (Code 128 ASCII)
          </label>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter product SKU, ID, or text..."
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 font-mono text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Bar Width ({barWidth}px)
          </label>
          <input
            type="range"
            min={1}
            max={4}
            step={0.5}
            value={barWidth}
            onChange={(e) => setBarWidth(Number(e.target.value))}
            className="mt-3 w-full accent-[var(--accent-primary)]"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Bar Height ({barHeight}px)
          </label>
          <input
            type="range"
            min={40}
            max={140}
            step={10}
            value={barHeight}
            onChange={(e) => setBarHeight(Number(e.target.value))}
            className="mt-3 w-full accent-[var(--accent-primary)]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showText}
            onChange={(e) => setShowText(e.target.checked)}
          />
          <span>Show text below bars</span>
        </label>
        <label className="inline-flex items-center gap-2">
          <input
            type="color"
            value={fgColor}
            onChange={(e) => setFgColor(e.target.value)}
            className="h-7 w-9 rounded border border-[var(--border-default)]"
          />
          <span>Bars</span>
        </label>
        <label className="inline-flex items-center gap-2">
          <input
            type="color"
            value={bgColor}
            onChange={(e) => setBgColor(e.target.value)}
            className="h-7 w-9 rounded border border-[var(--border-default)]"
          />
          <span>Background</span>
        </label>
      </div>

      {!barcode ? (
        <Alert variant="warning">
          Enter standard printable ASCII characters (letters, numbers, symbols).
        </Alert>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-center overflow-x-auto rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
            <div dangerouslySetInnerHTML={{ __html: barcode.svg }} />
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button type="button" onClick={handleDownloadPng}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Download PNG
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                triggerBlobDownload(
                  new Blob([barcode.svg], { type: "image/svg+xml;charset=utf-8" }),
                  "barcode.svg"
                )
              }
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download SVG
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
