import { categoriesRegistry } from "@/config/categories.registry";
import { getPopularTools, getPublishedTools } from "@/config/tools.registry";
import type { CategoryDefinition, ToolDefinition } from "@/types/tools";

export interface NavigationCategoryGroup {
  category: CategoryDefinition;
  tools: ToolDefinition[];
}

export function getActiveCategoryGroups(): NavigationCategoryGroup[] {
  const published = getPublishedTools();

  return categoriesRegistry
    .slice()
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((category) => ({
      category,
      tools: published.filter((tool) => tool.category === category.id),
    }))
    .filter((group) => group.tools.length > 0);
}

export function getNavigationData() {
  return {
    primaryLinks: [
      { label: "All Tools", href: "/tools" },
      { label: "Resources", href: "/resources" },
      { label: "Guides", href: "/blog" },
      { label: "About", href: "/about" },
    ],
    activeCategories: getActiveCategoryGroups(),
    popularTools: getPopularTools(6),
    footerInfoLinks: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Resources", href: "/resources" },
      { label: "Guides & Blog", href: "/blog" },
    ],
    footerLegalLinks: [
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms of Service", href: "/terms-of-service" },
      { label: "Copyright Policy", href: "/copyright-policy" },
      { label: "Disclaimer", href: "/disclaimer" },
    ],
  };
}
