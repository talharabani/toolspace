"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Grid } from "lucide-react";
import { FileDropzone } from "@/components/ui/FileDropzone";
import { Alert, Button } from "@/components/ui/Primitives";
import {
  loadImageElement,
  readFileAsDataUrl,
  triggerBlobDownload,
} from "@/lib/utilities/file-helpers";

interface PassportPreset {
  id: string;
  label: string;
  wPx: number;
  hPx: number;
  desc: string;
}

// 300 DPI standard print dimensions
const PRESETS: PassportPreset[] = [
  { id: "pk-eu", label: "Pakistan / UK / EU (35×45 mm)", wPx: 413, hPx: 531, desc: "35×45 mm @ 300 DPI" },
  { id: "us-in", label: "US / India (2×2 inch)", wPx: 600, hPx: 600, desc: "51×51 mm @ 300 DPI" },
  { id: "uae-sa", label: "UAE / Saudi (40×60 mm)", wPx: 472, hPx: 709, desc: "40×60 mm @ 300 DPI" },
];

export default function PassportPhotoMakerModule() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [hasImage, setHasImage] = useState(false);
  const [presetId, setPresetId] = useState("pk-eu");
  const [bgColor, setBgColor] = useState("#FFFFFF");
  const [zoom, setZoom] = useState(1.1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];

  const renderPhoto = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;

    canvas.width = preset.wPx;
    canvas.height = preset.hPx;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const coverScale =
      Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight) *
      zoom;
    const drawW = img.naturalWidth * coverScale;
    const drawH = img.naturalHeight * coverScale;
    const x = (canvas.width - drawW) / 2 + offsetX;
    const y = (canvas.height - drawH) / 2 + offsetY;

    ctx.drawImage(img, x, y, drawW, drawH);
  }, [preset, bgColor, zoom, offsetX, offsetY]);

  useEffect(() => {
    if (hasImage) renderPhoto();
  }, [hasImage, renderPhoto]);

  async function processFile(f: File) {
    setError(null);
    try {
      const url = await readFileAsDataUrl(f);
      const img = await loadImageElement(url);
      imgRef.current = img;
      setFile(f);
      setZoom(1.05);
      setOffsetX(0);
      setOffsetY(0);
      setHasImage(true);
    } catch {
      setError("Could not load this photo.");
    }
  }

  function downloadSingle() {
    canvasRef.current?.toBlob(
      (blob) => {
        if (!blob) return;
        triggerBlobDownload(blob, `passport-${preset.id}.jpg`);
      },
      "image/jpeg",
      0.95
    );
  }

  function downloadPrintableSheet() {
    const src = canvasRef.current;
    if (!src) return;
    // 4x6 inch printable sheet @ 300 DPI = 1200 x 1800 px (or 1800 x 1200 landscape)
    const sheet = document.createElement("canvas");
    sheet.width = 1800;
    sheet.height = 1200;
    const ctx = sheet.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, sheet.width, sheet.height);

    const cols = Math.max(1, Math.floor((sheet.width - 60) / (src.width + 24)));
    const rows = Math.max(1, Math.floor((sheet.height - 60) / (src.height + 24)));
    const startX = (sheet.width - (cols * src.width + (cols - 1) * 24)) / 2;
    const startY = (sheet.height - (rows * src.height + (rows - 1) * 24)) / 2;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = startX + c * (src.width + 24);
        const py = startY + r * (src.height + 24);
        ctx.drawImage(src, px, py);
        ctx.strokeStyle = "#D4D7D0";
        ctx.lineWidth = 1;
        ctx.strokeRect(px, py, src.width, src.height);
      }
    }

    sheet.toBlob(
      (blob) => {
        if (!blob) return;
        triggerBlobDownload(blob, `passport-sheet-4x6-${preset.id}.jpg`);
      },
      "image/jpeg",
      0.95
    );
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <FileDropzone
        accept="image/jpeg,image/jpg,image/png,image/webp"
        title={file ? `${file.name} — ${preset.desc}` : "Upload a portrait photo to create passport-size photos"}
        buttonLabel="Choose Photo"
        onFiles={(files) => {
          if (files[0]) void processFile(files[0]);
        }}
      />

      {error && <Alert variant="error">{error}</Alert>}

      {hasImage && (
        <div className="grid gap-6 md:grid-cols-[1fr_260px]">
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Country / Size Preset
                </label>
                <select
                  value={presetId}
                  onChange={(e) => setPresetId(e.target.value)}
                  className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
                >
                  {PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)]">
                  Background Fill
                </label>
                <div className="mt-1 flex gap-2">
                  {[
                    { label: "White", val: "#FFFFFF" },
                    { label: "Light Blue", val: "#E6F0FA" },
                    { label: "Off-White", val: "#F5F5F0" },
                  ].map((c) => (
                    <button
                      key={c.label}
                      type="button"
                      onClick={() => setBgColor(c.val)}
                      className={`h-10 rounded-md border px-2.5 text-xs font-medium cursor-pointer ${
                        bgColor === c.val
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                          : "border-[var(--border-default)] bg-[var(--bg-canvas)]"
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Zoom ({zoom.toFixed(2)}x)
                <input
                  type="range"
                  min={0.6}
                  max={2.4}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[var(--accent-primary)]"
                />
              </label>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Horizontal ({offsetX}px)
                <input
                  type="range"
                  min={-250}
                  max={250}
                  value={offsetX}
                  onChange={(e) => setOffsetX(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[var(--accent-primary)]"
                />
              </label>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Vertical ({offsetY}px)
                <input
                  type="range"
                  min={-250}
                  max={250}
                  value={offsetY}
                  onChange={(e) => setOffsetY(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[var(--accent-primary)]"
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Button type="button" onClick={downloadSingle}>
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Single Photo
              </Button>
              <Button type="button" variant="secondary" onClick={downloadPrintableSheet}>
                <Grid className="h-4 w-4" aria-hidden="true" />
                Download 4×6 Printable Sheet
              </Button>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
            <canvas
              ref={canvasRef}
              className="max-h-72 w-auto rounded border border-[var(--border-strong)] shadow-xs"
            />
            <span className="mt-2 text-xs text-[var(--text-muted)]">
              {preset.wPx}×{preset.hPx} px ({preset.desc})
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
