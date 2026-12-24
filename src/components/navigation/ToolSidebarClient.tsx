"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Clock, LayoutGrid } from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { ToolIcon } from "@/components/ui/ToolIcon";
import type { ToolIconName } from "@/types/tools";

interface SidebarTool {
  id: string;
  name: string;
  slug: string;
  icon: ToolIconName;
}

interface SidebarCategory {
  id: string;
  name: string;
  slug: string;
  icon: ToolIconName;
  toolCount: number;
  tools: SidebarTool[];
}

interface ToolSidebarClientProps {
  categories: SidebarCategory[];
  totalTools: number;
  popularSlugs: string[];
}

const RECENT_STORAGE_KEY = "toolspace_recent_tools";
const MAX_RECENT = 6;

export function ToolSidebarClient({
  categories,
  totalTools,
  popularSlugs,
}: ToolSidebarClientProps) {
  const pathname = usePathname();
  const { dict } = useLanguage();

  const toolBySlug = useMemo(() => {
    const map = new Map<string, { tool: SidebarTool; categoryId: string }>();
    for (const cat of categories) {
      for (const tool of cat.tools) {
        map.set(tool.slug, { tool, categoryId: cat.id });
      }
    }
    return map;
  }, [categories]);

  const activeSlug = pathname.startsWith("/") ? pathname.slice(1).split("/")[0] : "";
  const activeToolEntry = toolBySlug.get(activeSlug);
  const activeCategoryFromPath = pathname.startsWith("/tools/")
    ? pathname.replace("/tools/", "").split("/")[0]
    : undefined;

  const [expandedCat, setExpandedCat] = useState<string | null>(
    activeToolEntry?.categoryId ?? activeCategoryFromPath ?? categories[0]?.id ?? null
  );
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);

  // Load and track recently used tools in localStorage
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
        const parsed = raw ? (JSON.parse(raw) as unknown) : [];
        let list = Array.isArray(parsed)
          ? parsed.filter((s): s is string => typeof s === "string" && toolBySlug.has(s))
          : [];

        if (activeToolEntry) {
          list = [
            activeToolEntry.tool.slug,
            ...list.filter((s) => s !== activeToolEntry.tool.slug),
          ].slice(0, MAX_RECENT);
          window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(list));
          setExpandedCat(activeToolEntry.categoryId);
        } else if (activeCategoryFromPath) {
          setExpandedCat(activeCategoryFromPath);
        }

        setRecentSlugs(list);
      } catch {
        // Ignore storage errors
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [activeToolEntry, activeCategoryFromPath, toolBySlug]);

  const recentTools = useMemo(() => {
    const slugs = recentSlugs.length > 0 ? recentSlugs : popularSlugs;
    return slugs
      .map((s) => toolBySlug.get(s)?.tool)
      .filter((t): t is SidebarTool => Boolean(t));
  }, [recentSlugs, popularSlugs, toolBySlug]);

  return (
    <aside
      aria-label="Tools sidebar"
      className="hidden lg:flex lg:w-72 lg:shrink-0 lg:flex-col border-r border-[var(--border-default)] bg-[var(--bg-surface)] lg:sticky lg:top-16 lg:h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain"
    >
      <div className="p-3 space-y-4">
        {/* All Tools Top Link */}
        <Link
          href="/tools"
          className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
            pathname === "/tools"
              ? "bg-[var(--accent-primary)] text-white"
              : "bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-default)] hover:border-[var(--accent-primary)]"
          }`}
        >
          <span className="flex items-center gap-2">
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            <span>{dict.nav.allTools}</span>
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
              pathname === "/tools"
                ? "bg-white/20 text-white"
                : "bg-[var(--bg-subtle)] text-[var(--text-muted)]"
            }`}
          >
            {totalTools}
          </span>
        </Link>

        {/* Recently Used Tools */}
        {recentTools.length > 0 ? (
          <div>
            <div className="mb-1.5 flex items-center gap-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              <Clock className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>
                {recentSlugs.length > 0 ? "Recently Used" : dict.nav.popularTools}
              </span>
            </div>
            <ul className="space-y-0.5">
              {recentTools.map((tool) => {
                const isActive = pathname === `/${tool.slug}`;
                return (
                  <li key={`recent-${tool.id}`}>
                    <Link
                      href={`/${tool.slug}`}
                      className={`flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        isActive
                          ? "bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <ToolIcon
                        name={tool.icon}
                        className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]"
                      />
                      <span className="truncate">{tool.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}

        {/* Category-wise Tools Accordion */}
        <div className="border-t border-[var(--border-default)] pt-3">
          <div className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {dict.nav.categories}
          </div>
          <div className="space-y-1">
            {categories.map((cat) => {
              const isOpen = expandedCat === cat.id;
              return (
                <div key={cat.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedCat(isOpen ? null : cat.id)}
                    className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                      isOpen
                        ? "bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <ToolIcon
                        name={cat.icon}
                        className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]"
                      />
                      <span className="truncate">{cat.name}</span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[11px] font-normal text-[var(--text-muted)]">
                        {cat.toolCount}
                      </span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 text-[var(--text-muted)] transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </span>
                  </button>

                  {isOpen ? (
                    <ul className="ml-3 mt-1 space-y-0.5 border-l border-[var(--border-default)] pl-2.5">
                      {cat.tools.map((tool) => {
                        const isActive = pathname === `/${tool.slug}`;
                        return (
                          <li key={tool.id}>
                            <Link
                              href={`/${tool.slug}`}
                              className={`block rounded-md px-2 py-1.5 text-xs transition-colors truncate ${
                                isActive
                                  ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent-primary)]"
                                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                              }`}
                            >
                              {tool.name}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
}
