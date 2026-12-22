import Link from "next/link";
import { ArrowRight, Check, Lock, Smartphone, Zap } from "lucide-react";
import { GlobalSearch } from "@/components/search/GlobalSearch";
import { ToolCard } from "@/components/tools/ToolCard";
import { ToolsDirectoryClient } from "@/components/tools/ToolsDirectoryClient";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { getCategoryById } from "@/config/categories.registry";
import { getActiveCategoryGroups } from "@/config/navigation";
import {
  getPopularTools,
  getPublishedTools,
  getRecentTools,
} from "@/config/tools.registry";
import { blogPosts } from "@/content/blog/posts";
import { getSearchableTools } from "@/lib/utilities/search";

export default function HomePage() {
  const searchableTools = getSearchableTools();
  const popularTools = getPopularTools(4);
  const recentTools = getRecentTools(4);
  const activeCategories = getActiveCategoryGroups();
  const allPublished = getPublishedTools();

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
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 space-y-14">
      {/* 1. Hero Section */}
      <section aria-labelledby="hero-heading" className="max-w-3xl">
        <h1
          id="hero-heading"
          className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl"
        >
          Free, fast online tools for everyday tasks
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
          Practical browser utilities with no registration, no subscriptions, and
          no paywalls. Search for a tool below or jump straight into a popular
          utility.
        </p>

        <div className="mt-6">
          <GlobalSearch
            items={searchableTools}
            size="hero"
            placeholder="Search tools (e.g. Pinterest video downloader, TikTok, YouTube)..."
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-medium text-[var(--text-muted)]">
            Quick access:
          </span>
          {popularTools.map((tool) => (
            <Link
              key={tool.id}
              href={`/${tool.slug}`}
              className="rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-1 font-medium text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)] transition-colors"
            >
              {tool.name}
            </Link>
          ))}
        </div>
      </section>

      {/* 2. Popular Tools */}
      <section aria-labelledby="popular-tools-heading">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="popular-tools-heading"
            className="text-xl font-semibold text-[var(--text-primary)]"
          >
            Popular Tools
          </h2>
          <Link
            href="/tools"
            className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent-primary)] hover:underline underline-offset-4"
          >
            <span>All tools</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {popularTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </section>

      {/* 3. Browse by Category (Active Categories Only) */}
      <section aria-labelledby="categories-heading">
        <h2
          id="categories-heading"
          className="text-xl font-semibold text-[var(--text-primary)]"
        >
          Browse by Category
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {activeCategories.map(({ category, tools }) => (
            <Link
              key={category.id}
              href={`/tools/${category.slug}`}
              className="group rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--accent-primary)]"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--accent-primary)]">
                  <ToolIcon name={category.icon} className="h-4 w-4" />
                </span>
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  {tools.length} {tools.length === 1 ? "tool" : "tools"}
                </span>
              </div>
              <h3 className="mt-3 text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                {category.name}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {category.shortDescription}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. All Tools Directory */}
      <section aria-labelledby="directory-heading">
        <h2
          id="directory-heading"
          className="text-xl font-semibold text-[var(--text-primary)]"
        >
          All Tools Directory
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Filter all currently published utilities by category or keyword.
        </p>
        <div className="mt-4">
          <ToolsDirectoryClient
            tools={directoryTools}
            categories={directoryCategories}
          />
        </div>
      </section>

      {/* 5. Recently Added Tools */}
      <section aria-labelledby="recent-tools-heading">
        <h2
          id="recent-tools-heading"
          className="text-xl font-semibold text-[var(--text-primary)]"
        >
          Recently Added Tools
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {recentTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </section>

      {/* 6. Platform Benefits */}
      <section
        aria-labelledby="benefits-heading"
        className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 sm:p-8"
      >
        <h2
          id="benefits-heading"
          className="text-xl font-semibold text-[var(--text-primary)]"
        >
          Built for practical everyday use
        </h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Check className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Always Free</span>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Core tools remain free to use with no credit limits or paid tiers.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Zap className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>No Account Needed</span>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Open a tool, run your task, and move on without signing up.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Lock className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Privacy-Conscious</span>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Inspected links and temporary streams are not permanently stored.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Smartphone className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Mobile &amp; Desktop</span>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Designed to work cleanly across phones, tablets, and desktops.
            </p>
          </div>
        </div>
      </section>

      {/* 7. Educational Content */}
      {blogPosts.length > 0 && (
        <section aria-labelledby="guides-heading">
          <div className="flex items-center justify-between gap-4">
            <h2
              id="guides-heading"
              className="text-xl font-semibold text-[var(--text-primary)]"
            >
              Guides &amp; Documentation
            </h2>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent-primary)] hover:underline underline-offset-4"
            >
              <span>All guides</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {blogPosts.slice(0, 2).map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--accent-primary)]"
              >
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  {post.publishedAt}
                </p>
                <h3 className="mt-1.5 text-base font-semibold text-[var(--text-primary)]">
                  {post.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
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
