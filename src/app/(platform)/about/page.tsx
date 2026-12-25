import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeroBanner } from "@/components/legal/PageHeroBanner";
import { SectionTocSidebar } from "@/components/legal/SectionTocSidebar";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `About ${siteConfig.name}`,
  description: `Learn about ${siteConfig.name} by DevelopSuit — our engineering philosophy, 155+ free online tools, and commitment to privacy and speed.`,
  alternates: { canonical: `${siteConfig.url}/about` },
};

const ABOUT_TOC = [
  { id: "who-we-are", label: "Who We Are" },
  { id: "our-mission", label: "Our Mission" },
  { id: "architecture", label: "Browser-First Privacy" },
  { id: "what-we-build", label: "What We Build" },
  { id: "security-standards", label: "Security Standards" },
  { id: "get-started", label: "Explore OmniTools" },
];

export default function AboutPage() {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
      {
        "@type": "ListItem",
        position: 2,
        name: "About",
        item: `${siteConfig.url}/about`,
      },
    ],
  };

  return (
    <div className="bg-[var(--bg-canvas)] min-h-screen">
      <JsonLd data={breadcrumbJsonLd} />

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 space-y-10">
        <PageHeroBanner
          badge="Engineered by DevelopSuit"
          title={`About ${siteConfig.name}`}
          subtitle="Fast, privacy-conscious, and 100% free online utilities built for creators, developers, students, and everyday work"
          headingId="about-hero-heading"
        />

        <div className="grid gap-10 lg:grid-cols-[240px_1fr] rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 sm:p-10">
          <SectionTocSidebar items={ABOUT_TOC} />

          <article className="min-w-0 space-y-10 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
            <section id="who-we-are" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                Who We Are
              </h2>
              <p>
                <strong>{siteConfig.name}</strong> is engineered and maintained
                by <strong>DevelopSuit</strong>, a software product studio
                dedicated to building fast, reliable, and accessible browser
                utilities for a global audience.
              </p>
            </section>

            <section id="our-mission" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                Our Mission &amp; Free-Forever Promise
              </h2>
              <p>
                Our goal at DevelopSuit is simple: replace cluttered, paywalled,
                and slow utility websites with one clean, trustworthy platform
                where 156+ tools work instantaneously—with{" "}
                <strong>no mandatory sign-up</strong>,{" "}
                <strong>no credit systems</strong>, and{" "}
                <strong>no artificial paywalls</strong>.
              </p>
            </section>

            <section id="architecture" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                Browser-First Privacy Architecture
              </h2>
              <p>
                Every tool on {siteConfig.name} is built as an independent,
                modular component. Client-side utilities (PDF editors, image
                compressors, background removal, unit converters, and CSS
                generators) execute directly inside your browser so your private
                files never leave your device.
              </p>
              <p>
                Server-assisted tools (live DNS MX email verification, YouTube
                channel analytics, song identification, PromptCraft AI, and
                translation) process requests transiently in memory without
                permanently archiving your inputs.
              </p>
            </section>

            <section id="what-we-build" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                What {siteConfig.name} Offers
              </h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>Image &amp; AI Studio:</strong> AI background
                  removal, image unblurring, screenshot editing, PromptCraft AI,
                  and format converters (HEIC, WebP, SVG, PNG, JPG).
                </li>
                <li>
                  <strong>PDF &amp; Document Tools:</strong> Merge, split,
                  compress, rotate, protect, unlock, and convert Word/Excel/PPT
                  documents locally.
                </li>
                <li>
                  <strong>Creator &amp; Media Analytics:</strong> YouTube
                  Channel Views &amp; RPM Estimator, Reel Analyzer &amp; Official
                  Instagram Auto DM, Song Identifier, and Video Noise
                  Cancellation.
                </li>
                <li>
                  <strong>Developer, SEO &amp; Financial Utilities:</strong> CSV
                  Email List Verifier, JSON/CSS generators, Currency Converter,
                  Gold/Zakat &amp; Bill calculators.
                </li>
              </ul>
            </section>

            <section id="security-standards" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                Security &amp; Compliance Standards
              </h2>
              <p>
                We apply OWASP-aligned security hardening including strict SSRF
                protection, AES-256-GCM encryption for optional OAuth tokens,
                rate limiting, and transparent{" "}
                <Link
                  href="/privacy-policy"
                  className="font-semibold text-[var(--text-primary)] underline underline-offset-4"
                >
                  Privacy
                </Link>{" "}
                and{" "}
                <Link
                  href="/terms-of-service"
                  className="font-semibold text-[var(--text-primary)] underline underline-offset-4"
                >
                  Terms
                </Link>{" "}
                policies.
              </p>
            </section>

            <section
              id="get-started"
              className="scroll-mt-24 space-y-4 border-t border-[var(--border-default)] pt-6"
            >
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                Start Exploring {siteConfig.name}
              </h2>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/tools"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#111111] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-[#2a2a2a]"
                >
                  <span>Browse All 156+ Tools</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/resources"
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[#f1f1ef]"
                >
                  <span>View Resources &amp; Blog</span>
                </Link>
              </div>
            </section>
          </article>
        </div>
      </div>
    </div>
  );
}
