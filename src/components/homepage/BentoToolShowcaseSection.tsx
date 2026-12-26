"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Link2, Music, Send, Sparkles, X } from "lucide-react";

interface BentoCardDef {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  spanClass: string;
  image: string;
  theme: "light" | "dark";
  effect:
    | "prompt"
    | "split-blur"
    | "split-cutout"
    | "bars"
    | "wave"
    | "zoom-compress"
    | "redact"
    | "badge-pdf"
    | "ticker"
    | "scan"
    | "clean-audio"
    | "reel";
}

const BENTO_CARDS: BentoCardDef[] = [
  {
    id: "promptcraft",
    title: "PromptCraft AI",
    subtitle: "Turn Urdu, Hindi & English ideas into structured AI prompts.",
    href: "/promptcraft",
    spanClass: "sm:col-span-2 lg:col-span-2 lg:row-span-1",
    image: "/images/showcase/bento-promptcraft.webp",
    theme: "light",
    effect: "prompt",
  },
  {
    id: "unblur",
    title: "Unblur & Sharpen",
    subtitle: "Restore crisp details to blurry portraits.",
    href: "/unblur-image",
    spanClass: "lg:col-span-1 lg:row-span-1",
    image: "/images/showcase/unblur-boy.webp",
    theme: "dark",
    effect: "split-blur",
  },
  {
    id: "bg-remover",
    title: "Background Remover",
    subtitle: "Isolate subjects with clean transparent PNG cutouts.",
    href: "/image-background-remover",
    spanClass: "lg:col-span-1 lg:row-span-2",
    image: "/images/showcase/bg-boy-cutout.webp",
    theme: "dark",
    effect: "split-cutout",
  },
  {
    id: "youtube-stats",
    title: "YouTube Analyzer",
    subtitle: "Monthly views & RPM revenue insights.",
    href: "/youtube-channel-analyzer",
    spanClass: "lg:col-span-1 lg:row-span-1",
    image: "/images/showcase/bento-youtube.webp",
    theme: "light",
    effect: "bars",
  },
  {
    id: "song-finder",
    title: "Song Identifier & Audio",
    subtitle: "Find any unknown song from MP3 or mic clips in seconds.",
    href: "/song-identifier",
    spanClass: "sm:col-span-2 lg:col-span-2 lg:row-span-1",
    image: "/images/showcase/bento-song.webp",
    theme: "light",
    effect: "wave",
  },
  {
    id: "image-compressor",
    title: "Image Compressor",
    subtitle: "Shrink JPG, PNG & WebP file sizes without losing clarity.",
    href: "/image-compressor",
    spanClass: "lg:col-span-1 lg:row-span-2",
    image: "/images/showcase/image-compress-bento.webp",
    theme: "light",
    effect: "zoom-compress",
  },
  {
    id: "screenshot-editor",
    title: "Screenshot Editor",
    subtitle: "Edit text, add arrows & blur sensitive areas.",
    href: "/screenshot-editor",
    spanClass: "lg:col-span-1 lg:row-span-1",
    image: "/images/showcase/cta-ribbon.webp",
    theme: "light",
    effect: "redact",
  },
  {
    id: "compress-pdf",
    title: "Compress PDF",
    subtitle: "Optimize PDFs locally without inflating size.",
    href: "/compress-pdf",
    spanClass: "lg:col-span-1 lg:row-span-1",
    image: "/images/showcase/bento-pdf.webp",
    theme: "light",
    effect: "badge-pdf",
  },
  {
    id: "currency",
    title: "Currency Converter",
    subtitle: "Live exchange rates across 18+ currencies.",
    href: "/currency-converter",
    spanClass: "lg:col-span-1 lg:row-span-1",
    image: "/images/showcase/bento-currency.webp",
    theme: "light",
    effect: "ticker",
  },
  {
    id: "email-verifier",
    title: "CSV Email Verifier",
    subtitle: "Check DNS MX & separate active vs bounced.",
    href: "/email-list-verifier",
    spanClass: "lg:col-span-1 lg:row-span-1",
    image: "/images/showcase/bento-email.webp",
    theme: "light",
    effect: "scan",
  },
  {
    id: "noise-cancel",
    title: "Video Noise Removal",
    subtitle: "Clean background noise from video tracks.",
    href: "/video-noise-cancellation",
    spanClass: "lg:col-span-1 lg:row-span-1",
    image: "/images/showcase/bento-noise.webp",
    theme: "light",
    effect: "clean-audio",
  },
  {
    id: "reel-analyzer",
    title: "Reel Analyzer & Auto DM",
    subtitle: "Official insights & comment-to-DM workflows.",
    href: "/reel-analyzer-auto-dm",
    spanClass: "lg:col-span-1 lg:row-span-1",
    image: "/images/showcase/bento-reel.webp",
    theme: "light",
    effect: "reel",
  },
];

export function BentoToolShowcaseSection() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;
    const id = window.setInterval(() => {
      setTick((prev) => (prev + 1) % 4);
    }, 1800);
    return () => window.clearInterval(id);
  }, []);

  const sweepPct = tick === 0 ? 22 : tick === 1 ? 76 : tick === 2 ? 38 : 64;
  const activeStep = tick % 2 === 1;

  return (
    <section aria-labelledby="bento-showcase-heading" className="space-y-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
          Live Tool Transitions
        </p>
        <h2
          id="bento-showcase-heading"
          className="mt-2 text-2xl font-extrabold tracking-[-0.035em] leading-[1.1] text-[var(--text-primary)] sm:text-4xl"
        >
          Everything you can build with OmniTools.
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
          Preview 12 flagship utilities with automatic before-and-after effects—click
          any card to launch it instantly.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[195px]">
        {BENTO_CARDS.map((card) => {
          const isLightCard = card.theme === "light";
          return (
            <Link
              key={card.id}
              href={card.href}
              className={`group relative flex min-h-[195px] flex-col justify-end overflow-hidden rounded-2xl border p-4 shadow-sm transition-transform duration-300 hover:-translate-y-0.5 ${
                isLightCard
                  ? "border-[var(--border-default)] bg-[#f4f4f1] text-[#111111]"
                  : "border-[#222222] bg-[#0e0e0e] text-white"
              } ${card.spanClass}`}
            >
              {/* Base Visual Layer */}
              {card.effect === "split-blur" ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={card.image}
                    alt={card.title}
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_32%] contrast-105"
                  />
                  <div
                    className="pointer-events-none absolute inset-y-0 left-0 overflow-hidden transition-all duration-700 ease-in-out"
                    style={{ width: `${sweepPct}%` }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={card.image}
                      alt=""
                      aria-hidden="true"
                      className="h-full w-full max-w-none object-cover object-[50%_32%] blur-[4px] brightness-95"
                      style={{ width: "320px" }}
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 w-0.5 bg-white/90 transition-all duration-700 ease-in-out"
                    style={{ left: `${sweepPct}%` }}
                  />
                </>
              ) : card.effect === "split-cutout" ? (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundColor: "#141414",
                      backgroundImage:
                        "linear-gradient(45deg, #222222 25%, transparent 25%), linear-gradient(-45deg, #222222 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #222222 75%), linear-gradient(-45deg, transparent 75%, #222222 75%)",
                      backgroundSize: "16px 16px",
                      backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0",
                    }}
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={card.image}
                    alt={card.title}
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_78%] transition-transform duration-700 group-hover:scale-105"
                  />
                  <div
                    className="pointer-events-none absolute inset-y-0 left-0 overflow-hidden transition-all duration-700 ease-in-out"
                    style={{ width: `${sweepPct}%` }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/showcase/bg-boy-original.webp"
                      alt=""
                      aria-hidden="true"
                      className="h-full w-full max-w-none object-cover object-[50%_78%]"
                      style={{ width: "320px" }}
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 w-0.5 bg-white/90 transition-all duration-700 ease-in-out"
                    style={{ left: `${sweepPct}%` }}
                  />
                </>
              ) : card.effect === "redact" ? (
                <>
                  {/* Full-Bleed Edited Layer (Right) */}
                  <div className="pointer-events-none absolute inset-0 bg-[#ffffff] p-4 text-[#111111]">
                    <div className="flex items-center justify-between border-b border-[#e5e5e5] pb-1.5">
                      <div className="flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#111111]" />
                        <span className="h-1.5 w-1.5 rounded-full bg-[#111111]/40" />
                        <span className="h-1.5 w-1.5 rounded-full bg-[#111111]/20" />
                      </div>
                      <span className="text-[8px] font-bold uppercase tracking-wider text-[#666666]">
                        Edited
                      </span>
                    </div>
                    <div className="mt-2.5 space-y-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-md bg-[#111111] px-2 py-0.5 text-[10px] font-semibold text-white">
                          Ready to launch!
                        </span>
                        <span className="text-xs font-bold text-[#111111]">&larr;</span>
                      </div>
                      <div className="inline-flex items-center gap-1 rounded-md bg-[#f1f1ef] px-2 py-0.5 text-[9px] text-[#333333]">
                        <span>Email:</span>
                        <span className="rounded bg-[#111111]/25 px-1 text-transparent select-none blur-[2px]">
                          alex@site.com
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Full-Bleed Original Layer (Clipped Left by Sweeping Bar) */}
                  <div
                    className="pointer-events-none absolute inset-y-0 left-0 overflow-hidden transition-all duration-700 ease-in-out"
                    style={{ width: `${sweepPct}%` }}
                  >
                    <div
                      className="h-full bg-[#f5f5f3] p-4 text-[#111111]"
                      style={{ width: "320px" }}
                    >
                      <div className="flex items-center justify-between border-b border-[#dedede] pb-1.5">
                        <div className="flex items-center gap-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#111111]" />
                          <span className="h-1.5 w-1.5 rounded-full bg-[#111111]/40" />
                          <span className="h-1.5 w-1.5 rounded-full bg-[#111111]/20" />
                        </div>
                        <span className="text-[8px] font-bold uppercase tracking-wider text-[#666666]">
                          Original
                        </span>
                      </div>
                      <div className="mt-2.5 space-y-1.5">
                        <div className="inline-block rounded-md bg-[#e4e4e0] px-2 py-0.5 text-[10px] font-medium text-[#111111]">
                          How are you?
                        </div>
                        <div className="inline-block rounded-md bg-[#e4e4e0] px-2 py-0.5 text-[9px] text-[#333333] whitespace-nowrap">
                          Email: alex@example.com
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Full-Height Sweeping Divider Bar */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-[#111111] shadow-sm transition-all duration-700 ease-in-out"
                    style={{ left: `${sweepPct}%` }}
                  >
                    <span className="absolute left-1/2 top-[42%] flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white bg-[#111111] text-[9px] font-bold text-white shadow">
                      &harr;
                    </span>
                  </div>
                </>
              ) : card.effect === "zoom-compress" ? (
                <>
                  {/* Full-Bleed Crisp Compressed Side */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={card.image}
                    alt={card.title}
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  {/* Sweeping Left Original Side */}
                  <div
                    className="pointer-events-none absolute inset-y-0 left-0 overflow-hidden transition-all duration-700 ease-in-out"
                    style={{ width: `${sweepPct}%` }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={card.image}
                      alt=""
                      aria-hidden="true"
                      className="h-full w-full max-w-none object-cover object-center blur-[1.5px] contrast-95"
                      style={{ width: "320px" }}
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-[#111111]/85 transition-all duration-700 ease-in-out"
                    style={{ left: `${sweepPct}%` }}
                  >
                    <span className="absolute left-1/2 top-[42%] flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white bg-[#111111] text-[9px] font-bold text-white shadow">
                      &harr;
                    </span>
                  </div>
                </>
              ) : (
                /* Light Studio Illustration for Remaining Bento Cards */
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={card.image}
                  alt={card.title}
                  className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ${
                    activeStep ? "scale-105" : "scale-100"
                  }`}
                />
              )}

              {/* Readability Gradient */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 ${
                  isLightCard
                    ? "bg-gradient-to-t from-[#faf8f5]/92 via-[#faf8f5]/30 to-transparent"
                    : "bg-gradient-to-t from-[#0a0a0a]/95 via-[#0a0a0a]/55 to-[#0a0a0a]/25"
                }`}
              />

              {/* Interactive Mini-UI Visuals Inside Card */}
              <div className="relative z-10 mb-auto w-full space-y-2">
                {card.effect === "prompt" && (
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <div className="flex-1 rounded-lg border border-[#111111]/12 bg-white/90 px-3 py-2 text-[11px] backdrop-blur-xs shadow-2xs">
                      <div className="text-[9px] uppercase tracking-wider text-[#666666]">
                        Input (Roman Urdu)
                      </div>
                      <div className="mt-0.5 font-semibold text-[#111111]">
                        &ldquo;mujhe doctor bana do&rdquo;
                      </div>
                    </div>
                    <ArrowRight className="hidden sm:block h-3.5 w-3.5 shrink-0 text-[#111111]" />
                    <div className="flex-[1.3] rounded-lg border border-[#111111]/20 bg-[#111111]/90 px-3 py-2 text-[11px] text-white backdrop-blur-xs shadow-2xs transition-all duration-500">
                      <div className="flex items-center gap-1 text-[9px] uppercase tracking-wider text-white/75">
                        <Sparkles className="h-2.5 w-2.5" />
                        <span>AI Prompt</span>
                      </div>
                      <div className="mt-0.5 truncate text-white">
                        {activeStep
                          ? "Keep exact face, white coat, stethoscope, 8K..."
                          : "Generating structured English prompt..."}
                      </div>
                    </div>
                  </div>
                )}

                {card.effect === "redact" && null}

                {card.effect === "ticker" && (
                  <div className="rounded-lg border border-[#111111]/12 bg-white/90 p-2 text-[11px] backdrop-blur-xs shadow-2xs">
                    <div className="flex items-center justify-between gap-1.5 font-mono">
                      <span className="rounded bg-[#f1f1ef] px-2 py-0.5 font-bold text-[#111111]">
                        $100 USD
                      </span>
                      <ArrowRight className="h-3 w-3 text-[#666666]" />
                      <span className="rounded bg-[#111111] px-2 py-0.5 font-bold text-white transition-all duration-300">
                        {activeStep ? "₨27,850 PKR" : "€92.40 EUR"}
                      </span>
                    </div>
                  </div>
                )}

                {card.effect === "bars" && (
                  <div className="rounded-lg border border-[#111111]/12 bg-white/90 p-2 text-[10px] backdrop-blur-xs shadow-2xs space-y-1.5">
                    <div className="flex items-center gap-1.5 rounded border border-[#111111]/10 bg-[#fafafa] px-2 py-1 text-[#4a4a47]">
                      <Link2 className="h-3 w-3 shrink-0" />
                      <span className="truncate">youtube.com/@creator</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <div className="rounded bg-[#f1f1ef] px-2 py-1">
                        <div className="text-[9px] text-[#666666]">Monthly</div>
                        <div className="font-bold text-[#111111]">
                          {activeStep ? "1.2M Views" : "Analyzing..."}
                        </div>
                      </div>
                      <div className="rounded bg-[#111111] px-2 py-1 text-white">
                        <div className="text-[9px] text-white/70">Est. RPM</div>
                        <div className="font-bold">
                          {activeStep ? "$4,200/mo" : "..."}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {card.effect === "wave" && (
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-[#111111]/12 bg-white/90 px-3 py-2 text-[11px] backdrop-blur-xs shadow-2xs">
                    <div className="flex items-center gap-2">
                      <Music className="h-4 w-4 text-[#111111]" />
                      <span className="font-semibold text-[#111111]">
                        {activeStep
                          ? "Track Matched: Midnight Echo ✓"
                          : "Listening to 15s clip..."}
                      </span>
                    </div>
                    <div className="flex items-end gap-0.5 h-5">
                      {[40, 85, 55, 95, 65, 90, 45].map((h, i) => (
                        <span
                          key={i}
                          style={{
                            height: `${
                              activeStep ? (i % 2 === 0 ? h : 100 - h / 2) : h
                            }%`,
                          }}
                          className="w-1 rounded-full bg-[#111111] transition-all duration-500"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {card.effect === "zoom-compress" && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#111111]/15 bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold text-[#111111] backdrop-blur-xs shadow-2xs">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#111111] animate-pulse" />
                    {activeStep ? "310 KB (-87%)" : "2.4 MB → Compressed"}
                  </span>
                )}

                {card.effect === "badge-pdf" && (
                  <div className="rounded-lg border border-[#111111]/12 bg-white/90 p-2 text-[10px] backdrop-blur-xs shadow-2xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[#666666]">report.pdf</span>
                      <span className="font-bold text-[#111111]">
                        {activeStep ? "890 KB (-72%)" : "3.2 MB"}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e4e4e0]">
                      <div
                        className="h-full rounded-full bg-[#111111] transition-all duration-700"
                        style={{ width: activeStep ? "28%" : "100%" }}
                      />
                    </div>
                  </div>
                )}

                {card.effect === "scan" && (
                  <div className="rounded-lg border border-[#111111]/12 bg-white/90 p-2 text-[10px] backdrop-blur-xs shadow-2xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="truncate text-[#111111] font-medium">
                        ali@company.com
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[#111111] font-bold">
                        <Check className="h-3 w-3" /> Active
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="truncate text-[#666666]">spam@temp.xyz</span>
                      <span className="inline-flex items-center gap-0.5 text-[#666666]">
                        <X className="h-3 w-3" /> Bounced
                      </span>
                    </div>
                  </div>
                )}

                {card.effect === "clean-audio" && (
                  <div className="rounded-lg border border-[#111111]/12 bg-white/90 px-2.5 py-2 text-[10px] backdrop-blur-xs shadow-2xs flex items-center justify-between">
                    <span className="font-semibold text-[#111111]">
                      {activeStep ? "Voice Isolated ✓" : "Noise -24dB"}
                    </span>
                    <div className="flex items-center gap-0.5 h-4">
                      {[30, 80, 45, 90, 35, 70].map((h, i) => (
                        <span
                          key={i}
                          style={{ height: activeStep ? "45%" : `${h}%` }}
                          className="w-1 rounded-full bg-[#111111] transition-all duration-500"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {card.effect === "reel" && (
                  <div className="rounded-lg border border-[#111111]/12 bg-white/90 px-2.5 py-2 text-[10px] backdrop-blur-xs shadow-2xs flex items-center justify-between gap-2">
                    <span className="truncate font-semibold text-[#111111]">
                      {activeStep ? "DM Sent ✓" : 'Keyword: "LINK"'}
                    </span>
                    <Send className="h-3.5 w-3.5 shrink-0 text-[#111111]" />
                  </div>
                )}

                {(card.effect === "split-blur" || card.effect === "split-cutout") && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#111111]/80 px-2.5 py-0.5 text-[10px] font-semibold text-white/90 backdrop-blur-xs">
                    <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                    {card.effect === "split-blur" ? "Before → After HD" : "Transparent PNG"}
                  </span>
                )}
              </div>

              {/* Bottom Title & Subtitle */}
              <div className="relative z-10 space-y-1">
                <h3
                  className={`text-base font-bold tracking-tight ${
                    isLightCard ? "text-[#111111]" : "text-white"
                  }`}
                >
                  {card.title}
                </h3>
                <p
                  className={`text-xs leading-snug line-clamp-2 ${
                    isLightCard ? "text-[#4a4a47]" : "text-white/75"
                  }`}
                >
                  {card.subtitle}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="text-center">
        <Link
          href="/tools"
          className="inline-flex items-center gap-2 rounded-xl bg-[#111111] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2a2a2a]"
        >
          <span>Explore All 156+ Tools</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
