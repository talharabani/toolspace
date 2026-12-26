"use client";

import type { CategoryId, ToolIconName } from "@/types/tools";

interface ToolPosterProps {
  id: string;
  name: string;
  category: CategoryId;
  categoryName: string;
  icon: ToolIconName;
}

const DIRECT_PHOTO_POSTERS: Record<
  string,
  { src: string; objectPos?: string; badge: string; darkText?: boolean }
> = {
  "image-compressor": {
    src: "/images/showcase/image-compress-bento.webp",
    badge: "IMAGE COMPRESSOR",
    darkText: true,
  },
  "image-background-remover": {
    src: "/images/showcase/bg-boy-original.webp",
    objectPos: "object-[50%_70%]",
    badge: "BG REMOVER",
  },
  "unblur-image": {
    src: "/images/showcase/unblur-boy.webp",
    objectPos: "object-[50%_30%]",
    badge: "UNBLUR & SHARPEN",
  },
  promptcraft: {
    src: "/images/showcase/bento-promptcraft.webp",
    badge: "PROMPTCRAFT AI",
    darkText: true,
  },
  "youtube-channel-analyzer": {
    src: "/images/showcase/bento-youtube.webp",
    badge: "YOUTUBE ANALYZER",
  },
  "song-identifier": {
    src: "/images/showcase/bento-song.webp",
    badge: "SONG IDENTIFIER",
  },
  "compress-pdf": {
    src: "/images/showcase/bento-pdf.webp",
    badge: "COMPRESS PDF",
    darkText: true,
  },
  "currency-converter": {
    src: "/images/showcase/bento-currency.webp",
    badge: "CURRENCY",
    darkText: true,
  },
  "email-list-verifier": {
    src: "/images/showcase/bento-email.webp",
    badge: "EMAIL VERIFIER",
    darkText: true,
  },
  "video-noise-cancellation": {
    src: "/images/showcase/bento-noise.webp",
    badge: "NOISE REMOVAL",
    darkText: true,
  },
  "reel-analyzer-auto-dm": {
    src: "/images/showcase/bento-reel.webp",
    badge: "REEL & AUTO DM",
    darkText: true,
  },
  "screenshot-editor": {
    src: "/images/showcase/cta-ribbon.webp",
    badge: "SCREENSHOT EDITOR",
    darkText: true,
  },
};

function extractFormatPair(name: string): [string, string] | null {
  const m = name.match(/\b([A-Za-z0-9]{2,5})\s+to\s+([A-Za-z0-9]{2,5})\b/i);
  if (!m) return null;
  return [m[1].toUpperCase(), m[2].toUpperCase()];
}

function renderCustomToolScene(tool: ToolPosterProps) {
  const id = tool.id;
  const name = tool.name;
  const formatPair = extractFormatPair(name);

  // 1. Platform Downloaders
  if (id.includes("pinterest")) {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-between bg-gradient-to-br from-[#BD081C] via-[#E60023] to-[#8F0615] p-5 text-white">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/85">
          PINTEREST
        </span>
        <div className="flex flex-col items-center gap-2.5">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white/15 shadow-lg ring-1 ring-white/25">
            <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
              <path
                d="M32 14c-9.9 0-17 7.1-17 15.8 0 6.1 3.5 11.4 8.7 13.5-.1-1.1-.2-2.9 0-4.1.2-1.1 1.5-6.5 1.5-6.5s-.4-.8-.4-1.9c0-1.8 1-3.1 2.3-3.1 1.1 0 1.6.8 1.6 1.8 0 1.1-.7 2.8-1.1 4.3-.3 1.3.6 2.3 1.9 2.3 2.3 0 4.1-2.4 4.1-5.9 0-3.1-2.2-5.3-5.4-5.3-3.7 0-5.8 2.8-5.8 5.6 0 1.1.4 2.3 1 3 .1.1.1.2.1.4-.1.4-.3 1.3-.4 1.5-.1.2-.2.3-.5.2-1.7-.8-2.8-3.3-2.8-5.3 0-4.3 3.1-8.3 9-8.3 4.7 0 8.4 3.4 8.4 7.9 0 4.7-3 8.5-7.1 8.5-1.4 0-2.7-.7-3.1-1.6l-.9 3.3c-.3 1.2-1.1 2.7-1.7 3.6 1.3.4 2.6.6 4 .6 9.9 0 17-7.1 17-16.1C49 21.1 41.9 14 32 14z"
                fill="#FFFFFF"
              />
            </svg>
          </div>
          <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[9px] font-bold tracking-wider">
            HD MP4 DOWNLOAD
          </span>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/90 line-clamp-1">
          {name}
        </span>
      </div>
    );
  }

  if (id.includes("tiktok")) {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-between bg-gradient-to-br from-[#0F0F14] via-[#161823] to-[#08080A] p-5 text-white">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#25F4EE]">
          TIKTOK
        </span>
        <div className="flex flex-col items-center gap-2.5">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white/[0.07] shadow-lg ring-1 ring-white/15">
            <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
              <path
                d="M42.5 23.2c-2.8-.6-5-2.5-5.7-5.2h-4.6v19.8c0 2.5-2 4.5-4.5 4.5s-4.5-2-4.5-4.5 2-4.5 4.5-4.5c.5 0 .9.1 1.4.2v-4.7c-.5-.1-.9-.1-1.4-.1-5.1 0-9.2 4.1-9.2 9.2s4.1 9.2 9.2 9.2 9.2-4.1 9.2-9.2V27.1c2 1.4 4.4 2.2 7 2.2v-4.7c-.5 0-1-.1-1.4-.4z"
                fill="#25F4EE"
                transform="translate(-1.5,-1)"
              />
              <path
                d="M42.5 23.2c-2.8-.6-5-2.5-5.7-5.2h-4.6v19.8c0 2.5-2 4.5-4.5 4.5s-4.5-2-4.5-4.5 2-4.5 4.5-4.5c.5 0 .9.1 1.4.2v-4.7c-.5-.1-.9-.1-1.4-.1-5.1 0-9.2 4.1-9.2 9.2s4.1 9.2 9.2 9.2 9.2-4.1 9.2-9.2V27.1c2 1.4 4.4 2.2 7 2.2v-4.7c-.5 0-1-.1-1.4-.4z"
                fill="#FE2C55"
                transform="translate(1.5,1)"
              />
              <path
                d="M42.5 23.2c-2.8-.6-5-2.5-5.7-5.2h-4.6v19.8c0 2.5-2 4.5-4.5 4.5s-4.5-2-4.5-4.5 2-4.5 4.5-4.5c.5 0 .9.1 1.4.2v-4.7c-.5-.1-.9-.1-1.4-.1-5.1 0-9.2 4.1-9.2 9.2s4.1 9.2 9.2 9.2 9.2-4.1 9.2-9.2V27.1c2 1.4 4.4 2.2 7 2.2v-4.7c-.5 0-1-.1-1.4-.4z"
                fill="#FFFFFF"
              />
            </svg>
          </div>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[9px] font-bold tracking-wider text-white/90">
            REEL &amp; MP4 SAVER
          </span>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/85 line-clamp-1">
          {name}
        </span>
      </div>
    );
  }

  if (id.includes("instagram")) {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-between bg-gradient-to-br from-[#833AB4] via-[#E1306C] to-[#F77737] p-5 text-white">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/85">
          INSTAGRAM
        </span>
        <div className="flex flex-col items-center gap-2.5">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white/15 shadow-lg ring-1 ring-white/25">
            <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
              <rect
                x="14"
                y="14"
                width="36"
                height="36"
                rx="10"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="4"
              />
              <circle cx="32" cy="32" r="8.5" fill="none" stroke="#FFFFFF" strokeWidth="4" />
              <circle cx="42.5" cy="21.5" r="2.5" fill="#FFFFFF" />
            </svg>
          </div>
          <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[9px] font-bold tracking-wider">
            REELS &amp; STORIES
          </span>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/90 line-clamp-1">
          {name}
        </span>
      </div>
    );
  }

  if (id.includes("youtube")) {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-between bg-gradient-to-br from-[#990000] via-[#CC0000] to-[#6B0000] p-5 text-white">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/85">
          YOUTUBE
        </span>
        <div className="flex flex-col items-center gap-2.5">
          <div className="flex h-16 w-24 items-center justify-center rounded-2xl bg-white/18 shadow-lg ring-1 ring-white/25">
            <svg viewBox="0 0 64 44" className="h-10 w-14" aria-hidden="true">
              <polygon points="25,12 44,22 25,32" fill="#FFFFFF" />
            </svg>
          </div>
          <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[9px] font-bold tracking-wider">
            VIDEO &amp; STATS
          </span>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/90 line-clamp-1">
          {name}
        </span>
      </div>
    );
  }

  // 2. PowerPoint / Word / Excel / Format Conversions (PNG to JPG, PPTX to PDF, etc.)
  if (formatPair) {
    const [fromFmt, toFmt] = formatPair;
    const isPpt = fromFmt.includes("PPT") || toFmt.includes("PPT") || id.includes("powerpoint");
    const isExcel = fromFmt.includes("XLS") || fromFmt.includes("CSV") || toFmt.includes("XLS");
    const isWord = fromFmt.includes("DOC") || fromFmt.includes("WORD") || toFmt.includes("WORD");
    const isPdf = fromFmt === "PDF" || toFmt === "PDF";

    const bgGrad = isPpt
      ? "from-[#FBE5D8] via-[#F5CBB5] to-[#E9AC8C] text-[#1E1410]"
      : isExcel
        ? "from-[#E5EFE4] via-[#CFE2CE] to-[#B4CEB3] text-[#121F12]"
        : isWord
          ? "from-[#E6ECF7] via-[#CFDDF2] to-[#B3C8EA] text-[#0F172A]"
          : isPdf
            ? "from-[#F8E4E1] via-[#EFCBC6] to-[#E2ADA6] text-[#1E1211]"
            : "from-[#F7E5D7] via-[#F0D2BA] to-[#E4B896] text-[#1E1410]";

    const fromBadgeColor = isPpt
      ? "bg-[#D24726] text-white"
      : isExcel
        ? "bg-[#1D6F42] text-white"
        : isWord
          ? "bg-[#2B579A] text-white"
          : "bg-[#111111] text-white";

    const toBadgeColor = toFmt === "PDF" ? "bg-[#B91C1C] text-white" : "bg-[#111111] text-white";

    return (
      <div className={`relative flex h-full w-full flex-col items-center justify-between bg-gradient-to-br ${bgGrad} p-5`}>
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-70">
          {tool.categoryName}
        </span>

        {/* Crisp 2-Card Format Transformation Scene */}
        <div className="relative flex items-center justify-center gap-2.5">
          <div className="flex h-24 w-16 -rotate-6 flex-col justify-between rounded-xl border border-black/10 bg-white p-2.5 shadow-md">
            <span className={`inline-block w-fit rounded px-1.5 py-0.5 text-[9px] font-extrabold ${fromBadgeColor}`}>
              {fromFmt.slice(0, 4)}
            </span>
            <div className="space-y-1">
              {isPpt ? (
                <div className="grid grid-cols-2 gap-1">
                  <div className="h-5 rounded bg-[#F5CBB5]" />
                  <div className="h-5 rounded bg-[#111111]/15" />
                </div>
              ) : (
                <>
                  <div className="h-1.5 w-full rounded bg-black/15" />
                  <div className="h-1.5 w-4/5 rounded bg-black/10" />
                  <div className="h-1.5 w-3/5 rounded bg-black/10" />
                </>
              )}
            </div>
          </div>

          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#111111] text-xs font-bold text-white shadow">
            &rarr;
          </span>

          <div className="flex h-24 w-16 rotate-6 flex-col justify-between rounded-xl border border-black/10 bg-white p-2.5 shadow-lg">
            <span className={`inline-block w-fit rounded px-1.5 py-0.5 text-[9px] font-extrabold ${toBadgeColor}`}>
              {toFmt.slice(0, 4)}
            </span>
            <div className="space-y-1">
              <div className="h-1.5 w-full rounded bg-black/15" />
              <div className="h-1.5 w-5/6 rounded bg-black/10" />
              <div className="h-4 w-full rounded bg-black/8" />
            </div>
          </div>
        </div>

        <span className="text-[10px] font-bold uppercase tracking-[0.14em] opacity-85 line-clamp-1 text-center">
          {name}
        </span>
      </div>
    );
  }

  // 3. Image Resizer / Cropper / Rotate
  if (id.includes("resiz") || id.includes("crop") || id.includes("rotate") || id.includes("flip")) {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-between bg-gradient-to-br from-[#FBE7D6] via-[#F2CFAF] to-[#E3B288] p-5 text-[#1E140E]">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-70">
          IMAGE STUDIO
        </span>

        {/* Crisp Resize Frame with Corner Handles */}
        <div className="relative flex h-28 w-36 items-center justify-center rounded-xl border-2 border-dashed border-[#111111]/45 bg-white/40 p-2">
          <span className="absolute -left-1.5 -top-1.5 h-3 w-3 rounded-sm bg-[#111111]" />
          <span className="absolute -right-1.5 -top-1.5 h-3 w-3 rounded-sm bg-[#111111]" />
          <span className="absolute -bottom-1.5 -left-1.5 h-3 w-3 rounded-sm bg-[#111111]" />
          <span className="absolute -bottom-1.5 -right-1.5 h-3 w-3 rounded-sm bg-[#111111]" />
          <div className="flex h-full w-full flex-col items-center justify-center rounded-lg bg-gradient-to-tr from-[#E8A889] to-[#F7D5B8] shadow-sm">
            <span className="rounded-md bg-[#111111] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
              1080 &times; 1080
            </span>
          </div>
        </div>

        <span className="text-[10px] font-bold uppercase tracking-[0.14em] opacity-85 line-clamp-1 text-center">
          {name}
        </span>
      </div>
    );
  }

  // 4. Watermark Remover
  if (id.includes("watermark")) {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-between bg-gradient-to-br from-[#F7DCD2] via-[#EDBFB0] to-[#DF9E8A] p-5 text-[#1E1412]">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-70">
          CLEANUP STUDIO
        </span>

        <div className="relative flex h-28 w-36 overflow-hidden rounded-xl border border-black/10 bg-white shadow-md">
          <div className="flex w-1/2 items-center justify-center bg-[#f1f1ef] text-[9px] font-bold tracking-widest text-black/35 -rotate-12">
            SAMPLE
          </div>
          <div className="flex w-1/2 items-center justify-center bg-gradient-to-br from-[#F7C5A8] to-[#E8A889]">
            <span className="rounded-full bg-[#111111] px-2 py-0.5 text-[9px] font-bold text-white">
              CLEAN
            </span>
          </div>
          <div className="absolute inset-y-0 left-1/2 w-0.5 bg-[#111111]" />
        </div>

        <span className="text-[10px] font-bold uppercase tracking-[0.14em] opacity-85 line-clamp-1 text-center">
          {name}
        </span>
      </div>
    );
  }

  // 5. Split PDF / Merge PDF / Other PDF Tools
  if (tool.category === "pdf" || tool.category === "documents") {
    const isSplit = id.includes("split");
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-between bg-gradient-to-br from-[#FAF0EC] via-[#F0DCD5] to-[#E2C2B8] p-5 text-[#1E1412]">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-70">
          {tool.category === "pdf" ? "PDF SUITE" : "DOCUMENTS"}
        </span>

        {isSplit ? (
          <div className="flex items-center gap-2">
            <div className="flex h-24 w-14 flex-col justify-between rounded-lg border border-black/10 bg-white p-2 shadow-md">
              <span className="rounded bg-[#B91C1C] px-1 py-0.5 text-[8px] font-bold text-white w-fit">
                P.1
              </span>
              <div className="space-y-1">
                <div className="h-1.5 w-full rounded bg-black/15" />
                <div className="h-1.5 w-3/4 rounded bg-black/10" />
              </div>
            </div>
            <div className="h-20 border-l-2 border-dashed border-[#111111]/60" />
            <div className="flex h-24 w-14 flex-col justify-between rounded-lg border border-black/10 bg-white p-2 shadow-md">
              <span className="rounded bg-[#111111] px-1 py-0.5 text-[8px] font-bold text-white w-fit">
                P.2
              </span>
              <div className="space-y-1">
                <div className="h-1.5 w-full rounded bg-black/15" />
                <div className="h-1.5 w-2/3 rounded bg-black/10" />
              </div>
            </div>
          </div>
        ) : (
          <div className="relative flex h-24 w-24 items-center justify-center">
            <div className="absolute -left-1 top-1 h-22 w-16 -rotate-6 rounded-lg border border-black/10 bg-white/75 shadow-sm" />
            <div className="relative flex h-24 w-18 flex-col justify-between rounded-lg border border-black/10 bg-white p-2.5 shadow-md">
              <span className="rounded bg-[#B91C1C] px-1.5 py-0.5 text-[9px] font-extrabold text-white w-fit">
                {tool.category === "pdf" ? "PDF" : "DOC"}
              </span>
              <div className="space-y-1.5">
                <div className="h-1.5 w-full rounded bg-black/15" />
                <div className="h-1.5 w-4/5 rounded bg-black/10" />
                <div className="h-1.5 w-3/5 rounded bg-black/10" />
              </div>
            </div>
          </div>
        )}

        <span className="text-[10px] font-bold uppercase tracking-[0.14em] opacity-85 line-clamp-1 text-center">
          {name}
        </span>
      </div>
    );
  }

  // 6. Calculators (Age, Percentage, BMI, Zakat, Gold, Bill, etc.)
  if (tool.category === "calculators") {
    const bigStat = id.includes("age")
      ? "24 YRS"
      : id.includes("percentage")
        ? "75%"
        : id.includes("bmi")
          ? "22.4"
          : id.includes("gold") || id.includes("zakat")
            ? "2.5%"
            : id.includes("discount")
              ? "-40%"
              : "100%";

    return (
      <div className="relative flex h-full w-full flex-col items-center justify-between bg-gradient-to-br from-[#EFECE2] via-[#E1DAC7] to-[#CFC4AA] p-5 text-[#181611]">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-70">
          CALCULATOR
        </span>

        <div className="flex w-36 flex-col gap-2 rounded-2xl border border-black/10 bg-white p-3.5 shadow-md">
          <div className="flex items-center justify-between text-[9px] font-bold text-black/45">
            <span>RESULT</span>
            <span className="h-2 w-2 rounded-full bg-[#111111]" />
          </div>
          <div className="text-center font-mono text-2xl font-black tracking-tight text-[#111111]">
            {bigStat}
          </div>
          <div className="grid grid-cols-3 gap-1 pt-0.5">
            <span className="h-2 rounded bg-[#f1f1ef]" />
            <span className="h-2 rounded bg-[#f1f1ef]" />
            <span className="h-2 rounded bg-[#111111]" />
          </div>
        </div>

        <span className="text-[10px] font-bold uppercase tracking-[0.14em] opacity-85 line-clamp-1 text-center">
          {name}
        </span>
      </div>
    );
  }

  // 7. Unit & Currency Converters
  if (tool.category === "unit-converters" || tool.category === "currency-converters") {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-between bg-gradient-to-br from-[#E6DDD3] via-[#D8C8B8] to-[#C4AE98] p-5 text-[#1C1611]">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-70">
          CONVERTER
        </span>

        <div className="flex flex-col items-center gap-2 rounded-2xl border border-black/10 bg-white p-3.5 shadow-md w-36">
          <div className="flex w-full items-center justify-between font-mono text-xs font-bold text-[#111111]">
            <span className="rounded bg-[#f1f1ef] px-2 py-1">1.0</span>
            <span>&rarr;</span>
            <span className="rounded bg-[#111111] px-2 py-1 text-white">272</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#f1f1ef]">
            <div className="h-full w-2/3 rounded-full bg-[#C89B7B]" />
          </div>
        </div>

        <span className="text-[10px] font-bold uppercase tracking-[0.14em] opacity-85 line-clamp-1 text-center">
          {name}
        </span>
      </div>
    );
  }

  // 8. Audio & Video Tools
  if (tool.category === "audio" || tool.category === "video") {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-between bg-gradient-to-br from-[#C89B7B] via-[#B07E5C] to-[#8C5E40] p-5 text-white">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/80">
          {tool.categoryName}
        </span>

        <div className="flex items-end gap-1.5 rounded-2xl bg-black/25 px-4 py-4 shadow-inner ring-1 ring-white/20">
          {[35, 70, 50, 95, 65, 85, 45, 75].map((h, idx) => (
            <span
              key={idx}
              style={{ height: `${Math.round(h * 0.55)}px` }}
              className="w-2 rounded-full bg-white"
            />
          ))}
        </div>

        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/95 line-clamp-1 text-center">
          {name}
        </span>
      </div>
    );
  }

  // 9. Image Tools Fallback (Clean Warm Peach Studio Frame)
  if (tool.category === "images") {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-between bg-gradient-to-br from-[#F7DCD0] via-[#EEC2AF] to-[#E2A58C] p-5 text-[#1E1410]">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-70">
          IMAGE STUDIO
        </span>

        <div className="flex h-24 w-32 flex-col justify-between rounded-2xl border border-black/10 bg-white p-2.5 shadow-md">
          <div className="h-14 w-full rounded-lg bg-gradient-to-tr from-[#E8A889] via-[#F5CBB5] to-[#FBE7D6]" />
          <div className="flex items-center justify-between">
            <span className="h-1.5 w-12 rounded bg-black/15" />
            <span className="rounded bg-[#111111] px-1.5 py-0.5 text-[8px] font-bold text-white">
              HD
            </span>
          </div>
        </div>

        <span className="text-[10px] font-bold uppercase tracking-[0.14em] opacity-85 line-clamp-1 text-center">
          {name}
        </span>
      </div>
    );
  }

  // 10. Developer / SEO / AI / Writing / Productivity / Utilities
  const isDarkEditorial =
    tool.category === "developer" || tool.category === "seo" || tool.category === "productivity";

  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-between p-5 ${
        isDarkEditorial
          ? "bg-gradient-to-br from-[#18181B] via-[#27272A] to-[#111113] text-white"
          : "bg-gradient-to-br from-[#F5EAE0] via-[#EAD7C7] to-[#DCC0AA] text-[#181410]"
      }`}
    >
      <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-70">
        {tool.categoryName}
      </span>

      <div
        className={`flex w-36 flex-col gap-2 rounded-2xl border p-3.5 shadow-md ${
          isDarkEditorial
            ? "border-white/15 bg-white/10"
            : "border-black/10 bg-white"
        }`}
      >
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#E8A889]" />
          <span className="h-2 w-2 rounded-full bg-[#C89B7B]" />
          <span className="h-2 w-2 rounded-full bg-[#8C9A84]" />
        </div>
        <div className="space-y-1.5">
          <div className={`h-2 w-full rounded ${isDarkEditorial ? "bg-white/30" : "bg-black/15"}`} />
          <div className={`h-2 w-4/5 rounded ${isDarkEditorial ? "bg-white/20" : "bg-black/10"}`} />
          <div className={`h-2 w-3/5 rounded ${isDarkEditorial ? "bg-white/20" : "bg-black/10"}`} />
        </div>
      </div>

      <span className="text-[10px] font-bold uppercase tracking-[0.14em] opacity-90 line-clamp-1 text-center">
        {name}
      </span>
    </div>
  );
}

export function ToolPosterArtwork({ tool }: { tool: ToolPosterProps }) {
  const directPhoto = DIRECT_PHOTO_POSTERS[tool.id];

  if (directPhoto) {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={directPhoto.src}
          alt={tool.name}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${
            directPhoto.objectPos ?? "object-center"
          }`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${
            directPhoto.darkText
              ? "bg-gradient-to-t from-white/85 via-transparent to-white/35"
              : "bg-gradient-to-t from-black/75 via-transparent to-black/35"
          }`}
        />
        <span
          className={`relative z-10 text-[10px] font-bold uppercase tracking-[0.18em] ${
            directPhoto.darkText ? "text-[#111111]" : "text-white"
          }`}
        >
          {directPhoto.badge}
        </span>
        <span
          className={`relative z-10 text-[10px] font-bold uppercase tracking-[0.14em] line-clamp-1 text-center ${
            directPhoto.darkText ? "text-[#111111]" : "text-white"
          }`}
        >
          {tool.name}
        </span>
      </div>
    );
  }

  return renderCustomToolScene(tool);
}
