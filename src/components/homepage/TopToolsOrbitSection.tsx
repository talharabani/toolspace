"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ToolIcon } from "@/components/ui/ToolIcon";
import type { ToolIconName } from "@/types/tools";

export interface OrbitToolItem {
  id: string;
  label: string;
  slug: string;
  icon: ToolIconName;
}

const ORBIT_TOOLS: OrbitToolItem[] = [
  { id: "promptcraft", label: "PromptCraft AI", slug: "promptcraft", icon: "cpu" },
  { id: "bg-remover", label: "Remove BG", slug: "image-background-remover", icon: "image" },
  { id: "youtube", label: "YouTube Stats", slug: "youtube-channel-analyzer", icon: "video" },
  { id: "currency", label: "Currency", slug: "currency-converter", icon: "coins" },
  { id: "compress-pdf", label: "Compress PDF", slug: "compress-pdf", icon: "file-text" },
  { id: "unblur", label: "Unblur Image", slug: "unblur-image", icon: "image" },
  { id: "song-id", label: "Song Finder", slug: "song-identifier", icon: "music" },
  { id: "email-verify", label: "Email Verifier", slug: "email-list-verifier", icon: "code" },
  { id: "screenshot", label: "Screenshot Edit", slug: "screenshot-editor", icon: "image" },
  { id: "merge-pdf", label: "Merge PDF", slug: "merge-pdf", icon: "files" },
  { id: "qr", label: "QR Generator", slug: "qr-code-generator", icon: "wrench" },
  { id: "paraphrase", label: "Paraphraser", slug: "paraphrasing-tool", icon: "type" },
];

export function TopToolsOrbitSection() {
  const [angleOffset, setAngleOffset] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches || paused) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      // Slow, gentle rotation (~6 degrees per second = 60s full orbit)
      setAngleOffset((prev) => (prev + dt * 0.105) % (Math.PI * 2));
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [paused]);

  return (
    <section
      aria-labelledby="top-tools-orbit-heading"
      className="py-2"
    >
      {/* Desktop / Tablet Orbital Stage (fits cleanly on 1 desktop screen) */}
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative hidden md:flex h-[500px] lg:h-[520px] w-full items-center justify-center overflow-hidden rounded-3xl"
      >
        {/* Subtle concentric orbital ring guide */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-[78%] w-[80%] rounded-full border border-[var(--border-default)]/60"
        />

        {/* Center Editorial Copy */}
        <div className="relative z-10 mx-auto max-w-md px-6 text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Top Tools
          </p>
          <h2
            id="top-tools-orbit-heading"
            className="mt-2.5 text-3xl font-extrabold tracking-[-0.035em] leading-[1.1] text-[var(--text-primary)] lg:text-4xl"
          >
            Every top tool. All in one place.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            Edit images, convert PDFs, analyze YouTube channels, generate AI
            prompts and more — without switching apps.
          </p>
        </div>

        {/* 12 Slowly Rotating Tool Pills */}
        {ORBIT_TOOLS.map((tool, idx) => {
          const baseAngle = (idx / ORBIT_TOOLS.length) * Math.PI * 2 - Math.PI / 2;
          const theta = baseAngle + angleOffset;
          const xPct = 50 + Math.cos(theta) * 40;
          const yPct = 50 + Math.sin(theta) * 39;

          return (
            <Link
              key={tool.id}
              href={`/${tool.slug}`}
              style={{
                left: `${xPct.toFixed(2)}%`,
                top: `${yPct.toFixed(2)}%`,
                transform: "translate(-50%, -50%)",
              }}
              className="group absolute z-20 inline-flex items-center gap-2 rounded-full border border-[var(--border-default)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] shadow-sm transition-colors duration-200 hover:z-30 hover:border-[#111111] hover:bg-[#111111] hover:text-white whitespace-nowrap"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#f1f1ef] text-[#111111] transition-colors group-hover:bg-white/15 group-hover:text-white">
                <ToolIcon name={tool.icon} className="h-3.5 w-3.5" />
              </span>
              <span>{tool.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Mobile Compact Layout */}
      <div className="md:hidden space-y-5 text-center">
        <div className="mx-auto max-w-md">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Top Tools
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.035em] leading-[1.1] text-[var(--text-primary)]">
            Every top tool. All in one place.
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Edit images, convert PDFs, analyze YouTube channels, generate AI
            prompts and more — without switching apps.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {ORBIT_TOOLS.map((tool) => (
            <Link
              key={tool.id}
              href={`/${tool.slug}`}
              className="group inline-flex items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] shadow-xs hover:border-[#111111] hover:bg-[#111111] hover:text-white"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#f1f1ef] text-[#111111] group-hover:bg-white/15 group-hover:text-white">
                <ToolIcon name={tool.icon} className="h-3 w-3" />
              </span>
              <span>{tool.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
