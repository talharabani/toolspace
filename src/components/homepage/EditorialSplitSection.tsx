import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface EditorialSplitSectionProps {
  totalTools: number;
}

export function EditorialSplitSection({ totalTools }: EditorialSplitSectionProps) {
  return (
    <section
      aria-labelledby="editorial-split-heading"
      className="overflow-hidden rounded-3xl border border-[var(--border-default)] bg-[#faf9f7] shadow-2xs"
    >
      {/* Top Asymmetric 2-Card Showcase */}
      <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-[1fr_1.65fr]">
        <Link
          href="/promptcraft"
          className="group flex flex-col gap-3"
        >
          <div className="h-44 sm:h-52 w-full overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[#f4e3d5]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/showcase/bento-promptcraft.webp"
              alt="PromptCraft AI Studio"
              className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            <strong className="font-bold text-[#111111]">PromptCraft AI</strong>{" "}
            &mdash; Turn Urdu, Hindi &amp; English ideas into structured prompts.
          </p>
        </Link>

        <Link
          href="/song-identifier"
          className="group flex flex-col gap-3"
        >
          <div className="h-44 sm:h-52 w-full overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[#c89b7b]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/showcase/bento-song.webp"
              alt="Audio & Song Identifier"
              className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            <strong className="font-bold text-[#111111]">
              Song Identifier &amp; Audio
            </strong>{" "}
            &mdash; Identify any unknown track or clean background noise in seconds.
          </p>
        </Link>
      </div>

      {/* Bottom Editorial Title + Superscript Count + Description */}
      <div className="grid items-end gap-6 border-t border-[var(--border-default)] px-5 py-7 sm:px-8 sm:py-9 lg:grid-cols-[1fr_1.65fr]">
        <div className="flex items-start gap-2">
          <h2
            id="editorial-split-heading"
            className="text-3xl font-extrabold tracking-tight text-[#111111] sm:text-5xl leading-[1.02]"
          >
            Tools &amp;
            <br />
            Utilities
          </h2>
          <span className="mt-1 inline-flex h-7 min-w-7 items-center justify-center rounded-full border border-[#111111]/25 px-2 text-xs font-bold text-[#111111]">
            {totalTools}
          </span>
        </div>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <p className="max-w-md text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
            Built for creators, students, and developers to compress media,
            convert documents, analyze channels, and automate everyday tasks
            without sign-up or friction.
          </p>
          <Link
            href="/tools"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#111111] bg-[#111111] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2a2a2a]"
          >
            <span>Explore All</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
