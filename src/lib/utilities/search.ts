import { getCategoryById } from "@/config/categories.registry";
import { getPublishedTools } from "@/config/tools.registry";
import type { ToolDefinition } from "@/types/tools";

export interface SearchableToolItem {
  id: string;
  name: string;
  slug: string;
  categoryName: string;
  categorySlug: string;
  shortDescription: string;
  icon: ToolDefinition["icon"];
  keywords: string[];
  aliases: string[];
}

export function getSearchableTools(): SearchableToolItem[] {
  return getPublishedTools().map((tool) => {
    const category = getCategoryById(tool.category);
    return {
      id: tool.id,
      name: tool.name,
      slug: tool.slug,
      categoryName: category?.name ?? tool.category,
      categorySlug: category?.slug ?? tool.category,
      shortDescription: tool.shortDescription,
      icon: tool.icon,
      keywords: tool.searchKeywords,
      aliases: tool.searchAliases,
    };
  });
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function searchTools(
  items: SearchableToolItem[],
  rawQuery: string,
  limit = 10
): SearchableToolItem[] {
  const query = normalizeText(rawQuery);
  if (!query) {
    return [];
  }

  const tokens = query.split(" ").filter(Boolean);

  const scored = items
    .map((item) => {
      const name = normalizeText(item.name);
      const category = normalizeText(item.categoryName);
      const desc = normalizeText(item.shortDescription);
      const keywords = item.keywords.map(normalizeText);
      const aliases = item.aliases.map(normalizeText);

      let score = 0;

      if (name === query) score += 120;
      else if (name.startsWith(query)) score += 90;
      else if (name.includes(query)) score += 65;

      if (aliases.some((a) => a === query)) score += 100;
      else if (aliases.some((a) => a.includes(query))) score += 55;

      if (keywords.some((k) => k === query)) score += 90;
      else if (keywords.some((k) => k.includes(query))) score += 50;

      if (category.includes(query)) score += 30;
      if (desc.includes(query)) score += 20;

      // Token-by-token partial matching
      let matchedTokens = 0;
      const haystack = `${name} ${category} ${aliases.join(" ")} ${keywords.join(" ")} ${desc}`;
      for (const token of tokens) {
        if (haystack.includes(token)) {
          matchedTokens += 1;
          if (name.includes(token)) score += 18;
          else if (aliases.some((a) => a.includes(token)) || keywords.some((k) => k.includes(token)))
            score += 12;
          else score += 6;
        }
      }

      // Require all tokens if multiple tokens provided unless strong partial match
      if (tokens.length > 1 && matchedTokens < Math.ceil(tokens.length * 0.6)) {
        score = 0;
      }

      return { item, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored.map((entry) => entry.item);
}
