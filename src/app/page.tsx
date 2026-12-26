import Link from "next/link";
import { ArrowRight, Layers, ShieldCheck, Zap } from "lucide-react";
import { HomeFaqSection } from "@/components/homepage/HomeFaqSection";
import { AnimatedWorkflowSection } from "@/components/homepage/AnimatedWorkflowSection";
import { BentoToolShowcaseSection } from "@/components/homepage/BentoToolShowcaseSection";
import { EditorialSplitSection } from "@/components/homepage/EditorialSplitSection";
import { TopToolsOrbitSection } from "@/components/homepage/TopToolsOrbitSection";
import {
  HeroAnimatedPreview,
  HomeShowcaseClient,
  type ScenarioGroup,
} from "@/components/homepage/HomeShowcaseClient";
import { GlobalSearch } from "@/components/search/GlobalSearch";
import { JsonLd } from "@/components/seo/JsonLd";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { getCategoryById } from "@/config/categories.registry";
import { FEATURED_SITELINK_SLUGS, siteConfig } from "@/config/site";
import { getPublishedTools, getToolBySlug } from "@/config/tools.registry";
import { blogPosts } from "@/content/blog/posts";
import { getSearchableTools } from "@/lib/utilities/search";

const POPULAR_PILL_LABELS: Record<string, string> = {
  "currency-converter": "Currency",
  "image-background-remover": "Remove BG",
  "youtube-channel-analyzer": "YouTube",
  promptcraft: "PromptCraft",
  "compress-pdf": "PDF",
  "word-counter": "Word counter",
  "json-formatter": "JSON",
};

const SCENARIO_DEFINITIONS: Array<{
  id: string;
  label: string;
  categorySlug: string;
  description: string;
  categories: string[];
}> = [
  {
    id: "media",
    label: "Video & Audio",
    categorySlug: "video",
    description:
      "Analyze YouTube channels, identify songs from audio clips, remove video noise, and inspect social media links.",
    categories: ["video", "audio"],
  },
  {
    id: "images",
    label: "Image Studio",
    categorySlug: "images",
    description:
      "Remove backgrounds, unblur photos, edit screenshots, compress, resize, crop, and convert image formats.",
    categories: ["images"],
  },
  {
    id: "pdf",
    label: "PDF & Documents",
    categorySlug: "pdf",
    description:
      "Merge, split, compress, unlock, and convert PDFs, Word documents, and Excel spreadsheets locally.",
    categories: ["pdf", "documents"],
  },
  {
    id: "ai-writing",
    label: "AI & Writing",
    categorySlug: "writing",
    description:
      "Translate languages, paraphrase, check grammar, extract text from images, and summarize content.",
    categories: ["writing", "ai", "text"],
  },
  {
    id: "dev-seo",
    label: "Developer & SEO",
    categorySlug: "developer",
    description:
      "Verify CSV email lists, inspect HTTP redirects, format JSON, test regex, and generate CSS layouts.",
    categories: ["developer", "seo", "productivity"],
  },
  {
    id: "utilities",
    label: "Calculators & Converters",
    categorySlug: "calculators",
    description:
      "Convert currencies, units, and timezones, generate QR codes and invoices, and run financial calculations.",
    categories: ["calculators", "converters", "utilities"],
  },
];

export default function HomePage() {
  const searchableTools = getSearchableTools();
  const allPublished = getPublishedTools();
  const flagshipTools = FEATURED_SITELINK_SLUGS.map((slug) =>
    getToolBySlug(slug)
  ).filter((t): t is NonNullable<typeof t> => Boolean(t));

  const sitelinkNavJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${siteConfig.name} Popular Online Tools`,
    itemListElement: [
      ...flagshipTools.map((tool, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: tool.name,
        url: `${siteConfig.url}/${tool.slug}`,
      })),
      {
        "@type": "ListItem",
        position: flagshipTools.length + 1,
        name: "All Tools Directory",
        url: `${siteConfig.url}/tools`,
      },
      {
        "@type": "ListItem",
        position: flagshipTools.length + 2,
        name: "Tool Categories",
        url: `${siteConfig.url}/categories`,
      },
    ],
  };

  const marqueeTools = allPublished.map((t) => ({
    id: t.id,
    name: t.name,
    slug: t.slug,
    shortDescription: t.shortDescription,
    icon: t.icon,
    category: t.category,
    categoryName: getCategoryById(t.category)?.name ?? t.category,
  }));

  const scenarioGroups: ScenarioGroup[] = SCENARIO_DEFINITIONS.map((def) => {
    const matching = allPublished
      .filter((t) => def.categories.includes(t.category))
      .slice(0, 4)
      .map((t) => ({
        id: t.id,
        name: t.name,
        slug: t.slug,
        shortDescription: t.shortDescription,
        icon: t.icon,
        category: t.category,
        categoryName: getCategoryById(t.category)?.name ?? t.category,
      }));
    return {
      id: def.id,
      label: def.label,
      categorySlug: def.categorySlug,
      description: def.description,
      tools: matching,
    };
  }).filter((g) => g.tools.length > 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 space-y-16">
      <JsonLd data={sitelinkNavJsonLd} />
      {/* 1. Centered High-Impact Hero Section (Top) */}
      <section
        aria-labelledby="hero-heading"
        className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-[var(--border-default)] bg-gradient-to-b from-[#ffffff] via-[#faf8f5] to-[#f3ede6] px-5 py-12 text-center shadow-sm sm:px-10 sm:py-16"
      >
        {/* Subtle Architectural Grid + Warm Studio Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(17,17,17,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,17,17,0.035) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
            maskImage:
              "radial-gradient(ellipse at center, black 35%, transparent 80%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at center, black 35%, transparent 80%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(232,168,137,0.22),transparent_60%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_85%,rgba(200,155,123,0.16),transparent_50%)]"
        />

        <div className="relative z-10 mx-auto max-w-5xl">
          <div className="animate-hero-float inline-flex items-center gap-2 rounded-full border border-[var(--border-default)] bg-white/90 px-4 py-1.5 text-xs font-semibold text-[var(--text-primary)] shadow-xs backdrop-blur-xs">
            <span className="h-2 w-2 rounded-full bg-[#111111]" aria-hidden="true" />
            <span>{allPublished.length} free browser tools</span>
            <span className="text-[var(--text-muted)]">&bull;</span>
            <span className="text-[var(--text-secondary)]">Built by DevelopSuit</span>
          </div>

          <h1
            id="hero-heading"
            className="animate-hero-float-1 mt-6 text-4xl font-extrabold tracking-[-0.035em] text-[var(--text-primary)] drop-shadow-[0_8px_24px_rgba(17,17,17,0.10)] sm:text-6xl lg:text-[74px] xl:text-[86px] xl:leading-[1.03]"
          >
            Use everyday online tools{" "}
            <span className="block text-[#555552]">faster than ever before.</span>
          </h1>

          <p className="animate-hero-float-2 mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            Convert, edit, create and calculate in seconds. Your everyday online
            tools for video, audio, PDF, images, and AI — all in one place.
          </p>

          <div className="animate-hero-float-3 mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/tools"
              className="inline-flex items-center gap-2 rounded-xl border border-[#111111] bg-[#111111] px-6 py-3 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:bg-[#2a2a2a] hover:shadow-lg"
            >
              <span>Start for free</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-white/95 px-6 py-3 text-sm font-semibold text-[var(--text-primary)] shadow-xs transition-all duration-200 hover:border-[#111111] hover:bg-[#111111] hover:text-white"
            >
              <span>Browse categories</span>
            </Link>
          </div>

          <p className="mt-4 text-xs text-[var(--text-muted)]">
            No sign-up &middot; No credit card &middot; 100% Free
          </p>
        </div>
      </section>

      {/* 1B. Split Search & Animated Tool Preview Section */}
      <RevealOnScroll>
        <section
          aria-label="Search tools and live preview"
          className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]"
        >
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
            {siteConfig.name} &bull; Instant Search
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.035em] leading-[1.1] text-[var(--text-primary)] sm:text-3xl">
            Find the exact tool you need in seconds
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {siteConfig.description} Search across {allPublished.length} free
            utilities or jump straight into a popular tool.
          </p>

          <div className="mt-5">
            <GlobalSearch
              items={searchableTools}
              size="hero"
              placeholder="Search for a tool..."
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[var(--text-muted)] mr-1">
              Popular tools:
            </span>
            {flagshipTools.map((tool) => (
              <Link
                key={tool.id}
                href={`/${tool.slug}`}
                className="group inline-flex items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] shadow-xs transition-all duration-200 hover:border-[#111111] hover:bg-[#111111] hover:text-white"
              >
                <ToolIcon
                  name={tool.icon}
                  className="h-3.5 w-3.5 text-[var(--text-primary)] transition-colors group-hover:text-white"
                />
                <span>{POPULAR_PILL_LABELS[tool.slug] ?? tool.name}</span>
              </Link>
            ))}
          </div>
        </div>

        <HeroAnimatedPreview />
      </section>
      </RevealOnScroll>

      {/* 2, 3, 4: Horizontal Marquee, Scenarios & Persona Tabs */}
      <RevealOnScroll>
        <HomeShowcaseClient
          scenarioGroups={scenarioGroups}
          marqueeTools={marqueeTools}
        />
      </RevealOnScroll>

      {/* 4A. Editorial Asymmetric Split Showcase */}
      <RevealOnScroll>
        <EditorialSplitSection totalTools={allPublished.length} />
      </RevealOnScroll>

      {/* 4B. Animated 3-Step Workflow Showcase */}
      <RevealOnScroll>
        <AnimatedWorkflowSection />
      </RevealOnScroll>

      {/* 4C. Auto-Animated 12-Card Bento Tool Showcase */}
      <RevealOnScroll>
        <BentoToolShowcaseSection />
      </RevealOnScroll>

      {/* 5. Compact Visual CTA + Open Full Directory (Black Combination Split) */}
      <RevealOnScroll>
      <section
        aria-labelledby="directory-cta-heading"
        className="overflow-hidden rounded-3xl border border-[#222222] bg-[#0e0e0e] text-white shadow-xl"
      >
        <div className="grid items-stretch lg:grid-cols-[1.1fr_0.9fr]">
          {/* Left Black Editorial Panel */}
          <div className="flex flex-col justify-between space-y-6 p-6 sm:p-10">
            <div className="space-y-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/55">
                All-in-One Utility Suite
              </p>
              <h2
                id="directory-cta-heading"
                className="text-2xl font-extrabold tracking-[-0.035em] leading-[1.1] text-white sm:text-4xl"
              >
                Ready to launch any tool in one click?
              </h2>
              <p className="text-sm leading-relaxed text-white/75 max-w-lg">
                Explore our complete collection of {allPublished.length} free browser
                utilities—from AI background removal and YouTube analytics to PDF
                compression and CSV email verification.
              </p>
            </div>

            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                    <Zap className="h-3.5 w-3.5 shrink-0 text-white/80" aria-hidden="true" />
                    <span>Instant</span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-white/55">No queues</div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-white/80" aria-hidden="true" />
                    <span>Private</span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-white/55">Browser-first</div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                    <Layers className="h-3.5 w-3.5 shrink-0 text-white/80" aria-hidden="true" />
                    <span>{allPublished.length} Tools</span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-white/55">DevelopSuit</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/tools"
                  className="inline-flex items-center gap-2 rounded-xl border border-white bg-white px-5 py-2.5 text-xs font-semibold text-[#111111] transition-all duration-200 hover:bg-[#e5e5e2]"
                >
                  <span>Open Full Directory</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/categories"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.04] px-5 py-2.5 text-xs font-semibold text-white transition-all duration-200 hover:bg-white hover:text-[#111111]"
                >
                  <span>Browse by Category</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Right Black-Framed Visual Stage */}
          <div className="relative flex flex-col justify-center gap-3 border-t border-white/10 bg-[#151517] p-5 sm:p-7 lg:border-t-0 lg:border-l">
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/image-background-remover"
                className="group relative h-32 overflow-hidden rounded-2xl border border-white/12 bg-[#1c1c1f]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/showcase/bg-boy-cutout.webp"
                  alt="Background Remover"
                  className="h-full w-full object-cover object-[50%_70%] transition-transform duration-500 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <span className="absolute bottom-2.5 left-3 text-[11px] font-bold text-white">
                  BG Remover
                </span>
              </Link>

              <Link
                href="/youtube-channel-analyzer"
                className="group relative h-32 overflow-hidden rounded-2xl border border-white/12 bg-[#1c1c1f]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/showcase/bento-youtube.webp"
                  alt="YouTube Analyzer"
                  className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <span className="absolute bottom-2.5 left-3 text-[11px] font-bold text-white">
                  YouTube Stats
                </span>
              </Link>

              <Link
                href="/song-identifier"
                className="group relative col-span-2 h-32 overflow-hidden rounded-2xl border border-white/12 bg-[#1c1c1f]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/showcase/bento-song.webp"
                  alt="Song Identifier"
                  className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <span className="absolute bottom-2.5 left-3 text-[11px] font-bold text-white">
                  Song Identifier &amp; Audio Studio
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>
      </RevealOnScroll>

      {/* 6. Educational Guides */}
      {blogPosts.length > 0 && (
        <RevealOnScroll>
        <section aria-labelledby="guides-heading">
          <div className="flex items-center justify-between gap-4">
            <h2
              id="guides-heading"
              className="text-xl font-extrabold tracking-[-0.035em] text-[var(--text-primary)] sm:text-2xl"
            >
              Guides &amp; SEO Resources
            </h2>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1 text-sm font-medium text-[var(--text-primary)] hover:underline underline-offset-4"
            >
              <span>All guides</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {blogPosts.slice(0, 3).map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 transition-all duration-200 hover:border-[#111111] hover:bg-[#111111]"
              >
                <p className="text-xs font-medium text-[var(--text-muted)] group-hover:text-white/65">
                  {post.publishedAt}
                </p>
                <h3 className="mt-1.5 text-base font-semibold text-[var(--text-primary)] group-hover:text-white">
                  {post.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-2 group-hover:text-white/75">
                  {post.excerpt}
                </p>
              </Link>
            ))}
          </div>
        </section>
        </RevealOnScroll>
      )}

      {/* 6B. Top Tools Rotating Orbit (Right Above FAQ) */}
      <RevealOnScroll>
        <TopToolsOrbitSection />
      </RevealOnScroll>

      {/* 7. Frequently Asked Questions */}
      <RevealOnScroll>
        <HomeFaqSection />
      </RevealOnScroll>
    </div>
  );
}
