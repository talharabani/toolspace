"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Minus, Plus, Search, X } from "lucide-react";

const HOME_FAQS = [
  {
    q: "What is OmniTools by DevelopSuit?",
    a: "OmniTools is a free, all-in-one online utility platform built by DevelopSuit with 155+ browser-accessible tools across video, audio, PDF, images, AI writing, SEO, developer utilities, and calculators.",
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
    q: "Does OmniTools work on mobile phones and tablets?",
    a: "Yes. Every page, navigation drawer, and tool interface is mobile-responsive and tested across phones, tablets, laptops, and desktop screens.",
  },
  {
    q: "Can I use OmniTools in my own language?",
    a: "Yes. OmniTools automatically detects your region or browser language and also includes a Language Switcher in the header supporting 12 languages including English, Spanish, German, Norwegian, Chinese, Urdu, Arabic, and more.",
  },
];

export function HomeFaqSection() {
  const [openQuestion, setOpenQuestion] = useState<string | null>(
    HOME_FAQS[0].q
  );
  const [keyword, setKeyword] = useState("");

  const filteredFaqs = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return HOME_FAQS;
    return HOME_FAQS.filter(
      (item) =>
        item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
    );
  }, [keyword]);

  return (
    <section aria-labelledby="home-faq-heading" className="pt-4 space-y-8">
      {/* Support & Keyword Search Header */}
      <div className="flex flex-col gap-6 border-b border-[var(--border-default)] pb-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-lg space-y-2">
          <h2
            id="home-faq-heading"
            className="text-2xl font-extrabold tracking-[-0.035em] leading-[1.1] text-[var(--text-primary)] sm:text-4xl"
          >
            <span className="text-[#555552]">Have a question?</span> We&apos;re
            here to help
          </h2>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Search common questions about OmniTools utilities, privacy, or
            browser support below—or{" "}
            <Link
              href="/contact"
              className="font-semibold text-[var(--text-primary)] underline underline-offset-4"
            >
              contact our team
            </Link>{" "}
            anytime.
          </p>
        </div>

        <div className="w-full md:max-w-sm">
          <label htmlFor="faq-keyword-search" className="sr-only">
            Search for keywords
          </label>
          <div className="relative flex items-center rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-2.5 shadow-2xs transition-colors focus-within:border-[#111111]">
            <Search
              className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              id="faq-keyword-search"
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Search for keywords"
              className="ml-2.5 w-full min-w-0 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:outline-none focus-visible:outline-none!"
            />
            {keyword.length > 0 && (
              <button
                type="button"
                aria-label="Clear keyword search"
                onClick={() => setKeyword("")}
                className="ml-1.5 rounded-full p-1 text-[var(--text-muted)] hover:text-[#111111] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* FAQ Accordion Grid */}
      {filteredFaqs.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 items-start">
          {filteredFaqs.map((item) => {
            const isOpen = openQuestion === item.q;
            return (
              <div
                key={item.q}
                className={`rounded-xl border transition-colors duration-200 ${
                  isOpen
                    ? "border-[#111111] bg-[var(--bg-surface)]"
                    : "border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[#111111]"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenQuestion(isOpen ? null : item.q)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                >
                  <span className="text-sm font-semibold text-[var(--text-primary)]">
                    {item.q}
                  </span>
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#111111] text-white">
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
      ) : (
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 text-center text-sm text-[var(--text-secondary)]">
          No questions match &ldquo;{keyword.trim()}&rdquo;.{" "}
          <button
            type="button"
            onClick={() => setKeyword("")}
            className="font-semibold text-[#111111] underline underline-offset-4 cursor-pointer"
          >
            Clear search
          </button>
        </div>
      )}
    </section>
  );
}
