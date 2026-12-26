"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface BentoCardDef {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  spanClass: string;
  image: string;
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
    image: "/images/showcase/cta-ribbon.jpg",
    effect: "prompt",
  },
  {
    id: "unblur",
    title: "Unblur & Sharpen",
    subtitle: "Restore crisp details to blurry portraits.",
    href: "/unblur-image",
    spanClass: "lg:col-span-1 lg:row-span-1",
    image: "/samples/demo-before.jpg",
    effect: "split-blur",
  },
  {
    id: "bg-remover",
    title: "Background Remover",
    subtitle: "Isolate subjects with clean transparent PNG cutouts.",
    href: "/image-background-remover",
    spanClass: "lg:col-span-1 lg:row-span-2",
    image: "/samples/demo-cutout.png",
    effect: "split-cutout",
  },
  {
    id: "youtube-stats",
    title: "YouTube Analyzer",
    subtitle: "Monthly views & RPM revenue insights.",
    href: "/youtube-channel-analyzer",
    spanClass: "lg:col-span-1 lg:row-span-1",
    image: "/images/showcase/suite-video.jpg",
    effect: "bars",
  },
  {
    id: "song-finder",
    title: "Song Identifier & Audio",
    subtitle: "Find any unknown song from MP3 or mic clips in seconds.",
    href: "/song-identifier",
    spanClass: "sm:col-span-2 lg:col-span-2 lg:row-span-1",
    image: "/images/showcase/suite-audio.jpg",
    effect: "wave",
  },
  {
    id: "image-compressor",
    title: "Image Compressor",
    subtitle: "Shrink JPG, PNG & WebP file sizes without losing clarity.",
    href: "/image-compressor",
    spanClass: "lg:col-span-1 lg:row-span-2",
    image: "/images/showcase/suite-image.jpg",
    effect: "zoom-compress",
  },
  {
    id: "screenshot-editor",
    title: "Screenshot Editor",
    subtitle: "Edit text, add arrows & blur sensitive areas.",
    href: "/screenshot-editor",
    spanClass: "lg:col-span-1 lg:row-span-1",
    image: "/images/showcase/cta-ribbon.jpg",
    effect: "redact",
  },
  {
    id: "compress-pdf",
    title: "Compress PDF",
    subtitle: "Optimize PDFs locally without inflating size.",
    href: "/compress-pdf",
    spanClass: "lg:col-span-1 lg:row-span-1",
    image: "/images/showcase/suite-image.jpg",
    effect: "badge-pdf",
  },
  {
    id: "currency",
    title: "Currency Converter",
    subtitle: "Live exchange rates across 18+ currencies.",
    href: "/currency-converter",
    spanClass: "lg:col-span-1 lg:row-span-1",
    image: "/images/showcase/cta-ribbon.jpg",
    effect: "ticker",
  },
  {
    id: "email-verifier",
    title: "CSV Email Verifier",
    subtitle: "Check DNS MX & separate active vs bounced.",
    href: "/email-list-verifier",
    spanClass: "lg:col-span-1 lg:row-span-1",
    image: "/images/showcase/suite-audio.jpg",
    effect: "scan",
  },
  {
    id: "noise-cancel",
    title: "Video Noise Removal",
    subtitle: "Clean background noise from video tracks.",
    href: "/video-noise-cancellation",
    spanClass: "lg:col-span-1 lg:row-span-1",
    image: "/images/showcase/creators-camera.jpg",
    effect: "clean-audio",
  },
  {
    id: "reel-analyzer",
    title: "Reel Analyzer & Auto DM",
    subtitle: "Official insights & comment-to-DM workflows.",
    href: "/reel-analyzer-auto-dm",
    spanClass: "lg:col-span-1 lg:row-span-1",
    image: "/images/showcase/suite-video.jpg",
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

  return (
    <section aria-labelledby="bento-showcase-heading" className="space-y-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
          Live Tool Transitions
        </p>
        <h2
          id="bento-showcase-heading"
          className="mt-2 text-2xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl"
        >
          Everything you can build with OmniTools.
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
          Preview 12 flagship utilities with automatic before-and-after effects—click
          any card to launch it instantly.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[185px]">
        {BENTO_CARDS.map((card) => (
          <Link
            key={card.id}
            href={card.href}
            className={`group relative flex min-h-[185px] flex-col justify-end overflow-hidden rounded-2xl border border-[#222222] bg-[#0e0e0e] p-4 text-white shadow-sm transition-transform duration-300 hover:-translate-y-0.5 ${card.spanClass}`}
          >
            {/* Base Visual Layer with Auto After-Effects */}
            {card.effect === "split-blur" ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={card.image}
                  alt={card.title}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover contrast-105"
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
                    className="h-full w-full max-w-none object-cover blur-[3px] brightness-90"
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
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  className="pointer-events-none absolute inset-y-0 left-0 overflow-hidden transition-all duration-700 ease-in-out"
                  style={{ width: `${sweepPct}%` }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/samples/demo-before.jpg"
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full max-w-none object-cover"
                    style={{ width: "320px" }}
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 w-0.5 bg-white/90 transition-all duration-700 ease-in-out"
                  style={{ left: `${sweepPct}%` }}
                />
              </>
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={card.image}
                alt={card.title}
                className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ${
                  tick % 2 === 0 ? "scale-100" : "scale-105"
                } opacity-80`}
              />
            )}

            {/* Dark Readability Gradient */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/95 via-[#0a0a0a]/45 to-transparent"
            />

            {/* Top Live Micro-Effect Pill */}
            <div className="relative z-10 mb-auto flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#111111]/80 px-2.5 py-0.5 text-[10px] font-semibold text-white/90 backdrop-blur-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                {card.effect === "prompt" &&
                  (tick % 2 === 0 ? '"mujhe doctor bana do"' : "8K Portrait Prompt Ready")}
                {card.effect === "split-blur" && "Before → After HD"}
                {card.effect === "split-cutout" && "Transparent PNG"}
                {card.effect === "bars" &&
                  (tick % 2 === 0 ? "1.2M Monthly Views" : "$3.50 Est. RPM")}
                {card.effect === "wave" &&
                  (tick % 2 === 0 ? "Listening Audio..." : "Track Matched ✓")}
                {card.effect === "zoom-compress" &&
                  (tick % 2 === 0 ? "2.4 MB Original" : "310 KB (-87%)")}
                {card.effect === "redact" &&
                  (tick % 2 === 0 ? "Click Text to Edit" : "Blur & Arrows Applied")}
                {card.effect === "badge-pdf" &&
                  (tick % 2 === 0 ? "Analyzing Streams" : "Compact PDF Ready")}
                {card.effect === "ticker" &&
                  (tick % 2 === 0 ? "1 USD = 278.5 PKR" : "1 EUR = 1.08 USD")}
                {card.effect === "scan" &&
                  (tick % 2 === 0 ? "Checking DNS MX..." : "Active vs Bounced CSV")}
                {card.effect === "clean-audio" &&
                  (tick % 2 === 0 ? "Noise Floor -24dB" : "Voice Isolated ✓")}
                {card.effect === "reel" &&
                  (tick % 2 === 0 ? "4.8% Engagement" : "Auto DM Active")}
              </span>
            </div>

            {/* Bottom Title & Subtitle */}
            <div className="relative z-10 space-y-1">
              <h3 className="text-base font-bold tracking-tight text-white">
                {card.title}
              </h3>
              <p className="text-xs leading-snug text-white/75 line-clamp-2">
                {card.subtitle}
              </p>
            </div>
          </Link>
        ))}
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
