"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, Search, X, ArrowRight } from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { LanguageSwitcher } from "@/components/navigation/LanguageSwitcher";
import { GlobalSearch } from "@/components/search/GlobalSearch";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { VisitorRankPill } from "@/components/visitor/VisitorRankPill";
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

const CATEGORY_MEGA_GROUPS: { title: string; ids: string[] }[] = [
  { title: "Media & Video", ids: ["video", "audio"] },
  { title: "Images & Design", ids: ["images", "watermark"] },
  { title: "PDF & Docs", ids: ["pdf", "documents"] },
  { title: "AI, Writing & SEO", ids: ["ai", "writing", "text", "seo"] },
  {
    title: "Dev & Utilities",
    ids: [
      "developer",
      "calculators",
      "converters",
      "currency",
      "productivity",
      "educational",
      "utilities",
    ],
  },
];

export function HeaderClient({
  siteName,
  categories,
  searchableTools,
}: HeaderClientProps) {
  const { dict } = useLanguage();
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<"categories" | "resources" | null>(
    null
  );
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [headerSearchFocused, setHeaderSearchFocused] = useState(false);
  const [expandedMobileCat, setExpandedMobileCat] = useState<string | null>(
    categories[0]?.id ?? null
  );

  const navRef = useRef<HTMLDivElement>(null);
  const hoverCloseTimer = useRef<number | null>(null);

  function openMegaMenu(menu: "categories" | "resources") {
    if (hoverCloseTimer.current !== null) {
      window.clearTimeout(hoverCloseTimer.current);
      hoverCloseTimer.current = null;
    }
    setOpenMenu(menu);
  }

  function scheduleCloseMegaMenu() {
    if (hoverCloseTimer.current !== null) {
      window.clearTimeout(hoverCloseTimer.current);
    }
    hoverCloseTimer.current = window.setTimeout(() => {
      setOpenMenu(null);
    }, 120);
  }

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
    if (mobileDrawerOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [mobileDrawerOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-default)] bg-[var(--bg-surface)]/95 backdrop-blur-xs">
      <div
        ref={navRef}
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6"
      >
        {/* Brand */}
        <div className="flex items-center gap-4">
          <Link
            href="/"
            aria-label={siteName}
            className="flex items-center gap-2.5 shrink-0"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/brand-icon.svg"
              alt=""
              aria-hidden="true"
              className="h-8 w-8 shrink-0"
            />
            <span className="flex items-baseline gap-1.5">
              <span className="text-xl font-extrabold tracking-tight text-[var(--text-primary)] leading-none">
                {siteName}
              </span>
              <span className="hidden xl:inline text-[11px] font-medium text-[var(--text-muted)] translate-y-[1px] whitespace-nowrap">
                by DevelopSuit
              </span>
            </span>
          </Link>

          {/* Desktop Navigation — hides smoothly when header search is active */}
          <nav
            aria-label="Main navigation"
            className={`hidden lg:flex items-center gap-0.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              headerSearchFocused
                ? "lg:hidden opacity-0 pointer-events-none"
                : "opacity-100"
            }`}
          >
            <Link
              href="/"
              className={`whitespace-nowrap rounded-md px-2.5 py-2 text-sm font-medium transition-colors ${
                pathname === "/"
                  ? "bg-[#f1f1ef] text-[#111111] font-semibold"
                  : "text-[var(--text-secondary)] hover:bg-[#f1f1ef] hover:text-[#111111]"
              }`}
            >
              Home
            </Link>
            <div
              className="relative"
              onMouseEnter={() => openMegaMenu("categories")}
              onMouseLeave={scheduleCloseMegaMenu}
            >
              <button
                type="button"
                aria-expanded={openMenu === "categories"}
                aria-haspopup="true"
                onClick={() =>
                  setOpenMenu((prev) =>
                    prev === "categories" ? null : "categories"
                  )
                }
                className={`whitespace-nowrap inline-flex items-center gap-1 rounded-md px-2.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                  pathname === "/categories" ||
                  pathname.startsWith("/tools/") ||
                  openMenu === "categories"
                    ? "bg-[#f1f1ef] text-[#111111] font-semibold"
                    : "text-[var(--text-secondary)] hover:bg-[#f1f1ef] hover:text-[#111111]"
                }`}
              >
                <span>{dict.nav.categories}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    openMenu === "categories" ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {openMenu === "categories" && (
                <div
                  role="region"
                  aria-label="Tool categories"
                  className="fixed left-1/2 top-16 z-50 w-[min(94vw,960px)] -translate-x-1/2 pt-2"
                >
                  <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 shadow-xl">
                    <div className="grid grid-cols-5 gap-5">
                      {CATEGORY_MEGA_GROUPS.map((group) => {
                        const groupItems = categories.filter((c) =>
                          group.ids.includes(c.id)
                        );
                        if (groupItems.length === 0) return null;
                        return (
                          <div key={group.title} className="space-y-2.5">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] px-2">
                              {group.title}
                            </p>
                            <ul className="space-y-1">
                              {groupItems.map((cat) => (
                                <li key={cat.id}>
                                  <Link
                                    href={`/tools/${cat.slug}`}
                                    onClick={() => setOpenMenu(null)}
                                    className="group flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[#111111] hover:text-white"
                                  >
                                    <span className="flex items-center gap-2 min-w-0">
                                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[#111111] transition-colors group-hover:border-white/20 group-hover:bg-white/10 group-hover:text-white">
                                        <ToolIcon name={cat.icon} className="h-3.5 w-3.5" />
                                      </span>
                                      <span className="truncate">{cat.name}</span>
                                    </span>
                                    <span className="text-[10px] text-[var(--text-muted)] group-hover:text-white/70">
                                      {cat.toolCount}
                                    </span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[var(--border-default)] pt-4 text-xs">
                      <span className="text-[var(--text-muted)]">
                        Organized across {categories.length} active categories
                      </span>
                      <div className="flex items-center gap-3">
                        <Link
                          href="/categories"
                          onClick={() => setOpenMenu(null)}
                          className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)] hover:underline underline-offset-4"
                        >
                          <span>All categories</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                        <Link
                          href="/tools"
                          onClick={() => setOpenMenu(null)}
                          className="inline-flex items-center gap-1 rounded-md bg-[#111111] px-3 py-1.5 font-semibold text-white transition-colors hover:bg-[#2a2a2a]"
                        >
                          <span>All tools</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <Link
              href="/tools"
              className={`whitespace-nowrap rounded-md px-2.5 py-2 text-sm font-medium transition-colors ${
                pathname === "/tools"
                  ? "bg-[#f1f1ef] text-[#111111] font-semibold"
                  : "text-[var(--text-secondary)] hover:bg-[#f1f1ef] hover:text-[#111111]"
              }`}
            >
              {dict.nav.allTools}
            </Link>
            <div
              className="relative"
              onMouseEnter={() => openMegaMenu("resources")}
              onMouseLeave={scheduleCloseMegaMenu}
            >
              <button
                type="button"
                aria-expanded={openMenu === "resources"}
                aria-haspopup="true"
                onClick={() =>
                  setOpenMenu((prev) =>
                    prev === "resources" ? null : "resources"
                  )
                }
                className={`whitespace-nowrap inline-flex items-center gap-1 rounded-md px-2.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                  pathname.startsWith("/resources") || openMenu === "resources"
                    ? "bg-[#f1f1ef] text-[#111111] font-semibold"
                    : "text-[var(--text-secondary)] hover:bg-[#f1f1ef] hover:text-[#111111]"
                }`}
              >
                <span>Resources</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    openMenu === "resources" ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {openMenu === "resources" && (
                <div
                  role="region"
                  aria-label="Resources menu"
                  className="fixed left-1/2 top-16 z-50 w-[min(94vw,960px)] -translate-x-1/2 pt-2"
                >
                  <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 shadow-xl">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-[1fr_1fr_1fr_230px]">
                      {/* Column 1: LEARN */}
                      <div className="space-y-3">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          Learn
                        </p>
                        <ul className="space-y-2.5">
                          <li>
                            <Link
                              href="/blog"
                              onClick={() => setOpenMenu(null)}
                              className="group block rounded-lg p-1.5 -m-1.5 transition-colors hover:bg-[#f1f1ef]"
                            >
                              <div className="text-sm font-semibold text-[var(--text-primary)]">
                                Blog
                              </div>
                              <div className="text-xs text-[var(--text-muted)]">
                                Tips, SEO guides, and workflows
                              </div>
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/resources"
                              onClick={() => setOpenMenu(null)}
                              className="group block rounded-lg p-1.5 -m-1.5 transition-colors hover:bg-[#f1f1ef]"
                            >
                              <div className="text-sm font-semibold text-[var(--text-primary)]">
                                Help &amp; Resources
                              </div>
                              <div className="text-xs text-[var(--text-muted)]">
                                Guides, hashtags &amp; tool links
                              </div>
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/resources/launching-promptcraft-multilingual-ai-prompt-generator"
                              onClick={() => setOpenMenu(null)}
                              className="group block rounded-lg p-1.5 -m-1.5 transition-colors hover:bg-[#f1f1ef]"
                            >
                              <div className="text-sm font-semibold text-[var(--text-primary)]">
                                What&apos;s new
                              </div>
                              <div className="text-xs text-[var(--text-muted)]">
                                The latest tools and releases
                              </div>
                            </Link>
                          </li>
                        </ul>
                      </div>

                      {/* Column 2: FREE TOOLS */}
                      <div className="space-y-3">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          Free Tools
                        </p>
                        <ul className="space-y-2.5">
                          <li>
                            <Link
                              href="/promptcraft"
                              onClick={() => setOpenMenu(null)}
                              className="block rounded-lg p-1.5 -m-1.5 transition-colors hover:bg-[#f1f1ef]"
                            >
                              <div className="text-sm font-semibold text-[var(--text-primary)]">
                                PromptCraft AI
                              </div>
                              <div className="text-xs text-[var(--text-muted)]">
                                Image &amp; video prompt generator
                              </div>
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/currency-converter"
                              onClick={() => setOpenMenu(null)}
                              className="block rounded-lg p-1.5 -m-1.5 transition-colors hover:bg-[#f1f1ef]"
                            >
                              <div className="text-sm font-semibold text-[var(--text-primary)]">
                                Currency Converter
                              </div>
                              <div className="text-xs text-[var(--text-muted)]">
                                Live exchange rates &amp; conversions
                              </div>
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/image-background-remover"
                              onClick={() => setOpenMenu(null)}
                              className="block rounded-lg p-1.5 -m-1.5 transition-colors hover:bg-[#f1f1ef]"
                            >
                              <div className="text-sm font-semibold text-[var(--text-primary)]">
                                Background Remover
                              </div>
                              <div className="text-xs text-[var(--text-muted)]">
                                Clean cutouts in your browser
                              </div>
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/youtube-channel-analyzer"
                              onClick={() => setOpenMenu(null)}
                              className="block rounded-lg p-1.5 -m-1.5 transition-colors hover:bg-[#f1f1ef]"
                            >
                              <div className="text-sm font-semibold text-[var(--text-primary)]">
                                YouTube Analyzer
                              </div>
                              <div className="text-xs text-[var(--text-muted)]">
                                Monthly views &amp; RPM insights
                              </div>
                            </Link>
                          </li>
                        </ul>
                      </div>

                      {/* Column 3: TRUST */}
                      <div className="space-y-3">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          Trust
                        </p>
                        <ul className="space-y-2.5">
                          <li>
                            <Link
                              href="/about"
                              onClick={() => setOpenMenu(null)}
                              className="block rounded-lg p-1.5 -m-1.5 transition-colors hover:bg-[#f1f1ef]"
                            >
                              <div className="text-sm font-semibold text-[var(--text-primary)]">
                                About OmniTools
                              </div>
                              <div className="text-xs text-[var(--text-muted)]">
                                Engineered by DevelopSuit
                              </div>
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/contact"
                              onClick={() => setOpenMenu(null)}
                              className="block rounded-lg p-1.5 -m-1.5 transition-colors hover:bg-[#f1f1ef]"
                            >
                              <div className="text-sm font-semibold text-[var(--text-primary)]">
                                Security &amp; Support
                              </div>
                              <div className="text-xs text-[var(--text-muted)]">
                                How we protect your data
                              </div>
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/privacy-policy"
                              onClick={() => setOpenMenu(null)}
                              className="block rounded-lg p-1.5 -m-1.5 transition-colors hover:bg-[#f1f1ef]"
                            >
                              <div className="text-sm font-semibold text-[var(--text-primary)]">
                                Privacy Policy
                              </div>
                              <div className="text-xs text-[var(--text-muted)]">
                                Browser-first privacy commitment
                              </div>
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/terms-of-service"
                              onClick={() => setOpenMenu(null)}
                              className="block rounded-lg p-1.5 -m-1.5 transition-colors hover:bg-[#f1f1ef]"
                            >
                              <div className="text-sm font-semibold text-[var(--text-primary)]">
                                Terms &amp; Copyright
                              </div>
                              <div className="text-xs text-[var(--text-muted)]">
                                Usage policies &amp; compliance
                              </div>
                            </Link>
                          </li>
                        </ul>
                      </div>

                      {/* Column 4: Visual Feature Card */}
                      <Link
                        href="/resources"
                        onClick={() => setOpenMenu(null)}
                        className="group relative flex min-h-[210px] flex-col justify-end overflow-hidden rounded-xl border border-[#222222] bg-[#0e0e0e] p-4 text-white"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/showcase/suite-image.webp"
                          alt="What's new on OmniTools"
                          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-75 transition-transform duration-500 group-hover:scale-105"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0e0e0e]/95 via-[#0e0e0e]/45 to-transparent"
                        />
                        <div className="relative z-10 space-y-1">
                          <div className="text-base font-bold">What&apos;s new</div>
                          <div className="text-xs text-white/75">
                            The latest tools and updates
                          </div>
                          <div className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-white group-hover:underline underline-offset-4">
                            <span>See what&apos;s new</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </div>
                        </div>
                      </Link>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[var(--border-default)] pt-4 text-xs">
                      <Link
                        href="/tools"
                        onClick={() => setOpenMenu(null)}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#111111] px-3.5 py-2 font-semibold text-white transition-colors hover:bg-[#2a2a2a]"
                      >
                        <span>Explore All Tools</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      <Link
                        href="/resources"
                        onClick={() => setOpenMenu(null)}
                        className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)] hover:underline underline-offset-4"
                      >
                        <span>Open Resources Hub</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <Link
              href="/blog"
              className={`whitespace-nowrap rounded-md px-2.5 py-2 text-sm font-medium transition-colors ${
                pathname.startsWith("/blog")
                  ? "bg-[#f1f1ef] text-[#111111] font-semibold"
                  : "text-[var(--text-secondary)] hover:bg-[#f1f1ef] hover:text-[#111111]"
              }`}
            >
              {dict.nav.guides}
            </Link>
            <Link
              href="/about"
              className={`whitespace-nowrap rounded-md px-2.5 py-2 text-sm font-medium transition-colors ${
                pathname === "/about"
                  ? "bg-[#f1f1ef] text-[#111111] font-semibold"
                  : "text-[var(--text-secondary)] hover:bg-[#f1f1ef] hover:text-[#111111]"
              }`}
            >
              {dict.nav.about}
            </Link>
          </nav>
        </div>

        {/* Desktop Search + Language Switcher + Mobile Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            className={`hidden md:block transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              headerSearchFocused
                ? "w-72 lg:w-[440px] xl:w-[540px]"
                : "w-40 lg:w-44 xl:w-48"
            }`}
          >
            <GlobalSearch
              items={searchableTools}
              placeholder={dict.nav.searchPlaceholder}
              onOpenChange={setHeaderSearchFocused}
            />
          </div>

          <VisitorRankPill />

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
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/"
                onClick={() => setMobileDrawerOpen(false)}
                className="rounded-md border border-[var(--border-default)] px-3 py-2.5 text-center text-sm font-medium text-[var(--text-primary)] hover:bg-[#111111] hover:text-white"
              >
                Home
              </Link>
              <Link
                href="/categories"
                onClick={() => setMobileDrawerOpen(false)}
                className="rounded-md border border-[var(--border-default)] px-3 py-2.5 text-center text-sm font-medium text-[var(--text-primary)] hover:bg-[#111111] hover:text-white"
              >
                {dict.nav.categories}
              </Link>
            </div>
            <Link
              href="/tools"
              onClick={() => setMobileDrawerOpen(false)}
              className="block rounded-md border border-[var(--border-default)] px-3 py-2.5 text-center text-sm font-medium text-[var(--text-primary)] hover:bg-[#111111] hover:text-white"
            >
              {dict.nav.allTools}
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
                href="/resources"
                onClick={() => setMobileDrawerOpen(false)}
                className="block rounded-md px-3 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
              >
                Resources
              </Link>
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
