"use client";

import { useMemo, useState } from "react";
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
}: {
  tools: DirectoryToolItem[];
  categories: DirectoryCategoryOption[];
  showSearch?: boolean;
}) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | "all">(
    "all"
  );
  const [filterText, setFilterText] = useState("");

  const filteredTools = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return tools.filter((tool) => {
      if (selectedCategory !== "all" && tool.category !== selectedCategory) {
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
  }, [tools, selectedCategory, filterText]);

  return (
    <div className="space-y-5">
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
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
              selectedCategory === "all"
                ? "bg-[var(--accent-primary)] text-white"
                : "border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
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
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                selectedCategory === cat.id
                  ? "bg-[var(--accent-primary)] text-white"
                  : "border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {cat.name} ({cat.count})
            </button>
          ))}
        </div>

        {/* Inline Directory Filter */}
        {showSearch && (
          <div className="relative w-full sm:w-64">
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
              className="h-9 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>
        )}
      </div>

      {filteredTools.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTools.map((tool) => (
            <Link
              key={tool.id}
              href={`/${tool.slug}`}
              className="group flex flex-col justify-between rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--accent-primary)]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--accent-primary)]">
                    <ToolIcon name={tool.icon} className="h-4 w-4" />
                  </span>
                  <span className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
                    {tool.categoryName}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                  {tool.name}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-2">
                  {tool.shortDescription}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)]">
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
          title="No tools match your filter"
          description="Try clearing the filter text or selecting a different category."
        />
      )}
    </div>
  );
}
