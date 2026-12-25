import type { MetadataRoute } from "next";
import { getActiveCategoryGroups } from "@/config/navigation";
import { FEATURED_SITELINK_SLUGS, siteConfig } from "@/config/site";
import { getPublishedTools } from "@/config/tools.registry";
import { blogPosts } from "@/content/blog/posts";
import { resourceEntries } from "@/content/resources/entries";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.url;

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date("2026-12-22"),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/tools`,
      lastModified: new Date("2026-12-22"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/resources`,
      lastModified: new Date("2026-12-25"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date("2026-12-22"),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date("2026-12-22"),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date("2026-12-22"),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: new Date("2026-12-22"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms-of-service`,
      lastModified: new Date("2026-12-22"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/copyright-policy`,
      lastModified: new Date("2026-12-22"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/disclaimer`,
      lastModified: new Date("2026-12-22"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  // Only active categories with published tools, using the latest tool update date
  const categoryPages: MetadataRoute.Sitemap = getActiveCategoryGroups().map(
    ({ category, tools }) => {
      const latestToolDate = tools.reduce(
        (latest, t) => (t.updatedAt > latest ? t.updatedAt : latest),
        "2026-12-01"
      );
      return {
        url: `${baseUrl}/tools/${category.slug}`,
        lastModified: new Date(latestToolDate),
        changeFrequency: "weekly",
        priority: 0.8,
      };
    }
  );

  // Only published tools (prioritize flagship sitelink tools)
  const flagshipSet = new Set<string>(FEATURED_SITELINK_SLUGS);
  const toolPages: MetadataRoute.Sitemap = getPublishedTools().map((tool) => ({
    url: `${baseUrl}${tool.seo.canonicalPath}`,
    lastModified: new Date(tool.updatedAt),
    changeFrequency: "weekly",
    priority: flagshipSet.has(tool.slug) ? 0.95 : 0.85,
  }));

  const blogEntries: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const resourcePages: MetadataRoute.Sitemap = resourceEntries.map((entry) => ({
    url: `${baseUrl}/resources/${entry.slug}`,
    lastModified: new Date(entry.updatedAt),
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  return [...staticPages, ...categoryPages, ...toolPages, ...blogEntries, ...resourcePages];
}
