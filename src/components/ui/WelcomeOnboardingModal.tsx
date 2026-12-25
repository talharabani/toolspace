"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, X } from "lucide-react";

const STORAGE_KEY = "omnitools_welcome_seen_v1";

const SUITE_HIGHLIGHTS = [
  {
    title: "Image & AI Studio",
    detail: "Background remover, unblur, screenshot editor & PromptCraft AI",
  },
  {
    title: "PDF & Document Tools",
    detail: "Merge, split, compress, protect, unlock & convert Word/Excel",
  },
  {
    title: "Video & Creator Analytics",
    detail: "YouTube Channel Analyzer, Reel Analyzer & Song Identifier",
  },
  {
    title: "Calculators, Converters & SEO",
    detail: "Currency converter, CSV email verifier, JSON/CSS & 156+ free tools",
  },
];

export function WelcomeOnboardingModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const seen = window.localStorage.getItem(STORAGE_KEY);
      if (!seen) {
        setOpen(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") dismiss();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function dismiss() {
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors
    }
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-modal-heading"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-2xl">
        {/* Top Dark Monochrome Header */}
        <div className="relative bg-[#0e0e0e] px-6 py-5 text-white">
          <button
            type="button"
            aria-label="Close welcome dialog"
            onClick={dismiss}
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white hover:text-[#111111] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/brand-icon.svg"
              alt=""
              aria-hidden="true"
              className="h-7 w-7 invert"
            />
            <span className="text-xs font-semibold uppercase tracking-widest text-white/75">
              Welcome to OmniTools by DevelopSuit
            </span>
          </div>
          <h2
            id="welcome-modal-heading"
            className="mt-2.5 text-xl sm:text-2xl font-extrabold tracking-tight"
          >
            Every tool you need. 100% Free.
          </h2>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
            No sign-up, no credit cards, and browser-first privacy. Here is what
            you can use right away:
          </p>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {SUITE_HIGHLIGHTS.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{item.title}</span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={dismiss}
              className="inline-flex items-center gap-2 rounded-xl bg-[#111111] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-[#2a2a2a] cursor-pointer"
            >
              <span>Start Exploring</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <Link
              href="/about"
              onClick={dismiss}
              className="text-xs font-semibold text-[var(--text-primary)] hover:underline underline-offset-4"
            >
              Learn more about OmniTools &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
