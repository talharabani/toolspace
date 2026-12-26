"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  Megaphone,
  Music,
  Palette,
  UserCheck,
  Video,
} from "lucide-react";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { ToolPosterArtwork } from "@/components/homepage/ToolPosterArtwork";
import type { CategoryId, ToolIconName } from "@/types/tools";

export interface ShowcaseToolItem {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  icon: ToolIconName;
  category: CategoryId;
  categoryName: string;
}

export interface ScenarioGroup {
  id: string;
  label: string;
  categorySlug: string;
  description: string;
  tools: ShowcaseToolItem[];
}

interface HomeShowcaseClientProps {
  scenarioGroups: ScenarioGroup[];
  marqueeTools: ShowcaseToolItem[];
}

const HERO_SLIDES = [
  {
    badge: "Image Studio",
    title: "AI Background Remover",
    subtitle: "Isolate subjects with clean transparent cutouts directly in your browser.",
    href: "/image-background-remover",
    cta: "Use Background Remover",
    stats: ["100% Browser-Side", "PNG Transparent", "No Sign-Up"],
    image: "/images/showcase/bg-boy-cutout.webp",
    imageBg: "#b59072",
    objectPos: "object-[50%_72%]",
  },
  {
    badge: "Creator Analytics",
    title: "YouTube Channel Analyzer",
    subtitle: "Check monthly views, yearly projections, per-video averages & RPM earnings.",
    href: "/youtube-channel-analyzer",
    cta: "Analyze YouTube Channel",
    stats: ["Live Channel Stats", "RPM Presets", "Recent 15 Videos"],
    image: "/images/showcase/bento-youtube.webp",
    imageBg: "#d98e6c",
    objectPos: "object-center",
  },
  {
    badge: "Audio Recognition",
    title: "Song Identifier & Finder",
    subtitle: "Upload an MP3 or record 15s from your mic to find the song name & artist.",
    href: "/song-identifier",
    cta: "Identify a Song",
    stats: ["MP3 / WAV / Mic", "Lyrics + AI Match", "YouTube & Spotify"],
    image: "/images/showcase/bento-song.webp",
    imageBg: "#b07e5c",
    objectPos: "object-center",
  },
  {
    badge: "Email & CSV",
    title: "CSV Email List Verifier",
    subtitle: "Check syntax, disposable domains & live DNS MX records, then export split CSVs.",
    href: "/email-list-verifier",
    cta: "Verify Email List",
    stats: ["Live DNS MX", "Active vs Bounced", "Instant CSV Export"],
    image: "/images/showcase/bento-email.webp",
    imageBg: "#e3a79f",
    objectPos: "object-center",
  },
];

const PERSONAS = [
  {
    id: "creators",
    label: "Creators & YouTubers",
    icon: Video,
    title: "Creators & Video Producers",
    description:
      "Research YouTube channel monthly views and AdSense RPM estimates, remove background noise from videos, identify music tracks, and export thumbnails or clips cleanly.",
    href: "/youtube-channel-analyzer",
    cta: "Open YouTube Analyzer",
    tools: [
      { name: "YouTube Channel Analyzer", href: "/youtube-channel-analyzer" },
      { name: "Song Identifier", href: "/song-identifier" },
      { name: "Video Noise Cancellation", href: "/video-noise-cancellation" },
    ],
  },
  {
    id: "designers",
    label: "Designers & Editors",
    icon: Palette,
    title: "Designers & Visual Editors",
    description:
      "Remove image backgrounds in one click, unblur photos, crop or resize assets for social platforms, convert HEIC/WebP/SVG, and edit screenshots visually.",
    href: "/image-background-remover",
    cta: "Open Background Remover",
    tools: [
      { name: "AI Background Remover", href: "/image-background-remover" },
      { name: "Unblur & Sharpen Image", href: "/unblur-image" },
      { name: "Screenshot Editor", href: "/screenshot-editor" },
    ],
  },
  {
    id: "marketers",
    label: "Marketers & SEO",
    icon: Megaphone,
    title: "Marketers & SEO Specialists",
    description:
      "Clean CSV email lists to reduce bounce rates, inspect HTTP redirect chains, generate schema markup, preview Google SERPs, and write cleaner copy.",
    href: "/email-list-verifier",
    cta: "Open Email Verifier",
    tools: [
      { name: "CSV Email List Verifier", href: "/email-list-verifier" },
      { name: "Redirect Checker", href: "/redirect-checker" },
      { name: "Schema Generator", href: "/schema-generator" },
    ],
  },
  {
    id: "developers",
    label: "Developers",
    icon: Code2,
    title: "Web & Software Developers",
    description:
      "Format and validate JSON, test regular expressions safely, generate CSS Grid/Flexbox/Gradients, encode Base64, and convert timestamps in seconds.",
    href: "/json-formatter",
    cta: "Open JSON Formatter",
    tools: [
      { name: "JSON Formatter", href: "/json-formatter" },
      { name: "Regex Tester", href: "/regex-tester" },
      { name: "CSS Grid Generator", href: "/css-grid-generator" },
    ],
  },
  {
    id: "students",
    label: "Students & Educators",
    icon: GraduationCap,
    title: "Students & Researchers",
    description:
      "Merge and compress PDFs, convert Word or Excel files to PDF, calculate GPA/CGPA, summarize long readings, and translate across 12+ languages.",
    href: "/merge-pdf",
    cta: "Open Merge PDF",
    tools: [
      { name: "Merge PDF", href: "/merge-pdf" },
      { name: "Word to PDF", href: "/word-to-pdf" },
      { name: "GPA Calculator", href: "/gpa-calculator" },
    ],
  },
  {
    id: "business",
    label: "Small Businesses",
    icon: Briefcase,
    title: "Small Businesses & Freelancers",
    description:
      "Generate professional invoices and receipts, verify client email lists, calculate profit margins and taxes, and convert currencies with live rates.",
    href: "/invoice-generator",
    cta: "Open Invoice Generator",
    tools: [
      { name: "Invoice Generator", href: "/invoice-generator" },
      { name: "Receipt Generator", href: "/receipt-generator" },
      { name: "Currency Converter", href: "/currency-converter" },
    ],
  },
];

export function HeroAnimatedPreview() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, []);

  const slide = HERO_SLIDES[activeIndex];

  return (
    <div className="group relative overflow-hidden rounded-3xl border border-[#222222] bg-[#111111] text-white shadow-xl">
      {/* Top Visual Artwork Stage */}
      <div
        className="relative h-44 w-full overflow-hidden transition-colors duration-500"
        style={{ backgroundColor: slide.imageBg }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={slide.image}
          src={slide.image}
          alt={slide.title}
          className={`h-full w-full object-cover ${slide.objectPos} transition-transform duration-700 group-hover:scale-105`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/20 to-black/25"
        />

        {/* Top-Right Slide Dots */}
        <div className="absolute right-4 top-4 z-10 flex items-center gap-1.5 rounded-full bg-[#111111]/60 px-2.5 py-1.5 backdrop-blur-md">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              aria-label={`Preview ${s.title}`}
              onClick={() => setActiveIndex(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                idx === activeIndex
                  ? "w-5 bg-white"
                  : "w-1.5 bg-white/40 hover:bg-white/75"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Bottom Content Panel */}
      <div className="p-5 sm:p-6">
        <div
          key={slide.title}
          className="min-h-[112px] transition-all duration-300"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/60">
            {slide.badge}
          </p>
          <h2 className="mt-1 text-xl font-extrabold tracking-[-0.035em] text-white sm:text-2xl">
            {slide.title}
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-white/75">
            {slide.subtitle}
          </p>

          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {slide.stats.map((stat) => (
              <span
                key={stat}
                className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[10px] font-medium text-white/90"
              >
                {stat}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-4">
          <Link
            href={slide.href}
            className="inline-flex items-center gap-2 rounded-xl border border-white bg-white px-4 py-2 text-xs font-semibold text-[#111111] transition-all duration-200 hover:bg-[#e5e5e2]"
          >
            <span>{slide.cta}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <span className="text-[11px] font-medium text-white/60">
            Instant &bull; Free
          </span>
        </div>
      </div>
    </div>
  );
}

export function HomeShowcaseClient({
  scenarioGroups,
  marqueeTools,
}: HomeShowcaseClientProps) {
  const [selectedScenarioId, setSelectedScenarioId] = useState(
    scenarioGroups[0]?.id ?? ""
  );
  const [selectedPersonaId, setSelectedPersonaId] = useState(PERSONAS[0].id);
  const [coverIndex, setCoverIndex] = useState(0);
  const [isCoverPaused, setIsCoverPaused] = useState(false);
  const [studioEdgeRefine, setStudioEdgeRefine] = useState(85);
  const [studioText, setStudioText] = useState("Instant Cutout");
  const [studioBgColor, setStudioBgColor] = useState("#111111");
  const [studioTransparent, setStudioTransparent] = useState(false);

  useEffect(() => {
    if (isCoverPaused || marqueeTools.length <= 1) return;
    const id = window.setInterval(() => {
      setCoverIndex((prev) => (prev + 1) % marqueeTools.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [isCoverPaused, marqueeTools.length]);

  const activeScenario =
    scenarioGroups.find((g) => g.id === selectedScenarioId) ?? scenarioGroups[0];
  const activePersona =
    PERSONAS.find((p) => p.id === selectedPersonaId) ?? PERSONAS[0];

  const getCircularOffset = (index: number) => {
    const len = marqueeTools.length;
    let diff = index - coverIndex;
    if (diff > len / 2) diff -= len;
    if (diff < -len / 2) diff += len;
    return diff;
  };

  return (
    <div className="space-y-16">
      {/* 3D Perspective 3-Card Coverflow Stage (Minimal Poster Style) */}
      {marqueeTools.length > 0 ? (
        <section
          aria-labelledby="coverflow-deck-heading"
          className="relative overflow-hidden py-4 sm:py-8"
          onMouseEnter={() => setIsCoverPaused(true)}
          onMouseLeave={() => setIsCoverPaused(false)}
        >
          <div className="mx-auto mb-6 max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
              Interactive Tool Deck
            </p>
            <h2
              id="coverflow-deck-heading"
              className="mt-2 text-2xl font-extrabold tracking-[-0.035em] leading-[1.1] text-[var(--text-primary)] sm:text-4xl"
            >
              Explore all {marqueeTools.length} tools at a glance
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Browse every utility in our collection and click any card to launch
              it instantly.
            </p>
          </div>

          <div
            className="relative mx-auto flex h-[340px] w-full max-w-4xl items-center justify-center sm:h-[390px]"
            style={{ perspective: "1100px" }}
          >
            {marqueeTools.map((tool, idx) => {
              const offset = getCircularOffset(idx);
              const absOffset = Math.abs(offset);
              if (absOffset > 1) return null;

              const isCenter = offset === 0;
              const translateX = offset * 245;
              const scale = isCenter ? 1 : 0.84;
              const rotateY = offset === 0 ? 0 : offset < 0 ? 28 : -28;
              const zIndex = isCenter ? 30 : 10;

              return (
                <div
                  key={tool.id}
                  style={{
                    transform: `translateX(${translateX}px) scale(${scale}) rotateY(${rotateY}deg)`,
                    zIndex,
                    transformStyle: "preserve-3d",
                  }}
                  className="absolute w-[205px] sm:w-[240px] transition-all duration-500 ease-out"
                >
                  {isCenter ? (
                    <Link
                      href={`/${tool.slug}`}
                      className="group block text-center"
                    >
                      <div className="h-[265px] sm:h-[310px] overflow-hidden rounded-3xl border border-black/10 shadow-2xl transition-transform duration-300 group-hover:-translate-y-1.5">
                        <ToolPosterArtwork tool={tool} />
                      </div>
                      <p className="mt-3.5 text-xs font-semibold text-[var(--text-primary)] truncate">
                        {tool.name}
                      </p>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setCoverIndex(idx)}
                      className="block w-full text-center cursor-pointer"
                    >
                      <div className="h-[265px] sm:h-[310px] overflow-hidden rounded-3xl border border-black/10 shadow-lg opacity-90 transition-opacity hover:opacity-100">
                        <ToolPosterArtwork tool={tool} />
                      </div>
                      <p className="mt-3.5 text-xs font-medium text-[var(--text-muted)] truncate">
                        {tool.name}
                      </p>
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Subtle Prev/Next Controls + Counter */}
          <div className="mt-2 flex items-center justify-center gap-3">
            <button
              type="button"
              aria-label="Previous tool"
              onClick={() =>
                setCoverIndex(
                  (prev) => (prev - 1 + marqueeTools.length) % marqueeTools.length
                )
              }
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#111111] bg-[#111111] text-white transition-colors hover:bg-[#2a2a2a] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="text-xs font-medium text-[var(--text-muted)] tabular-nums">
              {coverIndex + 1} / {marqueeTools.length}
            </span>
            <button
              type="button"
              aria-label="Next tool"
              onClick={() =>
                setCoverIndex((prev) => (prev + 1) % marqueeTools.length)
              }
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#111111] bg-[#111111] text-white transition-colors hover:bg-[#2a2a2a] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : null}

      {/* Section 2: Tools for Various Scenarios (Category Tabs) */}
      {activeScenario ? (
        <section aria-labelledby="scenarios-heading" className="space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
              Explore by Workflow
            </p>
            <h2
              id="scenarios-heading"
              className="mt-2 text-2xl font-extrabold tracking-[-0.035em] leading-[1.1] text-[var(--text-primary)] sm:text-4xl"
            >
              Built for every online task and scenario
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {activeScenario.description}
            </p>
          </div>

          {/* Scenario / Category Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {scenarioGroups.map((group) => {
              const active = group.id === activeScenario.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setSelectedScenarioId(group.id)}
                  className={`rounded-md border px-3.5 py-2 text-xs font-semibold transition-all duration-200 cursor-pointer ${
                    active
                      ? "border-[#111111] bg-[#111111] text-white"
                      : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[#111111] hover:bg-[#111111] hover:text-white"
                  }`}
                >
                  {group.label}
                </button>
              );
            })}
          </div>

          {/* 4 Scenario Tool Cards (Black/White Hover-Invert) */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {activeScenario.tools.map((tool) => (
              <Link
                key={tool.id}
                href={`/${tool.slug}`}
                className="group flex flex-col justify-between rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 transition-all duration-200 hover:border-[#111111] hover:bg-[#111111]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[#111111] transition-colors group-hover:border-white/20 group-hover:bg-white/10 group-hover:text-white">
                      <ToolIcon name={tool.icon} className="h-4 w-4" />
                    </span>
                    <span className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] transition-colors group-hover:bg-white/15 group-hover:text-white/90">
                      {tool.categoryName}
                    </span>
                  </div>
                  <h3 className="mt-3.5 text-base font-semibold text-[var(--text-primary)] group-hover:text-white">
                    {tool.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] line-clamp-2 group-hover:text-white/75">
                    {tool.shortDescription}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] group-hover:text-white">
                  <span>Use Tool</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            ))}
          </div>

          <div className="text-center">
            <Link
              href={`/tools/${activeScenario.categorySlug}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] hover:underline underline-offset-4"
            >
              <span>Browse all {activeScenario.label} tools</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </section>
      ) : null}

      {/* Section 3: Alternating Feature Spotlight Rows */}
      <section aria-label="Featured tool workflows" className="space-y-12">
        {/* Row 1: Text Left, Layered Floating Editor Mockup Right */}
        <div className="grid items-center gap-8 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:grid-cols-2">
          <div className="space-y-4">
            <h2 className="text-2xl font-extrabold tracking-[-0.035em] leading-[1.1] text-[var(--text-primary)] sm:text-4xl">
              Edit images &amp; remove backgrounds as you wish
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              No need to install heavy desktop software. Upload any photo or
              screenshot to remove backgrounds, edit text layers, blur sensitive
              areas, and export crisp PNGs in one click.
            </p>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#111111]" aria-hidden="true" />
                <span>Remove and replace image backgrounds automatically</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#111111]" aria-hidden="true" />
                <span>Click &amp; edit screenshot text, arrows, and blur regions</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#111111]" aria-hidden="true" />
                <span>Drag &amp; drop or Ctrl+V paste directly from clipboard</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#111111]" aria-hidden="true" />
                <span>100% free browser-side processing with instant PNG export</span>
              </li>
            </ul>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link
                href="/image-background-remover"
                className="inline-flex items-center gap-2 rounded-md border border-[#111111] bg-[#111111] px-4 py-2.5 text-xs font-semibold text-white transition-all duration-200 hover:bg-[#2a2a2a]"
              >
                <span>Try Free Background Remover</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/screenshot-editor"
                className="inline-flex items-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition-all duration-200 hover:border-[#111111] hover:bg-[#111111] hover:text-white"
              >
                <span>Open Screenshot Editor</span>
              </Link>
            </div>
          </div>

          {/* Layered Floating Two-Window Interactive Studio */}
          <div className="relative mx-auto w-full max-w-md py-4 sm:py-6">
            {/* Main Canvas Window */}
            <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-3 shadow-sm sm:mr-14">
              <div className="mb-2.5 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#111111]" />
                  <span className="h-2 w-2 rounded-full bg-[#111111]/40" />
                  <span className="h-2 w-2 rounded-full bg-[#111111]/20" />
                </div>
                <span className="text-[10px] font-medium text-[var(--text-muted)]">
                  Interactive Preview
                </span>
              </div>
              <div className="flex gap-2.5">
                {/* Mini vertical quick-color toolbar */}
                <div className="flex flex-col items-center gap-2 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-1.5 py-2.5 text-[var(--text-muted)]">
                  {["#111111", "#fafafa", "#374151"].map((swatch) => (
                    <button
                      key={swatch}
                      type="button"
                      aria-label={`Set background ${swatch}`}
                      onClick={() => {
                        setStudioTransparent(false);
                        setStudioBgColor(swatch);
                      }}
                      style={{ backgroundColor: swatch }}
                      className={`h-4 w-4 rounded border cursor-pointer transition-transform hover:scale-110 ${
                        !studioTransparent && studioBgColor.toLowerCase() === swatch
                          ? "border-[#111111] ring-1 ring-[#111111]"
                          : "border-[var(--border-strong)]"
                      }`}
                    />
                  ))}
                  <button
                    type="button"
                    aria-label="Toggle transparent background"
                    title="Transparent PNG"
                    onClick={() => setStudioTransparent((prev) => !prev)}
                    className={`flex h-5 w-5 items-center justify-center rounded border cursor-pointer ${
                      studioTransparent
                        ? "border-[#111111] bg-[#111111] text-white"
                        : "border-[var(--border-strong)] bg-white text-[var(--text-muted)]"
                    }`}
                  >
                    <ImageIcon className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
                {/* Central visual frame with live cutout, background & text */}
                <div
                  className="relative flex-1 overflow-hidden rounded-lg min-h-[205px] transition-colors duration-200"
                  style={
                    studioTransparent
                      ? {
                          backgroundColor: "#ffffff",
                          backgroundImage:
                            "linear-gradient(45deg, #e4e4e0 25%, transparent 25%), linear-gradient(-45deg, #e4e4e0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e4e4e0 75%), linear-gradient(-45deg, transparent 75%, #e4e4e0 75%)",
                          backgroundSize: "14px 14px",
                          backgroundPosition: "0 0, 0 7px, 7px -7px, -7px 0",
                        }
                      : { backgroundColor: studioBgColor }
                  }
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/samples/demo-cutout.webp"
                    alt="Interactive cutout preview inside Image Studio"
                    style={{
                      filter: `contrast(${(0.9 + studioEdgeRefine / 450).toFixed(2)}) drop-shadow(0 ${Math.round(studioEdgeRefine / 14)}px ${Math.round(studioEdgeRefine / 7)}px rgba(0,0,0,${(0.15 + studioEdgeRefine / 240).toFixed(2)}))`,
                    }}
                    className="h-full w-full object-cover object-[50%_18%] transition-all duration-150"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-3 text-center">
                    <span className="inline-block max-w-full truncate rounded-full bg-white px-3 py-0.5 text-[10px] font-bold text-[#111111] shadow-xs">
                      {studioText.trim() || "Instant Cutout"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Overlapping Floating Interactive Inspector Window (Right) */}
            <div className="mt-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-3.5 shadow-md sm:mt-0 sm:absolute sm:right-0 sm:top-6 sm:w-52">
              <div className="mb-2 flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[#111111]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#111111]/40" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#111111]/20" />
              </div>
              <div className="space-y-3 text-[11px]">
                <div>
                  <label
                    htmlFor="studio-edge-refine"
                    className="flex items-center justify-between font-semibold text-[var(--text-primary)]"
                  >
                    <span>Edge Refine</span>
                    <span className="tabular-nums text-[var(--text-muted)]">
                      {studioEdgeRefine}%
                    </span>
                  </label>
                  <input
                    id="studio-edge-refine"
                    type="range"
                    min={0}
                    max={100}
                    value={studioEdgeRefine}
                    onChange={(e) => setStudioEdgeRefine(Number(e.target.value))}
                    className="mt-1.5 h-1.5 w-full accent-[#111111] cursor-pointer"
                  />
                </div>
                <div>
                  <label
                    htmlFor="studio-edit-text"
                    className="block font-semibold text-[var(--text-primary)]"
                  >
                    Edit Text
                  </label>
                  <input
                    id="studio-edit-text"
                    type="text"
                    maxLength={28}
                    value={studioText}
                    onChange={(e) => setStudioText(e.target.value)}
                    placeholder="Type overlay text..."
                    className="mt-1 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2 py-1 text-[11px] text-[var(--text-primary)] focus:border-[#111111] focus:outline-none"
                  />
                </div>
                <div className="flex items-center justify-between pt-0.5">
                  <span className="font-semibold text-[var(--text-primary)]">
                    Background
                  </span>
                  <label className="inline-flex items-center gap-1.5 rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-1.5 py-0.5 text-[10px] font-mono cursor-pointer hover:border-[#111111]">
                    <input
                      type="color"
                      aria-label="Pick background color"
                      value={studioBgColor}
                      onChange={(e) => {
                        setStudioTransparent(false);
                        setStudioBgColor(e.target.value);
                      }}
                      className="h-3.5 w-3.5 cursor-pointer border-0 bg-transparent p-0"
                    />
                    <span>
                      {studioTransparent ? "PNG" : studioBgColor.toUpperCase()}
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Overlapping Transparent Checkerboard Cutout Badge (Bottom) */}
            <div className="hidden sm:flex items-center gap-2.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2 shadow-md sm:absolute sm:bottom-1 sm:right-12">
              <div
                className="h-10 w-10 overflow-hidden rounded border border-[var(--border-default)]"
                style={{
                  backgroundImage:
                    "linear-gradient(45deg, #2a2a32 25%, transparent 25%), linear-gradient(-45deg, #2a2a32 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #2a2a32 75%), linear-gradient(-45deg, transparent 75%, #2a2a32 75%)",
                  backgroundSize: "8px 8px",
                  backgroundPosition: "0 0, 0 4px, 4px -4px, -4px 0",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/samples/demo-cutout.webp"
                  alt="Transparent cutout preview"
                  className="h-full w-full object-cover object-[50%_18%]"
                />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-[var(--text-primary)]">
                  Transparent PNG
                </div>
                <div className="text-[10px] text-[var(--text-muted)]">
                  Ready to download
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: Text Left, Visual Right */}
        <div className="grid items-center gap-8 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:grid-cols-2">
          <div className="space-y-4 order-2 lg:order-1">
            <h2 className="text-2xl font-extrabold tracking-[-0.035em] leading-[1.1] text-[var(--text-primary)] sm:text-3xl">
              Analyze YouTube channels, identify songs &amp; clean email lists
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Go beyond basic converters. Check live YouTube channel monthly
              and yearly views with RPM earnings estimates, identify unknown songs
              from MP3 or mic recordings, and verify CSV email lists via live
              DNS MX checks.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/youtube-channel-analyzer"
                className="inline-flex items-center gap-2 rounded-md border border-[#111111] bg-[#111111] px-4 py-2.5 text-xs font-semibold text-white transition-all duration-200 hover:bg-[#2a2a2a]"
              >
                <span>YouTube Channel Analyzer</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/song-identifier"
                className="inline-flex items-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition-all duration-200 hover:border-[#111111] hover:bg-[#111111] hover:text-white"
              >
                <Music className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Song Identifier</span>
              </Link>
            </div>
          </div>

          <div className="order-1 lg:order-2 overflow-hidden rounded-2xl border border-[#222222] bg-[#111111] p-5 text-white shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/60">
                Creator &amp; Marketing Suite
              </span>
              <span className="text-[11px] font-medium text-white/75">
                3 Live Engines
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {/* YouTube Mini Card */}
              <Link
                href="/youtube-channel-analyzer"
                className="group overflow-hidden rounded-xl border border-white/12 bg-white/[0.04] transition-all hover:border-white/30 hover:bg-white/[0.08]"
              >
                <div className="h-24 w-full overflow-hidden bg-[#d98e6c]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/showcase/bento-youtube.webp"
                    alt="YouTube Channel Analyzer"
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-3 space-y-1">
                  <div className="text-[10px] font-medium text-white/60">
                    YouTube Stats
                  </div>
                  <div className="text-xs font-bold text-white">
                    1.2M Views &middot; RPM
                  </div>
                </div>
              </Link>

              {/* Song Identifier Mini Card */}
              <Link
                href="/song-identifier"
                className="group overflow-hidden rounded-xl border border-white/12 bg-white/[0.04] transition-all hover:border-white/30 hover:bg-white/[0.08]"
              >
                <div className="h-24 w-full overflow-hidden bg-[#b07e5c]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/showcase/bento-song.webp"
                    alt="Song Identifier"
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-3 space-y-1">
                  <div className="text-[10px] font-medium text-white/60">
                    Audio Finder
                  </div>
                  <div className="text-xs font-bold text-white">
                    MP3 &amp; Mic Match
                  </div>
                </div>
              </Link>

              {/* Email Verifier Mini Card */}
              <Link
                href="/email-list-verifier"
                className="group overflow-hidden rounded-xl border border-white/12 bg-white/[0.04] transition-all hover:border-white/30 hover:bg-white/[0.08]"
              >
                <div className="h-24 w-full overflow-hidden bg-[#e3a79f]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/showcase/bento-email.webp"
                    alt="CSV Email Verifier"
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-3 space-y-1">
                  <div className="text-[10px] font-medium text-white/60">
                    Email Hygiene
                  </div>
                  <div className="text-xs font-bold text-white">
                    Active vs Bounced
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* Row 3: Layered Floating Calculators & Converters Mockup Left, Text Right */}
        <div className="grid items-center gap-8 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 sm:p-8 lg:grid-cols-2">
          {/* Layered Multi-Card Workspace Mockup */}
          <div className="relative mx-auto w-full max-w-md py-6">
            {/* Top floating URL/tab pill */}
            <div className="mb-2 inline-flex items-center gap-2 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1.5 text-[11px] font-medium text-[var(--text-primary)] shadow-sm sm:ml-4">
              <span className="h-2 w-2 rounded-full bg-[#111111]" />
              <span>toolspace / calculators &amp; converters</span>
            </div>

            {/* Main Card with Left Mini Rail */}
            <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-3.5 shadow-sm sm:mr-10">
              <div className="flex gap-3">
                {/* Left Mini Rail */}
                <div className="flex flex-col items-center gap-2.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2 py-3 text-[10px] font-bold text-[var(--text-secondary)]">
                  <span className="flex h-6 w-6 items-center justify-center rounded bg-[#111111] text-white">
                    %
                  </span>
                  <span className="flex h-6 w-6 items-center justify-center rounded border border-[var(--border-default)] bg-[var(--bg-surface)]">
                    $
                  </span>
                  <span className="flex h-6 w-6 items-center justify-center rounded border border-[var(--border-default)] bg-[var(--bg-surface)]">
                    kg
                  </span>
                  <span className="flex h-6 w-6 items-center justify-center rounded border border-[var(--border-default)] bg-[var(--bg-surface)]">
                    km
                  </span>
                </div>

                {/* Main Calculation Preview */}
                <div className="flex-1 space-y-2.5 font-mono text-xs">
                  <div className="flex items-center justify-between border-b border-[var(--border-default)] pb-2">
                    <span className="font-sans text-[11px] font-semibold text-[var(--text-muted)]">
                      Loan &amp; Profit Estimator
                    </span>
                    <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-primary)]">
                      INSTANT
                    </span>
                  </div>
                  <div className="space-y-1.5 text-[11px] text-[var(--text-secondary)]">
                    <div className="flex justify-between">
                      <span>Principal Amount</span>
                      <span className="font-semibold text-[var(--text-primary)]">$25,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Interest / Margin</span>
                      <span className="font-semibold text-[var(--text-primary)]">6.5% / yr</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Term Duration</span>
                      <span className="font-semibold text-[var(--text-primary)]">36 months</span>
                    </div>
                  </div>
                  <div className="rounded-lg bg-[#111111] p-2.5 text-white flex items-center justify-between">
                    <span className="font-sans text-[11px] text-white/75">Monthly Payment</span>
                    <span className="text-sm font-bold">$766.23</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Top-Right Overlapping Unit/Currency Card */}
            <div className="mt-3 rounded-xl border border-[#111111] bg-[#111111] p-3 text-white shadow-md sm:mt-0 sm:absolute sm:right-0 sm:top-6 sm:w-44">
              <div className="text-[10px] uppercase tracking-wider text-white/60">
                Live Currency
              </div>
              <div className="mt-1 text-sm font-bold">1 USD → 278.5 PKR</div>
              <div className="mt-0.5 text-[10px] text-white/70">
                18+ global currencies
              </div>
            </div>

            {/* Bottom Overlapping Quick Badge */}
            <div className="hidden sm:flex items-center gap-2.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2 shadow-md sm:absolute sm:bottom-1 sm:right-8">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-[11px] font-bold text-white">
                ✓
              </span>
              <div>
                <div className="text-[11px] font-semibold text-[var(--text-primary)]">
                  Gold, Zakat &amp; Bill Slabs
                </div>
                <div className="text-[10px] text-[var(--text-muted)]">
                  Accurate formula presets
                </div>
              </div>
            </div>
          </div>

          {/* Right Text + Bullet Points + CTA */}
          <div className="space-y-4">
            <h2 className="text-2xl font-extrabold tracking-[-0.035em] leading-[1.1] text-[var(--text-primary)] sm:text-4xl">
              Smart calculators &amp; converters for everyday decisions
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Calculate loans, taxes, profit margins, Zakat, electricity bills,
              GPA, BMI, and convert currencies or units instantly—right in your
              browser with zero sign-up.
            </p>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#111111]" aria-hidden="true" />
                <span>16+ financial, health, academic &amp; utility calculators</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#111111]" aria-hidden="true" />
                <span>Live currency exchange rates &amp; 12 unit converters</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#111111]" aria-hidden="true" />
                <span>Gold/Zakat, Marla/Kanal &amp; electricity slab estimators</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#111111]" aria-hidden="true" />
                <span>100% free, mobile-responsive, and instant results</span>
              </li>
            </ul>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link
                href="/tools/calculators"
                className="inline-flex items-center gap-2 rounded-md border border-[#111111] bg-[#111111] px-4 py-2.5 text-xs font-semibold text-white transition-all duration-200 hover:bg-[#2a2a2a]"
              >
                <span>Explore Calculators</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/currency-converter"
                className="inline-flex items-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition-all duration-200 hover:border-[#111111] hover:bg-[#111111] hover:text-white"
              >
                <span>Currency Converter</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Who Is It Made For? */}
      <section aria-labelledby="who-for-heading" className="space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
            Designed for Everyone
          </p>
          <h2
            id="who-for-heading"
            className="mt-2 text-2xl font-extrabold tracking-[-0.035em] leading-[1.1] text-[var(--text-primary)] sm:text-4xl"
          >
            Who is it made for?
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Whether you are a creator, designer, developer, marketer, student, or
            business owner, every utility is built to save you time.
          </p>
        </div>

        <div className="grid items-center gap-4 lg:grid-cols-[240px_1fr_240px]">
          {/* Left 3 Personas */}
          <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-1">
            {PERSONAS.slice(0, 3).map((persona) => {
              const Icon = persona.icon;
              const active = persona.id === activePersona.id;
              return (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => setSelectedPersonaId(persona.id)}
                  className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-3 text-left text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "border-[#111111] bg-[#111111] text-white"
                      : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[#111111] hover:bg-[#111111] hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{persona.label}</span>
                </button>
              );
            })}
          </div>

          {/* Center Persona Detail Card */}
          <div className="relative overflow-hidden rounded-2xl border border-[#111111] bg-[#0e0e0e] p-6 text-white min-h-[270px] flex flex-col justify-between">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/showcase/creators-camera.webp"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-80 sm:opacity-90"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0e0e0e]/95 via-[#0e0e0e]/80 to-[#0e0e0e]/35"
            />

            <div className="relative z-10 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur-xs">
                <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{activePersona.label}</span>
              </div>
              <h3 className="text-xl font-bold">{activePersona.title}</h3>
              <p className="text-sm leading-relaxed text-white/80 max-w-md">
                {activePersona.description}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {activePersona.tools.map((t) => (
                  <Link
                    key={t.href}
                    href={t.href}
                    className="rounded-md border border-white/20 bg-[#0e0e0e]/70 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-xs hover:bg-white hover:text-[#111111] transition-colors"
                  >
                    {t.name}
                  </Link>
                ))}
              </div>
              <div className="pt-2">
                <Link
                  href={activePersona.href}
                  className="inline-flex items-center gap-2 rounded-md border border-white bg-white px-4 py-2 text-xs font-semibold text-[#111111] transition-all duration-200 hover:bg-[#e5e5e2]"
                >
                  <span>{activePersona.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right 3 Personas */}
          <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-1">
            {PERSONAS.slice(3, 6).map((persona) => {
              const Icon = persona.icon;
              const active = persona.id === activePersona.id;
              return (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => setSelectedPersonaId(persona.id)}
                  className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-3 text-left text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "border-[#111111] bg-[#111111] text-white"
                      : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[#111111] hover:bg-[#111111] hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{persona.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
