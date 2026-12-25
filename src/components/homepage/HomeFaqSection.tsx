"use client";

import { useState } from "react";
import Link from "next/link";
import { Minus, Plus } from "lucide-react";

const HOME_FAQS = [
  {
    q: "What is Toolspace by DevelopSuit?",
    a: "Toolspace is a free, all-in-one online utility platform built by DevelopSuit with 150+ browser-accessible tools across video, audio, PDF, images, AI writing, SEO, developer utilities, and calculators.",
  },
  {
    q: "Do I need technical skills to use these tools?",
    a: "No. Every tool is designed with a simple, guided interface—just upload or paste your input (including drag-and-drop or Ctrl+V), click the primary action button, and download or copy your result.",
  },
  {
    q: "Are all tools completely free without subscriptions?",
    a: "Yes. All core tools are 100% free to use with no credit systems, no paid tiers, no mandatory registration, and no artificial paywalls.",
  },
  {
    q: "Are my uploaded files and data kept private?",
    a: "Yes. PDF, image, and converter tools run directly in your browser wherever possible so your files never leave your device. Server-assisted tools process requests in memory and never permanently store user files.",
  },
  {
    q: "Does Toolspace work on mobile phones and tablets?",
    a: "Yes. Every page, navigation drawer, and tool interface is mobile-responsive and tested across phones, tablets, laptops, and desktop screens.",
  },
  {
    q: "Can I use Toolspace in my own language?",
    a: "Yes. Toolspace automatically detects your region or browser language and also includes a Language Switcher in the header supporting 12 languages including English, Spanish, German, Norwegian, Chinese, Urdu, Arabic, and more.",
  },
];

export function HomeFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section aria-labelledby="home-faq-heading" className="pt-4 space-y-8">
      <div className="mx-auto max-w-2xl text-center">
        <h2
          id="home-faq-heading"
          className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl"
        >
          Here&apos;s what we&apos;re being asked
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
          Have any questions about Toolspace? Browse the most common topics
          below or{" "}
          <Link
            href="/contact"
            className="font-medium text-[var(--accent-primary)] hover:underline underline-offset-4"
          >
            just drop us a line
          </Link>
          .
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 items-start">
        {HOME_FAQS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.q}
              className={`rounded-xl border transition-colors duration-200 ${
                isOpen
                  ? "border-[#60a5fa] bg-[#162747]"
                  : "border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[#60a5fa]"
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
              >
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  {item.q}
                </span>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/15 bg-[#060608] text-white">
                  {isOpen ? (
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </span>
              </button>
              {isOpen ? (
                <div className="border-t border-[var(--border-default)] px-5 py-3.5 text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
                  {item.a}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
