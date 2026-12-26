"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Download, Heart, MousePointer2 } from "lucide-react";

export function AnimatedWorkflowSection() {
  // 4-phase loop (0: uploading, 1: uploaded + clicking enhance, 2: enhancing done, 3: before/after sweep)
  const [phase, setPhase] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 3
      : 0
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;
    const id = window.setInterval(() => {
      setPhase((prev) => (prev + 1) % 4);
    }, 1700);
    return () => window.clearInterval(id);
  }, []);

  const uploadProgress = phase === 0 ? "58%" : "100%";
  const uploadComplete = phase >= 1;
  const isClicking = phase === 1;
  const isEnhanced = phase >= 2;
  const sliderPct = phase === 3 ? 32 : phase === 2 ? 68 : 50;

  return (
    <section
      aria-labelledby="animated-workflow-heading"
      className="space-y-8"
    >
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
          3-Step Browser Workflow
        </p>
        <h2
          id="animated-workflow-heading"
          className="mt-2 text-2xl font-extrabold tracking-[-0.035em] leading-[1.1] text-[var(--text-primary)] sm:text-4xl"
        >
          How OmniTools Enhances Your Image
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          Upload your blurry or raw image, let OmniTools sharpen details in
          seconds, then compare and download your clear HD photo.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Step 1: Upload Your Image */}
        <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 shadow-2xs">
          <div className="flex h-56 flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--border-strong)] bg-[#fafafa] p-4">
            <div
              className={`relative h-28 w-24 overflow-hidden rounded-lg border border-[var(--border-default)] bg-[#111111] shadow-sm transition-transform duration-500 ${
                phase === 0 ? "-translate-y-1 scale-95" : "translate-y-0 scale-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/samples/demo-before.webp"
                alt="Sample portrait uploaded to OmniTools"
                className="h-full w-full object-cover object-top blur-[1.2px]"
              />
            </div>

            <div className="mt-4 flex w-full max-w-[190px] items-center gap-2 rounded-lg border border-[var(--border-default)] bg-white px-2.5 py-1.5 shadow-2xs">
              <span className="text-[11px] font-medium text-[var(--text-primary)] shrink-0">
                photo.jpg
              </span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                <div
                  className="h-full rounded-full bg-[#111111] transition-all duration-700"
                  style={{ width: uploadProgress }}
                />
              </div>
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] transition-opacity duration-300 ${
                  uploadComplete
                    ? "bg-[#111111] text-white opacity-100"
                    : "opacity-0"
                }`}
              >
                <Check className="h-2.5 w-2.5" aria-hidden="true" />
              </span>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#111111] text-xs font-bold text-white">
                1
              </span>
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                Upload Your Image
              </h3>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
              Drop any blurry portrait, product shot, or screenshot directly
              from your device or paste with Ctrl+V.
            </p>
          </div>
        </div>

        {/* Step 2: Let OmniTools Process It */}
        <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 shadow-2xs">
          <div className="relative flex h-56 items-center justify-center gap-3 rounded-xl border border-[var(--border-default)] bg-[#fafafa] p-3.5 overflow-hidden">
            <div className="h-36 w-24 shrink-0 overflow-hidden rounded-lg border border-[var(--border-default)] bg-[#111111] shadow-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/samples/demo-before.webp"
                alt="Processing preview"
                className={`h-full w-full object-cover object-top transition-all duration-700 ${
                  isEnhanced ? "blur-0 contrast-105" : "blur-[1.5px]"
                }`}
              />
            </div>

            <div className="relative flex-1 rounded-xl border border-[var(--border-default)] bg-white p-3 shadow-xs space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Image Enhancer
              </div>
              <ul className="space-y-1 text-[11px] text-[var(--text-secondary)]">
                <li className="flex items-center gap-1.5">
                  <Check className="h-3 w-3 shrink-0 text-[#111111]" aria-hidden="true" />
                  <span>Sharpens fine details</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="h-3 w-3 shrink-0 text-[#111111]" aria-hidden="true" />
                  <span>Keeps face &amp; lighting</span>
                </li>
              </ul>
              <div className="relative pt-1">
                <div
                  className={`flex h-8 w-full items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-all duration-300 ${
                    isEnhanced
                      ? "bg-[#111111] text-white"
                      : isClicking
                        ? "scale-95 bg-[#2a2a2a] text-white"
                        : "bg-[#111111] text-white"
                  }`}
                >
                  {isEnhanced ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Done</span>
                    </>
                  ) : (
                    <span>Enhance photo</span>
                  )}
                </div>
                {/* Animated cursor */}
                <MousePointer2
                  aria-hidden="true"
                  className={`pointer-events-none absolute -bottom-2 right-2 h-4 w-4 text-[#111111] drop-shadow-xs transition-all duration-500 ${
                    isClicking
                      ? "-translate-x-3 -translate-y-2 scale-90"
                      : "translate-x-0 translate-y-0 opacity-75"
                  }`}
                />
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#111111] text-xs font-bold text-white">
                2
              </span>
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                Let OmniTools Enhance It
              </h3>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
              Our clarity engine restores edges, reduces blur, and preserves
              original colors without artificial artifacts.
            </p>
          </div>
        </div>

        {/* Step 3: Download Your Clear Photo */}
        <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 shadow-2xs">
          <div className="relative h-56 overflow-hidden rounded-xl border border-[var(--border-default)] bg-[#111111]">
            {/* Sharp After Layer (Full) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/samples/demo-before.webp"
              alt="Enhanced clear photo result"
              className="h-full w-full object-cover object-[50%_22%] contrast-105"
            />

            {/* Blurred Before Layer (Clipped dynamically) */}
            <div
              className="absolute inset-y-0 left-0 overflow-hidden transition-all duration-700 ease-in-out"
              style={{ width: `${sliderPct}%` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/samples/demo-before.webp"
                alt=""
                aria-hidden="true"
                className="h-full w-full max-w-none object-cover object-[50%_22%] blur-[3px] brightness-95"
                style={{ width: "340px" }}
              />
            </div>

            {/* Vertical Divider Line */}
            <div
              aria-hidden="true"
              className="absolute inset-y-0 w-0.5 bg-white shadow-sm transition-all duration-700 ease-in-out"
              style={{ left: `${sliderPct}%` }}
            />

            {/* Before / After Badges */}
            <span className="absolute left-2.5 top-2.5 rounded bg-[#111111]/85 px-2 py-0.5 text-[10px] font-semibold text-white">
              Before
            </span>
            <span className="absolute right-2.5 top-2.5 rounded bg-white px-2 py-0.5 text-[10px] font-semibold text-[#111111]">
              After
            </span>

            {/* Floating HD Thumbnail */}
            <div className="absolute bottom-2.5 left-2.5 flex items-end gap-1 rounded-lg border border-white/30 bg-[#111111]/80 p-1 shadow-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/samples/demo-before.webp"
                alt=""
                aria-hidden="true"
                className="h-10 w-8 rounded object-cover object-top"
              />
              <span className="rounded bg-white px-1 py-0.5 text-[9px] font-bold text-[#111111]">
                HD
              </span>
            </div>

            {/* Floating Action Icons (Right) */}
            <div className="absolute bottom-2.5 right-2.5 flex flex-col gap-1.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#111111] shadow-sm">
                <Heart className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-white border border-white/25 shadow-sm">
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#111111] text-xs font-bold text-white">
                3
              </span>
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                Download Your Clear Photo
              </h3>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
              Compare the before-and-after result instantly and download your
              sharpened image in full quality.
            </p>
          </div>
        </div>
      </div>

      <div className="text-center">
        <Link
          href="/unblur-image"
          className="inline-flex items-center gap-2 rounded-xl border border-[#111111] bg-[#111111] px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#2a2a2a]"
        >
          <span>Try Unblur &amp; Sharpen Image</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
