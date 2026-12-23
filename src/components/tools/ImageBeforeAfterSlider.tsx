"use client";

import { useId, useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";

interface ImageBeforeAfterSliderProps {
  toolSlug: string;
  toolName: string;
}

interface DemoConfig {
  beforeLabel: string;
  afterLabel: string;
  caption: string;
  mode: "cutout" | "sharpen" | "blur" | "compress" | "ocr" | "palette";
}

function getDemoConfig(slug: string): DemoConfig {
  if (slug === "image-background-remover") {
    return {
      beforeLabel: "Original Background",
      afterLabel: "Transparent Cutout",
      caption: "Drag or swipe to compare the original studio backdrop with an isolated transparent PNG.",
      mode: "cutout",
    };
  }
  if (slug === "unblur-image" || slug === "image-upscaler") {
    return {
      beforeLabel: "Soft / Blurry",
      afterLabel: "Crisp & Clear",
      caption: "Drag or swipe to see how edge sharpening and clarity enhance soft details.",
      mode: "sharpen",
    };
  }
  if (slug === "blur-image") {
    return {
      beforeLabel: "Original Sharp",
      afterLabel: "Blurred Output",
      caption: "Drag or swipe to preview smooth Gaussian blur applied for privacy or depth.",
      mode: "blur",
    };
  }
  if (slug === "image-to-text") {
    return {
      beforeLabel: "Scanned Card",
      afterLabel: "Extracted Text",
      caption: "Drag or swipe to compare a document photo with extracted editable text.",
      mode: "ocr",
    };
  }
  if (slug === "image-color-picker") {
    return {
      beforeLabel: "Source Artwork",
      afterLabel: "Color Palette",
      caption: "Drag or swipe to preview sampled HEX and RGB color swatches.",
      mode: "palette",
    };
  }
  return {
    beforeLabel: "Original (2.4 MB)",
    afterLabel: "Optimized (340 KB)",
    caption: "Drag or swipe to compare visual quality before and after browser-side optimization.",
    mode: "compress",
  };
}

function DemoArtwork({
  variant,
  mode,
}: {
  variant: "before" | "after";
  mode: DemoConfig["mode"];
}) {
  const filterId = useId();
  const isBefore = variant === "before";

  const showBlur =
    (mode === "sharpen" && isBefore) || (mode === "blur" && !isBefore);

  const isCutoutAfter = mode === "cutout" && !isBefore;

  return (
    <svg
      viewBox="0 0 800 440"
      className="h-full w-full select-none"
      role="img"
      aria-label={`${variant} preview`}
    >
      <defs>
        <linearGradient id={`${filterId}-sky`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EEF2EC" />
          <stop offset="55%" stopColor="#DCE4D7" />
          <stop offset="100%" stopColor="#C4D0BC" />
        </linearGradient>
        <linearGradient id={`${filterId}-hill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#52664D" />
          <stop offset="100%" stopColor="#354431" />
        </linearGradient>
        <pattern
          id={`${filterId}-checker`}
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <rect width="24" height="24" fill="#FFFFFF" />
          <rect width="12" height="12" fill="#ECEEE9" />
          <rect x="12" y="12" width="12" height="12" fill="#ECEEE9" />
        </pattern>
        <filter id={`${filterId}-softblur`}>
          <feGaussianBlur stdDeviation={mode === "blur" ? "7" : "4.2"} />
        </filter>
      </defs>

      <g filter={showBlur ? `url(#${filterId}-softblur)` : undefined}>
        {/* Background Layer */}
        {isCutoutAfter ? (
          <rect width="800" height="440" fill={`url(#${filterId}-checker)`} />
        ) : (
          <>
            <rect width="800" height="440" fill={`url(#${filterId}-sky)`} />
            <circle cx="620" cy="110" r="56" fill="#FAF6EA" opacity="0.9" />
            <path
              d="M0 320 Q 190 230 390 300 T 800 275 L 800 440 L 0 440 Z"
              fill="#B3C2AB"
              opacity="0.7"
            />
            <path
              d="M0 355 Q 240 285 480 340 T 800 320 L 800 440 L 0 440 Z"
              fill={`url(#${filterId}-hill)`}
              opacity="0.35"
            />
          </>
        )}

        {/* Foreground Subject: Stylized Ceramic & Botanical Studio Vase */}
        <g transform="translate(275, 82)">
          {/* Shadow on ground when not cutout */}
          {!isCutoutAfter && (
            <ellipse cx="125" cy="296" rx="84" ry="14" fill="#242823" opacity="0.16" />
          )}

          {/* Botanical Leaves */}
          <path
            d="M125 142 C 85 95, 58 60, 74 28 C 102 44, 122 86, 125 142 Z"
            fill="#52664D"
          />
          <path
            d="M125 142 C 165 92, 198 58, 178 24 C 148 44, 130 86, 125 142 Z"
            fill="#667D60"
          />
          <path
            d="M125 142 C 118 78, 114 34, 128 8 C 142 36, 136 80, 125 142 Z"
            fill="#42533E"
          />

          {/* Vase Body */}
          <path
            d="M92 140 L158 140 L176 238 C180 268, 158 292, 125 292 C92 292, 70 268, 74 238 Z"
            fill="#FFFFFF"
            stroke="#242823"
            strokeWidth="3"
          />
          {/* Accent Band */}
          <path
            d="M81 206 L169 206 L173 228 L77 228 Z"
            fill="#52664D"
            opacity="0.9"
          />
          {/* Crisp Studio Highlights */}
          <path
            d="M96 154 L88 242"
            stroke="#E0E2DC"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>

        {/* Tool-specific overlays on After */}
        {mode === "ocr" && !isBefore && (
          <g transform="translate(46, 260)">
            <rect
              width="250"
              height="128"
              rx="10"
              fill="#FFFFFF"
              stroke="#52664D"
              strokeWidth="2"
            />
            <text x="18" y="32" fontSize="13" fontWeight="700" fill="#52664D" fontFamily="monospace">
              EXTRACTED TEXT
            </text>
            <text x="18" y="58" fontSize="13" fill="#242823" fontFamily="monospace">
              Studio Botanical Vase
            </text>
            <text x="18" y="80" fontSize="12" fill="#62675F" fontFamily="monospace">
              Edition: 2026 Sage
            </text>
            <text x="18" y="102" fontSize="12" fill="#62675F" fontFamily="monospace">
              Status: Ready to copy
            </text>
          </g>
        )}

        {mode === "palette" && !isBefore && (
          <g transform="translate(46, 286)">
            <rect width="265" height="96" rx="10" fill="#FFFFFF" stroke="#E0E2DC" strokeWidth="2" />
            {[
              { color: "#52664D", label: "#52664D", x: 16 },
              { color: "#FAFAF7", label: "#FAFAF7", x: 78 },
              { color: "#242823", label: "#242823", x: 140 },
              { color: "#C4D0BC", label: "#C4D0BC", x: 202 },
            ].map((sw) => (
              <g key={sw.label} transform={`translate(${sw.x}, 16)`}>
                <rect
                  width="48"
                  height="42"
                  rx="6"
                  fill={sw.color}
                  stroke="#E0E2DC"
                  strokeWidth="1.5"
                />
                <text x="24" y="72" textAnchor="middle" fontSize="10" fill="#242823" fontFamily="monospace">
                  {sw.label}
                </text>
              </g>
            ))}
          </g>
        )}

        {mode === "compress" && (
          <g transform="translate(24, 376)">
            <rect
              width={isBefore ? "188" : "196"}
              height="38"
              rx="8"
              fill={isBefore ? "#242823" : "#52664D"}
              opacity="0.92"
            />
            <text x="14" y="24" fontSize="13" fontWeight="600" fill="#FFFFFF" fontFamily="sans-serif">
              {isBefore ? "Original: 2.4 MB PNG" : "Optimized: 340 KB (-85%)"}
            </text>
          </g>
        )}
      </g>
    </svg>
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
        className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] touch-none select-none cursor-ew-resize"
      >
        {/* After Layer (Full base) */}
        <div className="absolute inset-0">
          <DemoArtwork variant="after" mode={demo.mode} />
        </div>

        {/* Before Layer (Clipped by slider position) */}
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <DemoArtwork variant="before" mode={demo.mode} />
        </div>

        {/* Top Corner Badges */}
        <span className="pointer-events-none absolute left-3 top-3 rounded-md bg-[#242823]/80 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
          {demo.beforeLabel}
        </span>
        <span className="pointer-events-none absolute right-3 top-3 rounded-md bg-[#52664D]/90 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
          {demo.afterLabel}
        </span>

        {/* Divider Line & Handle */}
        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-sm"
          style={{ left: `${position}%` }}
        >
          <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#52664D] text-white shadow-md">
            <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
