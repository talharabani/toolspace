import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Primitives";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { getActiveCategoryGroups } from "@/config/navigation";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Tool Categories",
  description: `Browse all tool categories on ${siteConfig.name} — Video, Audio, Images, PDF, AI, Writing, Developer, SEO, and Calculators.`,
  alternates: {
    canonical: `${siteConfig.url}/categories`,
  },
};

export default function CategoriesPage() {
  const activeCategories = getActiveCategoryGroups();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 space-y-8">
      <div>
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Categories" }]} />
        <header className="mt-2 max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Browse by Category
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)]">
            Select a category from the sidebar or cards below to explore its
            dedicated utilities.
          </p>
        </header>
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {activeCategories.map(({ category, tools }) => (
          <Link
            key={category.id}
            href={`/tools/${category.slug}`}
            className="group flex flex-col justify-between rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 transition-all duration-200 hover:border-[#111111] hover:bg-[#111111] hover:text-white active:bg-[#111111] active:text-white"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors group-hover:border-white/20 group-hover:bg-white/10 group-hover:text-white">
                  <ToolIcon name={category.icon} className="h-4 w-4" />
                </span>
                <span className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)] transition-colors group-hover:bg-white/15 group-hover:text-white/90">
                  {tools.length} {tools.length === 1 ? "tool" : "tools"}
                </span>
              </div>
              <h2 className="mt-3.5 text-base font-semibold text-[var(--text-primary)] transition-colors group-hover:text-white">
                {category.name}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)] transition-colors group-hover:text-white/75 line-clamp-2">
                {category.shortDescription}
              </p>
            </div>
            <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-primary)] transition-colors group-hover:text-white">
              <span>View {category.name}</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
