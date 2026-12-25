import type { Metadata } from "next";
import {
  ResourcesHubClient,
  type UnifiedResourceCard,
} from "@/components/resources/ResourcesHubClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/ui/Primitives";
import { siteConfig } from "@/config/site";
import { getToolBySlug } from "@/config/tools.registry";
import { blogPosts } from "@/content/blog/posts";
import { resourceEntries } from "@/content/resources/entries";

export const metadata: Metadata = {
  title: "Resources, Blog & New Tool Launches",
  description: `Explore ${siteConfig.name} blogs, SEO articles, new tool launch announcements, product roadmap, and direct links to our free browser utilities.`,
  keywords: [
    "OmniTools resources",
    "OmniTools blog",
    "new online tools launch",
    "SEO utilities guide",
    "DevelopSuit tools updates",
  ],
  alternates: {
    canonical: `${siteConfig.url}/resources`,
  },
  openGraph: {
    type: "website",
    title: `Resources, Blog & Tool Launches | ${siteConfig.name}`,
    description: `Read ${siteConfig.name} release notes, SEO blogs, and guides with direct links to 155+ free tools.`,
    url: `${siteConfig.url}/resources`,
  },
};

export default function ResourcesPage() {
  const mappedResources: UnifiedResourceCard[] = resourceEntries.map((entry) => ({
    slug: entry.slug,
    href: `/resources/${entry.slug}`,
    title: entry.title,
    summary: entry.summary,
    kind: entry.kind,
    publishedAt: entry.publishedAt,
    readTime: entry.readTime,
    hashtags: entry.hashtags,
    toolLinks: entry.relatedToolSlugs
      .map((slug) => getToolBySlug(slug))
      .filter((t): t is NonNullable<typeof t> => Boolean(t))
      .map((t) => ({ name: t.name, slug: t.slug })),
  }));

  const mappedBlogs: UnifiedResourceCard[] = blogPosts.map((post) => ({
    slug: post.slug,
    href: `/blog/${post.slug}`,
    title: post.title,
    summary: post.excerpt,
    kind: "blog",
    publishedAt: post.publishedAt,
    readTime: post.readTime,
    hashtags: ["#Guides", "#SEO", "#OmniTools"],
    toolLinks: post.relatedToolSlugs
      .map((slug) => getToolBySlug(slug))
      .filter((t): t is NonNullable<typeof t> => Boolean(t))
      .map((t) => ({ name: t.name, slug: t.slug })),
  }));

  const combinedItems = [...mappedResources, ...mappedBlogs].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt)
  );

  const allHashtags = Array.from(
    new Set(combinedItems.flatMap((item) => item.hashtags))
  );

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${siteConfig.name} Resources, Blog & Tool Launches`,
    description: metadata.description,
    url: `${siteConfig.url}/resources`,
    publisher: {
      "@type": "Organization",
      name: siteConfig.organization.name,
      url: siteConfig.url,
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: combinedItems.map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: item.title,
        url: `${siteConfig.url}${item.href}`,
      })),
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 space-y-8">
      <JsonLd data={collectionJsonLd} />

      <div>
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Resources" }]}
        />
        <header className="mt-2 max-w-3xl">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Resources, Blog &amp; Tool Launches
          </h1>
          <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
            Discover newly launched tools, read practical tutorials and SEO
            articles, explore upcoming features on {siteConfig.name} by
            DevelopSuit, and jump straight into any utility.
          </p>
        </header>
      </div>

      <ResourcesHubClient items={combinedItems} allHashtags={allHashtags} />
    </div>
  );
}
