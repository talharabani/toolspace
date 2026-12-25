"use client";

import { ToolIcon } from "@/components/ui/ToolIcon";
import type { CategoryId, ToolIconName } from "@/types/tools";

interface ToolPosterProps {
  id: string;
  name: string;
  category: CategoryId;
  categoryName: string;
  icon: ToolIconName;
}

interface PosterVisualStyle {
  bgClass: string;
  accentColor: string;
  badgeText: string;
  subtitleText: string;
}

function getPosterVisual(tool: ToolPosterProps): PosterVisualStyle {
  const id = tool.id;

  if (id.includes("pinterest")) {
    return {
      bgClass: "bg-gradient-to-br from-[#BD081C] via-[#E60023] to-[#8F0615] text-white",
      accentColor: "#FFFFFF",
      badgeText: "PINTEREST",
      subtitleText: "VIDEO DOWNLOADER",
    };
  }
  if (id.includes("tiktok")) {
    return {
      bgClass: "bg-gradient-to-br from-[#0F0F14] via-[#161823] to-[#08080A] text-white",
      accentColor: "#25F4EE",
      badgeText: "TIKTOK",
      subtitleText: "VIDEO DOWNLOADER",
    };
  }
  if (id.includes("instagram")) {
    return {
      bgClass: "bg-gradient-to-br from-[#833AB4] via-[#E1306C] to-[#F77737] text-white",
      accentColor: "#FFFFFF",
      badgeText: "INSTAGRAM",
      subtitleText: "REELS & VIDEO",
    };
  }
  if (id.includes("youtube-channel")) {
    return {
      bgClass: "bg-gradient-to-br from-[#1A0505] via-[#7A0909] to-[#CC0000] text-white",
      accentColor: "#FFFFFF",
      badgeText: "YOUTUBE STATS",
      subtitleText: "VIEWS & EARNINGS",
    };
  }
  if (id.includes("youtube")) {
    return {
      bgClass: "bg-gradient-to-br from-[#B30000] via-[#FF0000] to-[#7A0000] text-white",
      accentColor: "#FFFFFF",
      badgeText: "YOUTUBE",
      subtitleText: "VIDEO INSPECTOR",
    };
  }
  if (id.includes("song-identifier")) {
    return {
      bgClass: "bg-gradient-to-br from-[#1E1035] via-[#4C1D95] to-[#110822] text-white",
      accentColor: "#C4B5FD",
      badgeText: "AUDIO AI",
      subtitleText: "SONG IDENTIFIER",
    };
  }
  if (id.includes("email-list-verifier")) {
    return {
      bgClass: "bg-gradient-to-br from-[#0B2B26] via-[#134E4A] to-[#071D1A] text-white",
      accentColor: "#5EEAD4",
      badgeText: "CSV + DNS MX",
      subtitleText: "EMAIL VERIFIER",
    };
  }

  switch (tool.category) {
    case "images":
      return {
        bgClass: "bg-gradient-to-br from-[#F4F3EF] via-[#EAE8E1] to-[#DCD9D0] text-[#111111]",
        accentColor: "#111111",
        badgeText: "IMAGE STUDIO",
        subtitleText: tool.name.toUpperCase(),
      };
    case "pdf":
    case "documents":
      return {
        bgClass: "bg-gradient-to-br from-[#FAF6F5] via-[#F2E5E2] to-[#E8D2CD] text-[#1E1412]",
        accentColor: "#9E2A2B",
        badgeText: tool.category === "pdf" ? "PDF SUITE" : "DOCUMENTS",
        subtitleText: tool.name.toUpperCase(),
      };
    case "video":
    case "audio":
      return {
        bgClass: "bg-gradient-to-br from-[#141418] via-[#22222A] to-[#0B0B0E] text-white",
        accentColor: "#FFFFFF",
        badgeText: tool.categoryName.toUpperCase(),
        subtitleText: tool.name.toUpperCase(),
      };
    case "ai":
    case "writing":
    case "text":
      return {
        bgClass: "bg-gradient-to-br from-[#EEF2F6] via-[#DFE7F0] to-[#CBD8E6] text-[#0F172A]",
        accentColor: "#1E293B",
        badgeText: tool.categoryName.toUpperCase(),
        subtitleText: tool.name.toUpperCase(),
      };
    case "calculators":
    case "unit-converters":
    case "currency-converters":
      return {
        bgClass: "bg-gradient-to-br from-[#F2F5F0] via-[#E4EBE0] to-[#D2DFCC] text-[#142012]",
        accentColor: "#243B20",
        badgeText: tool.categoryName.toUpperCase(),
        subtitleText: tool.name.toUpperCase(),
      };
    case "developer":
    case "seo":
    case "productivity":
      return {
        bgClass: "bg-gradient-to-br from-[#111315] via-[#1B1F24] to-[#0C0E10] text-white",
        accentColor: "#E2E8F0",
        badgeText: tool.categoryName.toUpperCase(),
        subtitleText: tool.name.toUpperCase(),
      };
    default:
      return {
        bgClass: "bg-gradient-to-br from-[#FAF8F5] via-[#EFECE6] to-[#E2DDD4] text-[#111111]",
        accentColor: "#111111",
        badgeText: tool.categoryName.toUpperCase(),
        subtitleText: tool.name.toUpperCase(),
      };
  }
}

function renderPlatformEmblem(id: string, icon: ToolIconName) {
  if (id.includes("pinterest")) {
    return (
      <svg viewBox="0 0 64 64" className="h-16 w-16 drop-shadow-md" aria-hidden="true">
        <circle cx="32" cy="32" r="28" fill="rgba(255,255,255,0.18)" />
        <path
          d="M32 14c-9.9 0-17 7.1-17 15.8 0 6.1 3.5 11.4 8.7 13.5-.1-1.1-.2-2.9 0-4.1.2-1.1 1.5-6.5 1.5-6.5s-.4-.8-.4-1.9c0-1.8 1-3.1 2.3-3.1 1.1 0 1.6.8 1.6 1.8 0 1.1-.7 2.8-1.1 4.3-.3 1.3.6 2.3 1.9 2.3 2.3 0 4.1-2.4 4.1-5.9 0-3.1-2.2-5.3-5.4-5.3-3.7 0-5.8 2.8-5.8 5.6 0 1.1.4 2.3 1 3 .1.1.1.2.1.4-.1.4-.3 1.3-.4 1.5-.1.2-.2.3-.5.2-1.7-.8-2.8-3.3-2.8-5.3 0-4.3 3.1-8.3 9-8.3 4.7 0 8.4 3.4 8.4 7.9 0 4.7-3 8.5-7.1 8.5-1.4 0-2.7-.7-3.1-1.6l-.9 3.3c-.3 1.2-1.1 2.7-1.7 3.6 1.3.4 2.6.6 4 .6 9.9 0 17-7.1 17-16.1C49 21.1 41.9 14 32 14z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }
  if (id.includes("tiktok")) {
    return (
      <svg viewBox="0 0 64 64" className="h-16 w-16 drop-shadow-md" aria-hidden="true">
        <circle cx="32" cy="32" r="28" fill="rgba(255,255,255,0.08)" />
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
    );
  }
  if (id.includes("instagram")) {
    return (
      <svg viewBox="0 0 64 64" className="h-16 w-16 drop-shadow-md" aria-hidden="true">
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
    );
  }
  if (id.includes("youtube")) {
    return (
      <svg viewBox="0 0 64 64" className="h-16 w-16 drop-shadow-md" aria-hidden="true">
        <rect x="10" y="18" width="44" height="28" rx="8" fill="rgba(255,255,255,0.22)" />
        <polygon points="28,25 41,32 28,39" fill="#FFFFFF" />
      </svg>
    );
  }

  return (
    <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-current/20 bg-current/[0.08] shadow-inner">
      <ToolIcon name={icon} className="h-10 w-10" />
    </div>
  );
}

function getPosterBackgroundImage(tool: ToolPosterProps): string {
  const id = tool.id;
  if (id.includes("background-remover") || id.includes("unblur") || id.includes("screenshot") || tool.category === "images") {
    return id.includes("background-remover")
      ? "/samples/demo-before.jpg"
      : "/images/showcase/ai-vision.jpg";
  }
  if (id.includes("song-identifier") || tool.category === "audio") {
    return "/images/showcase/audio-wave.jpg";
  }
  return "/images/showcase/media-core.jpg";
}

export function ToolPosterArtwork({ tool }: { tool: ToolPosterProps }) {
  const style = getPosterVisual(tool);
  const bgImage = getPosterBackgroundImage(tool);

  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden p-5 ${style.bgClass}`}
    >
      {/* Real visual background picture with subtle blend */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={bgImage}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-luminosity"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/45"
      />

      <span className="relative z-10 text-[10px] font-bold uppercase tracking-[0.2em] opacity-75">
        {style.badgeText}
      </span>

      <div className="relative z-10 flex flex-col items-center gap-3">
        {renderPlatformEmblem(tool.id, tool.icon)}
      </div>

      <div className="relative z-10 text-center">
        <div className="text-[10px] font-semibold uppercase tracking-[0.14em] opacity-80 line-clamp-1">
          {style.subtitleText}
        </div>
      </div>
    </div>
  );
}
