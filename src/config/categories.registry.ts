import type { CategoryDefinition, CategoryId } from "@/types/tools";

export const categoriesRegistry: CategoryDefinition[] = [
  {
    id: "video",
    name: "Video Tools",
    slug: "video",
    shortDescription:
      "Inspect and save publicly accessible or user-owned videos through authorized platform workflows.",
    detailedDescription:
      "Free browser-accessible video utilities designed to help creators, educators, and everyday users inspect media links and save authorized video content cleanly.",
    icon: "video",
    seoTitle: "Free Online Video Tools — OmniTools",
    seoDescription:
      "Explore free online video utilities on OmniTools. Inspect video links, check supported formats, and save authorized media without registration.",
    displayOrder: 1,
  },
  {
    id: "audio",
    name: "Audio Tools",
    slug: "audio",
    shortDescription: "Convert, trim, and inspect audio files in your browser.",
    detailedDescription:
      "Upcoming audio processing utilities for format conversion, trimming, and metadata inspection.",
    icon: "music",
    seoTitle: "Free Online Audio Tools — OmniTools",
    seoDescription: "Free browser-based audio utilities on OmniTools.",
    displayOrder: 2,
  },
  {
    id: "pdf",
    name: "PDF Tools",
    slug: "pdf",
    shortDescription: "Merge, split, compress, and convert PDF documents.",
    detailedDescription:
      "Upcoming PDF utilities for compressing, merging, splitting, and converting documents.",
    icon: "file-text",
    seoTitle: "Free Online PDF Tools — OmniTools",
    seoDescription: "Free online PDF utilities on OmniTools.",
    displayOrder: 3,
  },
  {
    id: "documents",
    name: "Document Tools",
    slug: "documents",
    shortDescription: "Convert and format office and text documents.",
    detailedDescription:
      "Upcoming document conversion and formatting utilities.",
    icon: "files",
    seoTitle: "Free Online Document Tools — OmniTools",
    seoDescription: "Free online document utilities on OmniTools.",
    displayOrder: 4,
  },
  {
    id: "images",
    name: "Image Tools",
    slug: "images",
    shortDescription: "Compress, resize, crop, and convert image formats.",
    detailedDescription:
      "Upcoming client-side and server-assisted image optimization tools.",
    icon: "image",
    seoTitle: "Free Online Image Tools — OmniTools",
    seoDescription: "Free online image utilities on OmniTools.",
    displayOrder: 5,
  },
  {
    id: "watermark",
    name: "Watermark Tools",
    slug: "watermark",
    shortDescription:
      "Add or manage watermarks on your own authorized media.",
    detailedDescription:
      "Upcoming tools for creators to brand and protect their own original media.",
    icon: "shield-check",
    seoTitle: "Free Online Watermark Tools — OmniTools",
    seoDescription:
      "Free online watermark tools for authorized content on OmniTools.",
    displayOrder: 6,
  },
  {
    id: "writing",
    name: "Writing Tools",
    slug: "writing",
    shortDescription: "Draft, refine, and format written content clearly.",
    detailedDescription:
      "Upcoming writing utilities for clarity, structure, and editing.",
    icon: "pen-tool",
    seoTitle: "Free Online Writing Tools — OmniTools",
    seoDescription: "Free online writing utilities on OmniTools.",
    displayOrder: 7,
  },
  {
    id: "text",
    name: "Text Tools",
    slug: "text",
    shortDescription: "Count words, change case, diff text, and clean strings.",
    detailedDescription:
      "Upcoming fast, client-side text manipulation and analysis utilities.",
    icon: "type",
    seoTitle: "Free Online Text Tools — OmniTools",
    seoDescription: "Free online text utilities on OmniTools.",
    displayOrder: 8,
  },
  {
    id: "ai",
    name: "AI Tools",
    slug: "ai",
    shortDescription: "Practical AI-assisted text and workflow utilities.",
    detailedDescription:
      "Upcoming transparent AI-assisted utilities with no login walls.",
    icon: "cpu",
    seoTitle: "Free Online AI Tools — OmniTools",
    seoDescription: "Free online AI utilities on OmniTools.",
    displayOrder: 9,
  },
  {
    id: "calculators",
    name: "Calculators",
    slug: "calculators",
    shortDescription: "Financial, health, math, and everyday calculators.",
    detailedDescription:
      "Upcoming accurate calculators for everyday and professional math.",
    icon: "calculator",
    seoTitle: "Free Online Calculators — OmniTools",
    seoDescription: "Free online calculators on OmniTools.",
    displayOrder: 10,
  },
  {
    id: "unit-converters",
    name: "Unit Converters",
    slug: "unit-converters",
    shortDescription: "Convert length, weight, temperature, volume, and speed.",
    detailedDescription:
      "Upcoming instant unit conversion tools.",
    icon: "ruler",
    seoTitle: "Free Online Unit Converters — OmniTools",
    seoDescription: "Free online unit converters on OmniTools.",
    displayOrder: 11,
  },
  {
    id: "currency-converters",
    name: "Currency Converters",
    slug: "currency-converters",
    shortDescription: "Convert international currencies using transparent rates.",
    detailedDescription:
      "Upcoming currency conversion utilities.",
    icon: "coins",
    seoTitle: "Free Online Currency Converters — OmniTools",
    seoDescription: "Free online currency converters on OmniTools.",
    displayOrder: 12,
  },
  {
    id: "developer",
    name: "Developer Tools",
    slug: "developer",
    shortDescription: "Format JSON, encode Base64, test regex, and inspect JWTs.",
    detailedDescription:
      "Upcoming browser-based utilities for software engineers.",
    icon: "code",
    seoTitle: "Free Online Developer Tools — OmniTools",
    seoDescription: "Free online developer utilities on OmniTools.",
    displayOrder: 13,
  },
  {
    id: "seo",
    name: "SEO Tools",
    slug: "seo",
    shortDescription: "Preview SERP snippets, check meta tags, and build schemas.",
    detailedDescription:
      "Upcoming technical SEO and metadata utilities.",
    icon: "search",
    seoTitle: "Free Online SEO Tools — OmniTools",
    seoDescription: "Free online SEO utilities on OmniTools.",
    displayOrder: 14,
  },
  {
    id: "productivity",
    name: "Productivity Tools",
    slug: "productivity",
    shortDescription: "Timers, checklists, and focus utilities.",
    detailedDescription:
      "Upcoming lightweight productivity tools.",
    icon: "check-square",
    seoTitle: "Free Online Productivity Tools — OmniTools",
    seoDescription: "Free online productivity utilities on OmniTools.",
    displayOrder: 15,
  },
  {
    id: "educational",
    name: "Educational Tools",
    slug: "educational",
    shortDescription: "Study, citation, and learning utilities.",
    detailedDescription:
      "Upcoming educational utilities for students and teachers.",
    icon: "book-open",
    seoTitle: "Free Online Educational Tools — OmniTools",
    seoDescription: "Free online educational utilities on OmniTools.",
    displayOrder: 16,
  },
  {
    id: "utilities",
    name: "Everyday Utilities",
    slug: "utilities",
    shortDescription: "QR code generators, password helpers, and quick tools.",
    detailedDescription:
      "Upcoming general-purpose everyday web utilities.",
    icon: "wrench",
    seoTitle: "Free Everyday Online Utilities — OmniTools",
    seoDescription: "Free everyday online utilities on OmniTools.",
    displayOrder: 17,
  },
];

const categoryMap = new Map<CategoryId, CategoryDefinition>(
  categoriesRegistry.map((cat) => [cat.id, cat])
);

const categoryBySlugMap = new Map<string, CategoryDefinition>(
  categoriesRegistry.map((cat) => [cat.slug, cat])
);

export function getCategoryById(id: CategoryId): CategoryDefinition | undefined {
  return categoryMap.get(id);
}

export function getCategoryBySlug(slug: string): CategoryDefinition | undefined {
  return categoryBySlugMap.get(slug.toLowerCase());
}
