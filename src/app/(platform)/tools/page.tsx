import type { Metadata } from "next";
import { ToolsDirectoryClient } from "@/components/tools/ToolsDirectoryClient";
import { Breadcrumbs } from "@/components/ui/Primitives";
import { getCategoryById } from "@/config/categories.registry";
import { getActiveCategoryGroups } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { getPublishedTools } from "@/config/tools.registry";

export const metadata: Metadata = {
  title: "All Tools Directory",
  description:
    "Browse all free online utilities on Toolspace. Filter by category or search by tool name.",
  alternates: {
    canonical: `${siteConfig.url}/tools`,
  },
};

export default function AllToolsPage() {
  const allPublished = getPublishedTools();
  const activeCategories = getActiveCategoryGroups();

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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "All Tools" }]} />

      <header className="mb-6 max-w-2xl">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          All Tools
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)]">
          Search across every utility on {siteConfig.name} and launch any tool in
          one click.
        </p>
      </header>

      <ToolsDirectoryClient
        tools={directoryTools}
        categories={directoryCategories}
        showCategoryFilters={false}
      />
    </div>
  );
}
