import { getNavigationData } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { getSearchableTools } from "@/lib/utilities/search";
import { HeaderClient } from "@/components/navigation/HeaderClient";

export function Header() {
  const nav = getNavigationData();
  const searchableTools = getSearchableTools();

  const categories = nav.activeCategories.map((group) => ({
    id: group.category.id,
    name: group.category.name,
    slug: group.category.slug,
    icon: group.category.icon,
    toolCount: group.tools.length,
    tools: group.tools.map((t) => ({
      id: t.id,
      name: t.name,
      slug: t.slug,
    })),
  }));

  const popularTools = nav.popularTools.map((t) => ({
    id: t.id,
    name: t.name,
    slug: t.slug,
    icon: t.icon,
  }));

  return (
    <HeaderClient
      siteName={siteConfig.name}
      categories={categories}
      popularTools={popularTools}
      searchableTools={searchableTools}
    />
  );
}
