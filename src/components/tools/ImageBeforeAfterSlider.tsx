"use client";

import { useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";

interface ImageBeforeAfterSliderProps {
  toolSlug: string;
  toolName: string;
}

interface DemoConfig {
  beforeLabel: string;
  afterLabel: string;
  caption: string;
  mode:
    | "cutout"
    | "sharpen"
    | "upscale"
    | "blur"
    | "compress"
    | "crop"
    | "resize"
    | "passport"
    | "screenshot"
    | "convert"
    | "base64"
    | "ocr"
    | "palette";
  fromFmt?: string;
  toFmt?: string;
  beforeBadge?: string;
  afterBadge?: string;
}

const FORMAT_CONVERTER_CONFIGS: Record<
  string,
  { fromFmt: string; toFmt: string; beforeBadge: string; afterBadge: string }
> = {
  "png-to-jpg": {
    fromFmt: "PNG",
    toFmt: "JPG",
    beforeBadge: "Source: photo.png (1.8 MB)",
    afterBadge: "Converted: photo.jpg (285 KB)",
  },
  "jpg-to-png": {
    fromFmt: "JPG",
    toFmt: "PNG",
    beforeBadge: "Source: photo.jpg (Lossy)",
    afterBadge: "Converted: photo.png (Lossless)",
  },
  "webp-to-jpg": {
    fromFmt: "WEBP",
    toFmt: "JPG",
    beforeBadge: "Source: image.webp",
    afterBadge: "Converted: image.jpg (Universal)",
  },
  "jpg-to-webp": {
    fromFmt: "JPG",
    toFmt: "WEBP",
    beforeBadge: "Source: image.jpg (1.9 MB)",
    afterBadge: "Converted: image.webp (410 KB · -78%)",
  },
  "heic-to-jpg": {
    fromFmt: "HEIC",
    toFmt: "JPG",
    beforeBadge: "Source: IMG_4021.HEIC (iPhone)",
    afterBadge: "Converted: IMG_4021.JPG (Universal)",
  },
  "svg-to-png": {
    fromFmt: "SVG",
    toFmt: "PNG",
    beforeBadge: "Source: vector.svg (Vector)",
    afterBadge: "Rendered: graphic@2x.png (1024 px)",
  },
};

function getDemoConfig(slug: string): DemoConfig {
  if (slug === "image-background-remover") {
    return {
      beforeLabel: "Original Background",
      afterLabel: "Transparent Cutout",
      caption:
        "Drag or swipe to compare the original photo with the isolated transparent cutout.",
      mode: "cutout",
    };
  }
  if (slug === "screenshot-editor") {
    return {
      beforeLabel: "Raw Screenshot",
      afterLabel: "Edited & Redacted",
      caption:
        "Drag or swipe to compare the original screenshot with edited text, arrows, and blurred details.",
      mode: "screenshot",
    };
  }
  if (slug === "image-cropper") {
    return {
      beforeLabel: "Uncropped Original",
      afterLabel: "Cropped 1:1 Result",
      caption:
        "Drag or swipe to compare the uncropped photo with the cleanly framed 1:1 crop result.",
      mode: "crop",
    };
  }
  if (slug === "image-resizer") {
    return {
      beforeLabel: "4000 × 3000 px",
      afterLabel: "Resized 1080 × 1080",
      caption:
        "Drag or swipe to compare the full-size source with the resized target dimensions.",
      mode: "resize",
    };
  }
  if (slug === "passport-photo-maker") {
    return {
      beforeLabel: "Raw Portrait",
      afterLabel: "Passport 35×45 mm",
      caption:
        "Drag or swipe to compare the raw portrait with the aligned passport-size cutout.",
      mode: "passport",
    };
  }
  if (slug === "unblur-image") {
    return {
      beforeLabel: "Soft / Blurry",
      afterLabel: "Crisp & Clear",
      caption:
        "Drag or swipe to see how edge sharpening and clarity restore soft details.",
      mode: "sharpen",
    };
  }
  if (slug === "image-upscaler") {
    return {
      beforeLabel: "Low-Res 480p",
      afterLabel: "Upscaled 4K HD",
      caption:
        "Drag or swipe to compare the low-resolution input with the 4× upscaled crisp output.",
      mode: "upscale",
    };
  }
  if (slug === "blur-image") {
    return {
      beforeLabel: "Original Sharp",
      afterLabel: "Blurred Output",
      caption:
        "Drag or swipe to preview smooth Gaussian blur applied to the image.",
      mode: "blur",
    };
  }
  if (slug === "image-to-base64") {
    return {
      beforeLabel: "Source Image",
      afterLabel: "Base64 Data URI",
      caption:
        "Drag or swipe to compare the source image with its ready-to-embed Base64 Data URI.",
      mode: "base64",
    };
  }
  if (slug === "image-to-text") {
    return {
      beforeLabel: "Source Image",
      afterLabel: "Extracted Text",
      caption:
        "Drag or swipe to compare the source photo with extracted OCR text output.",
      mode: "ocr",
    };
  }
  if (slug === "image-color-picker") {
    return {
      beforeLabel: "Source Photo",
      afterLabel: "Sampled Palette",
      caption:
        "Drag or swipe to preview sampled HEX color swatches from the image.",
      mode: "palette",
    };
  }
  const conv = FORMAT_CONVERTER_CONFIGS[slug];
  if (conv) {
    return {
      beforeLabel: `${conv.fromFmt} Source`,
      afterLabel: `${conv.toFmt} Output`,
      caption: `Drag or swipe to compare the original ${conv.fromFmt} input with the converted ${conv.toFmt} file.`,
      mode: "convert",
      ...conv,
    };
  }
  return {
    beforeLabel: "Original (2.4 MB)",
    afterLabel: "Compressed (340 KB)",
    caption:
      "Drag or swipe to compare image quality before and after browser-side compression.",
    mode: "compress",
  };
}

function DemoLayer({
  variant,
  demo,
}: {
  variant: "before" | "after";
  demo: DemoConfig;
}) {
  const mode = demo.mode;
  const isBefore = variant === "before";
  const isCutoutAfter = (mode === "cutout" || mode === "passport") && !isBefore;
  const isBlurred =
    ((mode === "sharpen" || mode === "upscale") && isBefore) ||
    (mode === "blur" && !isBefore);
  const isCropBefore = mode === "crop" && isBefore;
  const isResizeAfter = mode === "resize" && !isBefore;

  if (mode === "screenshot") {
    return (
      <div
        className={`relative flex h-full w-full items-center justify-center p-6 ${
          isBefore ? "bg-[#f3f2ee]" : "bg-[#ffffff]"
        }`}
      >
        <div className="w-full max-w-md rounded-2xl border border-[#dedad2] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-[#ece9e2] pb-2.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#111111]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#111111]/35" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#111111]/15" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">
              {isBefore ? "Original Screenshot" : "Edited Screenshot"}
            </span>
          </div>
          <div className="mt-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <span
                className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
                  isBefore
                    ? "bg-[#ecebe6] text-[#111111]"
                    : "bg-[#111111] text-white"
                }`}
              >
                {isBefore ? "How are you?" : "Ready to launch!"}
              </span>
              {!isBefore && (
                <span className="text-base font-bold text-[#111111]">&larr;</span>
              )}
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#f3f2ee] px-3 py-1.5 text-xs text-[#333333]">
              <span>Email:</span>
              <span
                className={
                  isBefore
                    ? "font-mono text-[#111111]"
                    : "rounded bg-[#111111]/25 px-1.5 text-transparent select-none blur-[3px]"
                }
              >
                alex@example.com
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      style={
        mode === "cutout" && !isBefore
          ? {
              backgroundImage:
                "linear-gradient(45deg, #eceee9 25%, transparent 25%), linear-gradient(-45deg, #eceee9 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #eceee9 75%), linear-gradient(-45deg, transparent 75%, #eceee9 75%)",
              backgroundSize: "20px 20px",
              backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0px",
              backgroundColor: "#ffffff",
            }
          : mode === "passport" && !isBefore
            ? { backgroundColor: "#ffffff" }
            : isCropBefore || isResizeAfter
              ? { backgroundColor: "#f3efe9" }
              : { backgroundColor: "#141414" }
      }
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={isCutoutAfter ? "/samples/demo-cutout.webp" : "/samples/demo-before.webp"}
        alt={`${variant} sample preview`}
        draggable={false}
        className={`h-full w-full select-none transition-none ${
          isCropBefore
            ? "object-contain p-4 opacity-80"
            : isResizeAfter
              ? "object-contain p-8"
              : isCutoutAfter
                ? "object-cover object-[50%_18%]"
                : "object-cover object-[50%_22%]"
        } ${isBlurred ? "blur-[5px] scale-[1.02]" : ""} ${
          (mode === "sharpen" || mode === "upscale" || mode === "crop" || mode === "compress" || mode === "convert") && !isBefore
            ? "contrast-105 saturate-105"
            : ""
        }`}
      />

      {mode === "upscale" && (
        <span
          className={`absolute bottom-3 px-2.5 py-1 rounded-md text-[11px] font-semibold text-white ${
            isBefore ? "left-3 bg-[#111111]/85" : "right-3 bg-[#52664D]/95"
          }`}
        >
          {isBefore ? "480p Input" : "4K Upscaled (4× HD)"}
        </span>
      )}

      {mode === "base64" && !isBefore && (
        <div className="absolute bottom-3 left-3 right-3 max-w-md rounded-lg border border-[#111111]/20 bg-[#111111]/92 p-3 text-left text-white shadow-md">
          <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-white/65">
            Base64 Data URI Output
          </p>
          <p className="mt-1 truncate font-mono text-xs text-emerald-300">
            data:image/webp;base64,UklGRiQAAABXRUJQVlA4IBgAAAAwAQCdASoB...
          </p>
        </div>
      )}

      {mode === "convert" && (
        <span
          className={`absolute bottom-3 px-2.5 py-1 rounded-md text-[11px] font-semibold text-white ${
            isBefore ? "left-3 bg-[#111111]/85" : "right-3 bg-[#52664D]/95"
          }`}
        >
          {isBefore ? demo.beforeBadge : demo.afterBadge}
        </span>
      )}

      {isCropBefore && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[22%] inset-y-[14%] rounded-lg border-2 border-dashed border-[#111111] shadow-[0_0_0_9999px_rgba(17,17,17,0.22)]"
        >
          <span className="absolute -top-6 left-0 rounded bg-[#111111] px-2 py-0.5 text-[10px] font-bold text-white">
            Crop Area (1:1)
          </span>
        </div>
      )}

      {mode === "crop" && !isBefore && (
        <span className="absolute bottom-3 right-3 rounded-md bg-[#111111]/90 px-2.5 py-1 text-[11px] font-semibold text-white">
          Cropped: 1080 &times; 1080 (1:1)
        </span>
      )}

      {mode === "resize" && (
        <span
          className={`absolute bottom-3 px-2.5 py-1 rounded-md text-[11px] font-semibold text-white ${
            isBefore ? "left-3 bg-[#111111]/85" : "right-3 bg-[#52664D]/95"
          }`}
        >
          {isBefore ? "Original: 4000 × 3000 px" : "Resized: 1080 × 1080 px"}
        </span>
      )}

      {mode === "passport" && !isBefore && (
        <span className="absolute bottom-3 right-3 rounded-md bg-[#111111]/90 px-2.5 py-1 text-[11px] font-semibold text-white">
          35 &times; 45 mm &bull; Print Ready
        </span>
      )}

      {mode === "ocr" && !isBefore && (
        <div className="absolute bottom-3 left-3 max-w-[230px] rounded-lg border border-[#52664D] bg-white/95 p-3 text-left shadow-sm">
          <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#52664D]">
            Extracted Text
          </p>
          <p className="mt-1 font-mono text-xs text-[#242823]">
            Character Duo — Studio Portrait Ready
          </p>
        </div>
      )}

      {mode === "palette" && !isBefore && (
        <div className="absolute bottom-3 left-3 flex gap-1.5 rounded-lg border border-[#E0E2DC] bg-white/95 p-2 shadow-sm">
          {["#3B4C59", "#9A6238", "#D9A88F", "#141414"].map((hex) => (
            <div key={hex} className="text-center">
              <div
                className="h-6 w-8 rounded border border-[#E0E2DC]"
                style={{ backgroundColor: hex }}
              />
              <span className="mt-0.5 block font-mono text-[9px] text-[#242823]">
                {hex}
              </span>
            </div>
          ))}
        </div>
      )}

      {mode === "compress" && (
        <span
          className={`absolute bottom-3 left-3 rounded-md px-2.5 py-1 text-[11px] font-semibold text-white ${
            isBefore ? "bg-[#242823]/85" : "bg-[#52664D]/95"
          }`}
        >
          {isBefore ? "Original: 2.4 MB PNG" : "Optimized: 340 KB (-85%)"}
        </span>
      )}
    </div>
  );
}

export function ImageBeforeAfterSlider({
  toolSlug,
  toolName,
}: ImageBeforeAfterSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);

  const demo = getDemoConfig(toolSlug);

  function updateFromClientX(clientX: number) {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, Math.round(pct))));
  }

  return (
    <section
      aria-labelledby="before-after-heading"
      className="mt-8 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2
            id="before-after-heading"
            className="text-base sm:text-lg font-semibold text-[var(--text-primary)]"
          >
            Interactive Before &amp; After Preview — {toolName}
          </h2>
          <p className="mt-0.5 text-xs sm:text-sm text-[var(--text-secondary)]">
            {demo.caption}
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          {[
            { label: "Before", val: 0 },
            { label: "50/50", val: 50 },
            { label: "After", val: 100 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setPosition(preset.val)}
              className={`rounded-md px-2.5 py-1.5 font-medium cursor-pointer border transition-colors ${
                position === preset.val
                  ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                  : "border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={containerRef}
        role="slider"
        tabIndex={0}
        aria-label="Before and after image comparison slider"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={position}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setPosition((p) => Math.max(0, p - 5));
          if (e.key === "ArrowRight") setPosition((p) => Math.min(100, p + 5));
        }}
        onPointerDown={(e) => {
          setDragging(true);
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (dragging) updateFromClientX(e.clientX);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        className="relative aspect-[3/2] w-full overflow-hidden rounded-lg border border-[var(--border-default)] bg-[#141414] touch-none select-none cursor-ew-resize"
      >
        {/* After Layer (Full base) */}
        <div className="absolute inset-0">
          <DemoLayer variant="after" demo={demo} />
        </div>

        {/* Before Layer (Clipped by slider position) */}
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <DemoLayer variant="before" demo={demo} />
        </div>

        {/* Top Corner Badges */}
        <span className="pointer-events-none absolute left-3 top-3 rounded-md bg-[#242823]/85 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
          {demo.beforeLabel}
        </span>
        <span className="pointer-events-none absolute right-3 top-3 rounded-md bg-[#52664D]/95 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
          {demo.afterLabel}
        </span>

        {/* Divider Line & Handle */}
        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-sm"
          style={{ left: `${position}%` }}
        >
          <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#111111] text-white shadow-md">
            <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
