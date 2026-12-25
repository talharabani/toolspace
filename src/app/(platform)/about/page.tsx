import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Primitives";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About",
  description: `Learn about ${siteConfig.name} by DevelopSuit — our engineering philosophy, free online tools, and commitment to privacy and speed.`,
  alternates: { canonical: `${siteConfig.url}/about` },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />
      <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
        About {siteConfig.name} — Built by DevelopSuit
      </h1>
      <div className="mt-6 space-y-5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
        <p>
          <strong>{siteConfig.name}</strong> is engineered and maintained by{" "}
          <strong>DevelopSuit</strong>, a software product company dedicated to
          building fast, reliable, and accessible online utilities for creators,
          developers, marketers, students, and everyday users worldwide.
        </p>
        <p>
          Our mission at <strong>DevelopSuit</strong> is simple: replace
          cluttered, paywalled, and slow utility websites with a single
          professional platform where over 150 tools work cleanly in your
          browser—with no mandatory registration, no credit systems, and no
          artificial paywalls.
        </p>
        <p>
          Every tool on {siteConfig.name} is built as an independent,
          security-hardened module. Client-side tools (PDF editors, image
          compressors, converters, CSS generators) run directly in your browser
          so your files never leave your device, while server-assisted tools
          (email MX verification, YouTube channel analytics, song recognition,
          and AI writing/translation) process requests in memory without storing
          your personal data.
        </p>

        <h2 className="pt-2 text-lg font-semibold text-[var(--text-primary)]">
          What DevelopSuit Builds
        </h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Creator &amp; Media Utilities:</strong> YouTube channel
            analytics, song identification, video noise cancellation, and
            compliant media inspection tools.
          </li>
          <li>
            <strong>Document &amp; Image Suites:</strong> Browser-first PDF
            merging, splitting, compression, Word/Excel conversion, background
            removal, and image unblurring.
          </li>
          <li>
            <strong>Developer, SEO &amp; Productivity Tools:</strong> CSV email
            list verifiers, JSON/CSS generators, regex testers, redirect
            checkers, and multi-language AI utilities.
          </li>
        </ul>

        <h2 className="pt-2 text-lg font-semibold text-[var(--text-primary)]">
          Core Principles
        </h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Free access to all core utilities without subscriptions or credit limits.</li>
          <li>No mandatory sign-up or personal data collection to run tools.</li>
          <li>Strict OWASP-aligned security and privacy-first processing.</li>
          <li>Fast, responsive, multi-language interfaces across mobile and desktop.</li>
        </ul>

        <div className="pt-2 flex flex-wrap gap-3 text-sm">
          <Link
            href="/tools"
            className="rounded-md bg-[#111111] px-4 py-2 font-medium text-white hover:bg-[#262626]"
          >
            Browse All Tools
          </Link>
          <Link
            href="/blog"
            className="rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-2 font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
          >
            Read SEO &amp; How-To Guides
          </Link>
        </div>
      </div>
    </div>
  );
}
