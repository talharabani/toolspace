import { getNavigationData } from "@/config/navigation";
import { ToolSidebarClient } from "@/components/navigation/ToolSidebarClient";

export function ToolSidebar() {
  const nav = getNavigationData();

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
      icon: t.icon,
    })),
  }));

  const popularSlugs = nav.popularTools.slice(0, 4).map((t) => t.slug);
  const totalTools = categories.reduce((sum, cat) => sum + cat.toolCount, 0);

  return (
    <ToolSidebarClient
      categories={categories}
      totalTools={totalTools}
      popularSlugs={popularSlugs}
    />
  );
}
