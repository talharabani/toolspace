import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  HeroAnimatedPreview,
  HomeShowcaseClient,
  type ScenarioGroup,
} from "@/components/homepage/HomeShowcaseClient";
import { GlobalSearch } from "@/components/search/GlobalSearch";
import { ToolsDirectoryClient } from "@/components/tools/ToolsDirectoryClient";
import { getCategoryById } from "@/config/categories.registry";
import { getActiveCategoryGroups } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { getPopularTools, getPublishedTools } from "@/config/tools.registry";
import { blogPosts } from "@/content/blog/posts";
import { getSearchableTools } from "@/lib/utilities/search";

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
  const popularTools = getPopularTools(4);
  const activeCategories = getActiveCategoryGroups();
  const allPublished = getPublishedTools();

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

  const directoryTools = allPublished.map((tool) => ({
    id: tool.id,
    name: tool.name,
    slug: tool.slug,
    category: tool.category,
    categoryName: getCategoryById(tool.category)?.name ?? tool.category,
    shortDescription: tool.shortDescription,
    icon: tool.icon,
    searchKeywords: tool.searchKeywords,
    searchAliases: tool.searchAliases,
  }));

  const directoryCategories = activeCategories.map((group) => ({
    id: group.category.id,
    name: group.category.name,
    count: group.tools.length,
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 space-y-16">
      {/* 1. Split Hero Section */}
      <section
        aria-labelledby="hero-heading"
        className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
            {siteConfig.name} • Free Online Utilities
          </p>
          <h1
            id="hero-heading"
            className="mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-[42px] lg:leading-[1.12]"
          >
            Fast, free online tools for video, audio, PDF, images &amp; SEO
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
            {siteConfig.description} No mandatory registration, no credit limits,
            and zero paywalls—built by DevelopSuit.
          </p>

          <div className="mt-6">
            <GlobalSearch
              items={searchableTools}
              size="hero"
              placeholder="Search any tool (e.g. YouTube analyzer, song finder, email verifier, PDF)..."
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-medium text-[var(--text-muted)]">
              Try now:
            </span>
            {popularTools.map((tool) => (
              <Link
                key={tool.id}
                href={`/${tool.slug}`}
                className="rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-1 font-medium text-[var(--text-secondary)] hover:border-[#111111] hover:bg-[#111111] hover:text-white transition-colors"
              >
                {tool.name}
              </Link>
            ))}
          </div>
        </div>

        <HeroAnimatedPreview />
      </section>

      {/* 2, 3, 4: Interactive Scenarios, Feature Spotlights & Persona Tabs */}
      <HomeShowcaseClient scenarioGroups={scenarioGroups} />

      {/* 5. Full Searchable Directory */}
      <section aria-labelledby="directory-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="directory-heading"
              className="text-2xl font-bold tracking-tight text-[var(--text-primary)]"
            >
              Use any tool in one click
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Search or filter our complete collection of free online utilities.
            </p>
          </div>
          <Link
            href="/tools"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#111111] bg-[#111111] px-4 py-2 text-xs font-semibold text-white transition-all duration-200 hover:bg-white hover:text-[#111111]"
          >
            <span>Open Full Directory</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <ToolsDirectoryClient
          tools={directoryTools}
          categories={directoryCategories}
        />
      </section>

      {/* 6. Educational Guides */}
      {blogPosts.length > 0 && (
        <section aria-labelledby="guides-heading">
          <div className="flex items-center justify-between gap-4">
            <h2
              id="guides-heading"
              className="text-xl font-semibold text-[var(--text-primary)]"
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
                className="group rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[#111111] hover:bg-[#111111] hover:text-white"
              >
                <p className="text-xs font-medium text-[var(--text-muted)] group-hover:text-white/65">
                  {post.publishedAt}
                </p>
                <h3 className="mt-1.5 text-base font-semibold text-[var(--text-primary)] group-hover:text-white">
                  {post.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)] group-hover:text-white/75 line-clamp-2">
                  {post.excerpt}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
