"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { EmptyState } from "@/components/ui/Primitives";
import type { ResourceKind } from "@/content/resources/entries";

export interface UnifiedResourceCard {
  slug: string;
  href: string;
  title: string;
  summary: string;
  kind: ResourceKind;
  publishedAt: string;
  readTime: string;
  hashtags: string[];
  toolLinks: { name: string; slug: string }[];
}

const KIND_LABELS: Record<ResourceKind | "all", string> = {
  all: "All Resources",
  launch: "New Tool Launches",
  blog: "Blogs & Guides",
  roadmap: "Platform & Roadmap",
};

export function ResourcesHubClient({
  items,
  allHashtags,
}: {
  items: UnifiedResourceCard[];
  allHashtags: string[];
}) {
  const [selectedKind, setSelectedKind] = useState<ResourceKind | "all">("all");
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedKind !== "all" && item.kind !== selectedKind) return false;
      if (selectedTag !== "all" && !item.hashtags.includes(selectedTag)) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.hashtags.some((h) => h.toLowerCase().includes(q)) ||
        item.toolLinks.some((t) => t.name.toLowerCase().includes(q))
      );
    });
  }, [items, selectedKind, selectedTag, query]);

  return (
    <div className="space-y-6">
      {/* Filter Tabs + Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" aria-label="Filter resources" className="flex flex-wrap gap-2">
          {(["all", "launch", "blog", "roadmap"] as const).map((kind) => {
            const active = selectedKind === kind;
            return (
              <button
                key={kind}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedKind(kind)}
                className={`rounded-md border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? "border-[#111111] bg-[#111111] text-white"
                    : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[#111111] hover:bg-[#111111] hover:text-white"
                }`}
              >
                {KIND_LABELS[kind]}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search blogs, launches, #tags..."
            aria-label="Search resources"
            className="h-9 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#111111] focus:outline-none"
          />
        </div>
      </div>

      {/* Hashtag Chips */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setSelectedTag("all")}
          className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
            selectedTag === "all"
              ? "border-[#111111] bg-[#111111] text-white"
              : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[#111111] hover:text-[#111111]"
          }`}
        >
          All Tags
        </button>
        {allHashtags.map((tag) => {
          const active = selectedTag === tag;
          return (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(active ? "all" : tag)}
              className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "border-[#111111] bg-[#111111] text-white"
                  : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[#111111] hover:text-[#111111]"
              }`}
            >
              {tag}
            </button>
          );
        })}
      </div>

      {/* Resource Cards */}
      {filtered.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={`${item.kind}-${item.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 transition-all duration-200 hover:border-[#111111] hover:bg-[#111111]"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 font-semibold uppercase tracking-wider text-[10px] text-[var(--text-primary)] transition-colors group-hover:bg-white/15 group-hover:text-white">
                    {KIND_LABELS[item.kind]}
                  </span>
                  <span className="text-[var(--text-muted)] group-hover:text-white/65">
                    {item.publishedAt} &middot; {item.readTime}
                  </span>
                </div>

                <Link href={item.href} className="block mt-3">
                  <h2 className="text-lg font-bold leading-snug text-[var(--text-primary)] group-hover:text-white">
                    {item.title}
                  </h2>
                </Link>

                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-3 group-hover:text-white/75">
                  {item.summary}
                </p>

                {/* Hashtags */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.hashtags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[var(--border-default)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)] transition-colors group-hover:border-white/20 group-hover:text-white/80"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[var(--border-default)] group-hover:border-white/15 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {item.toolLinks.slice(0, 2).map((t) => (
                    <Link
                      key={t.slug}
                      href={`/${t.slug}`}
                      className="rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-primary)] transition-colors group-hover:border-white/25 group-hover:bg-white/10 group-hover:text-white hover:underline"
                    >
                      {t.name}
                    </Link>
                  ))}
                </div>

                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-primary)] group-hover:text-white"
                >
                  <span>Read more</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No matching resources"
          description="Try clearing your search or selecting All Tags."
        />
      )}
    </div>
  );
}
