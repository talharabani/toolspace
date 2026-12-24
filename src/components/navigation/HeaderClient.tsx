"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { LanguageSwitcher } from "@/components/navigation/LanguageSwitcher";
import { GlobalSearch } from "@/components/search/GlobalSearch";
import { ToolIcon } from "@/components/ui/ToolIcon";
import type { SearchableToolItem } from "@/lib/utilities/search";
import type { ToolIconName } from "@/types/tools";

export interface NavCategoryItem {
  id: string;
  name: string;
  slug: string;
  icon: ToolIconName;
  toolCount: number;
  tools: {
    id: string;
    name: string;
    slug: string;
  }[];
}

export interface NavPopularItem {
  id: string;
  name: string;
  slug: string;
  icon: ToolIconName;
}

interface HeaderClientProps {
  siteName: string;
  categories: NavCategoryItem[];
  popularTools: NavPopularItem[];
  searchableTools: SearchableToolItem[];
}

export function HeaderClient({
  siteName,
  categories,
  popularTools,
  searchableTools,
}: HeaderClientProps) {
  const { dict } = useLanguage();
  const [openMenu, setOpenMenu] = useState<"categories" | "popular" | null>(
    null
  );
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [expandedMobileCat, setExpandedMobileCat] = useState<string | null>(
    categories[0]?.id ?? null
  );

  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileDrawerOpen(false);
        setMobileSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    const shouldLock = openMenu !== null || mobileDrawerOpen;
    if (shouldLock) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [openMenu, mobileDrawerOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-default)] bg-[var(--bg-surface)]/95 backdrop-blur-xs">
      <div
        ref={navRef}
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6"
      >
        {/* Brand */}
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-[var(--text-primary)]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--accent-primary)] text-xs font-bold text-white">
              TS
            </span>
            <span>{siteName}</span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
            <Link
              href="/tools"
              className="rounded-md px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
            >
              {dict.nav.allTools}
            </Link>

            {/* Categories Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === "categories"}
                onClick={() =>
                  setOpenMenu(openMenu === "categories" ? null : "categories")
                }
                className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <span>{dict.nav.categories}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    openMenu === "categories" ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {openMenu === "categories" && (
                <div className="absolute left-0 top-full mt-2 max-h-[calc(100dvh-5.5rem)] w-80 overflow-y-auto overscroll-contain rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-3 shadow-md">
                  <div className="mb-2 flex items-center justify-between px-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      {dict.nav.activeCategories}
                    </span>
                    <Link
                      href="/tools"
                      onClick={() => setOpenMenu(null)}
                      className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
                    >
                      {dict.nav.viewDirectory}
                    </Link>
                  </div>
                  <ul className="space-y-1">
                    {categories.map((cat) => (
                      <li key={cat.id}>
                        <Link
                          href={`/tools/${cat.slug}`}
                          onClick={() => setOpenMenu(null)}
                          className="flex items-center justify-between rounded-md px-2.5 py-2 text-sm hover:bg-[var(--bg-subtle)] transition-colors"
                        >
                          <span className="flex items-center gap-2.5 font-medium text-[var(--text-primary)]">
                            <ToolIcon
                              name={cat.icon}
                              className="h-4 w-4 text-[var(--accent-primary)]"
                            />
                            {cat.name}
                          </span>
                          <span className="text-xs text-[var(--text-muted)]">
                            {cat.toolCount} {cat.toolCount === 1 ? "tool" : "tools"}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Popular Tools Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === "popular"}
                onClick={() =>
                  setOpenMenu(openMenu === "popular" ? null : "popular")
                }
                className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <span>{dict.nav.popularTools}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    openMenu === "popular" ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {openMenu === "popular" && (
                <div className="absolute left-0 top-full mt-2 max-h-[calc(100dvh-5.5rem)] w-72 overflow-y-auto overscroll-contain rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-2 shadow-md">
                  <ul className="space-y-0.5">
                    {popularTools.map((tool) => (
                      <li key={tool.id}>
                        <Link
                          href={`/${tool.slug}`}
                          onClick={() => setOpenMenu(null)}
                          className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
                        >
                          <ToolIcon
                            name={tool.icon}
                            className="h-4 w-4 text-[var(--accent-primary)]"
                          />
                          <span className="truncate">{tool.name}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <Link
              href="/blog"
              className="rounded-md px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
            >
              {dict.nav.guides}
            </Link>
            <Link
              href="/about"
              className="rounded-md px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
            >
              {dict.nav.about}
            </Link>
          </nav>
        </div>

        {/* Desktop Search + Language Switcher + Mobile Controls */}
        <div className="flex items-center gap-2">
          <div className="hidden md:block w-56 lg:w-64">
            <GlobalSearch items={searchableTools} placeholder={dict.nav.searchPlaceholder} />
          </div>

          <div className="hidden sm:block">
            <LanguageSwitcher />
          </div>
          <div className="sm:hidden">
            <LanguageSwitcher compact />
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileSearchOpen((v) => !v);
              setMobileDrawerOpen(false);
            }}
            aria-label="Toggle search"
            aria-expanded={mobileSearchOpen}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-[var(--border-default)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] md:hidden cursor-pointer"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileDrawerOpen((v) => !v);
              setMobileSearchOpen(false);
            }}
            aria-label={mobileDrawerOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileDrawerOpen}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-[var(--border-default)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] lg:hidden cursor-pointer"
          >
            {mobileDrawerOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Search Bar */}
      {mobileSearchOpen && (
        <div className="border-t border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-3 md:hidden">
          <GlobalSearch
            items={searchableTools}
            autoFocus
            onSelect={() => setMobileSearchOpen(false)}
          />
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <nav
          aria-label="Mobile navigation"
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-4 lg:hidden"
        >
          <div className="space-y-3">
            <Link
              href="/tools"
              onClick={() => setMobileDrawerOpen(false)}
              className="block rounded-md px-3 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            >
              All Tools Directory
            </Link>

            <div className="border-t border-[var(--border-default)] pt-2">
              <p className="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Categories
              </p>
              {categories.map((cat) => {
                const isExpanded = expandedMobileCat === cat.id;
                return (
                  <div key={cat.id} className="mt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedMobileCat(isExpanded ? null : cat.id)
                      }
                      aria-expanded={isExpanded}
                      className="flex w-full items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                    >
                      <span className="flex items-center gap-2">
                        <ToolIcon
                          name={cat.icon}
                          className="h-4 w-4 text-[var(--accent-primary)]"
                        />
                        {cat.name}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isExpanded && (
                      <ul className="ml-6 mt-1 space-y-1 border-l border-[var(--border-default)] pl-3">
                        {cat.tools.map((tool) => (
                          <li key={tool.id}>
                            <Link
                              href={`/${tool.slug}`}
                              onClick={() => setMobileDrawerOpen(false)}
                              className="block rounded-md px-2.5 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                            >
                              {tool.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="border-t border-[var(--border-default)] pt-2 space-y-1">
              <Link
                href="/blog"
                onClick={() => setMobileDrawerOpen(false)}
                className="block rounded-md px-3 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
              >
                Guides &amp; Blog
              </Link>
              <Link
                href="/about"
                onClick={() => setMobileDrawerOpen(false)}
                className="block rounded-md px-3 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
              >
                About
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileDrawerOpen(false)}
                className="block rounded-md px-3 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
              >
                Contact
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
