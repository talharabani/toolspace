"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { EmptyState } from "@/components/ui/Primitives";
import type { CategoryId, ToolIconName } from "@/types/tools";

export interface DirectoryToolItem {
  id: string;
  name: string;
  slug: string;
  category: CategoryId;
  categoryName: string;
  shortDescription: string;
  icon: ToolIconName;
  searchKeywords: string[];
  searchAliases: string[];
}

export interface DirectoryCategoryOption {
  id: CategoryId;
  name: string;
  count: number;
}

export function ToolsDirectoryClient({
  tools,
  categories,
  showSearch = true,
  showCategoryFilters = true,
}: {
  tools: DirectoryToolItem[];
  categories: DirectoryCategoryOption[];
  showSearch?: boolean;
  showCategoryFilters?: boolean;
}) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | "all">(
    "all"
  );
  const [filterText, setFilterText] = useState("");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) {
      setFilterText(q);
    }
  }, []);

  const filteredTools = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return tools.filter((tool) => {
      if (
        showCategoryFilters &&
        selectedCategory !== "all" &&
        tool.category !== selectedCategory
      ) {
        return false;
      }
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.shortDescription.toLowerCase().includes(q) ||
        tool.categoryName.toLowerCase().includes(q) ||
        tool.searchKeywords.some((k) => k.toLowerCase().includes(q)) ||
        tool.searchAliases.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [tools, selectedCategory, filterText, showCategoryFilters]);

  return (
    <div className="space-y-6">
      {showCategoryFilters ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Category Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter tools by category"
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "all"}
              onClick={() => setSelectedCategory("all")}
              className={`rounded-md border px-3 py-1.5 text-sm font-medium transition-all duration-200 cursor-pointer ${
                selectedCategory === "all"
                  ? "border-[#111111] bg-[#111111] text-white"
                  : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[#111111] hover:bg-[#111111] hover:text-white"
              }`}
            >
              All ({tools.length})
            </button>

            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-md border px-3 py-1.5 text-sm font-medium transition-all duration-200 cursor-pointer ${
                  selectedCategory === cat.id
                    ? "border-[#111111] bg-[#111111] text-white"
                    : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[#111111] hover:bg-[#111111] hover:text-white"
                }`}
              >
                {cat.name} ({cat.count})
              </button>
            ))}
          </div>

          {showSearch && (
            <div className="relative w-full sm:w-64 shrink-0">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Filter directory..."
                aria-label="Filter tools directory"
                className="h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#111111] focus:outline-none"
              />
            </div>
          )}
        </div>
      ) : (
        /* Full-width prominent search bar for All Tools page */
        showSearch && (
          <div className="relative w-full">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Search all tools by name or keyword (e.g. YouTube, Song, PDF, Background Remover, Email)..."
              aria-label="Search all tools"
              className="h-12 w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] pl-11 pr-4 text-sm sm:text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] shadow-xs focus:border-[#111111] focus:outline-none"
            />
          </div>
        )
      )}

      {filteredTools.length > 0 ? (
        <div
          className={`grid gap-4 grid-cols-1 sm:grid-cols-2 ${
            showCategoryFilters ? "lg:grid-cols-3" : "lg:grid-cols-3 xl:grid-cols-4"
          }`}
        >
          {filteredTools.map((tool) => (
            <Link
              key={tool.id}
              href={`/${tool.slug}`}
              className="group flex flex-col justify-between rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 transition-all duration-200 hover:border-[#111111] hover:bg-[#111111]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[#111111] transition-colors group-hover:border-white/20 group-hover:bg-white/10 group-hover:text-white">
                    <ToolIcon name={tool.icon} className="h-4 w-4" />
                  </span>
                  {showCategoryFilters && (
                    <span className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)] transition-colors group-hover:bg-white/15 group-hover:text-white/90">
                      {tool.categoryName}
                    </span>
                  )}
                </div>
                <h3 className="mt-3 text-base font-semibold text-[var(--text-primary)] group-hover:text-white">
                  {tool.name}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-2 group-hover:text-white/75">
                  {tool.shortDescription}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-primary)] group-hover:text-white">
                <span>Open tool</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No tools match your search"
          description="Try clearing the search query or checking a different keyword."
        />
      )}
    </div>
  );
}
