import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { ToolCard } from "@/components/tools/ToolCard";
import { Breadcrumbs } from "@/components/ui/Primitives";
import { siteConfig } from "@/config/site";
import { getToolBySlug } from "@/config/tools.registry";
import {
  getResourceBySlug,
  resourceEntries,
} from "@/content/resources/entries";
import type { ToolDefinition } from "@/types/tools";

export async function generateStaticParams() {
  return resourceEntries.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = getResourceBySlug(slug);
  if (!entry) return {};

  const canonicalUrl = `${siteConfig.url}/resources/${entry.slug}`;

  return {
    title: entry.title,
    description: entry.summary,
    keywords: entry.hashtags.map((h) => h.replace(/^#/, "")),
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: "article",
      title: entry.title,
      description: entry.summary,
      url: canonicalUrl,
      publishedTime: entry.publishedAt,
      modifiedTime: entry.updatedAt,
    },
  };
}

export default async function ResourceArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = getResourceBySlug(slug);
  if (!entry) notFound();

  const relatedTools = entry.relatedToolSlugs
    .map((s) => getToolBySlug(s))
    .filter((t): t is ToolDefinition => Boolean(t));

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: entry.title,
    description: entry.summary,
    datePublished: entry.publishedAt,
    dateModified: entry.updatedAt,
    keywords: entry.hashtags.join(", "),
    mainEntityOfPage: `${siteConfig.url}/resources/${entry.slug}`,
    publisher: {
      "@type": "Organization",
      name: siteConfig.organization.name,
      url: siteConfig.url,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
      {
        "@type": "ListItem",
        position: 2,
        name: "Resources",
        item: `${siteConfig.url}/resources`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: entry.title,
        item: `${siteConfig.url}/resources/${entry.slug}`,
      },
    ],
  };

  return (
    <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd data={articleJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />

      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Resources", href: "/resources" },
          { label: entry.title },
        ]}
      />

      <header className="mb-8 border-b border-[var(--border-default)] pb-6">
        <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
          <time dateTime={entry.publishedAt}>{entry.publishedAt}</time>
          <span>&middot;</span>
          <span>{entry.readTime}</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          {entry.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
          {entry.summary}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {entry.hashtags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-secondary)]"
            >
              {tag}
            </span>
          ))}
        </div>
      </header>

      <div className="space-y-8">
        {entry.sections.map((section) => (
          <section key={section.heading} className="space-y-3">
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">
              {section.heading}
            </h2>
            {section.paragraphs.map((p, idx) => (
              <p
                key={idx}
                className="text-base leading-relaxed text-[var(--text-secondary)]"
              >
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>

      {relatedTools.length > 0 && (
        <section
          aria-labelledby="resource-tools-heading"
          className="mt-10 border-t border-[var(--border-default)] pt-8"
        >
          <h2
            id="resource-tools-heading"
            className="text-xl font-semibold text-[var(--text-primary)]"
          >
            Tools Mentioned in This Update
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {relatedTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </section>
      )}

      <div className="mt-8">
        <Link
          href="/resources"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-primary)] hover:underline underline-offset-4"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to all resources</span>
        </Link>
      </div>
    </article>
  );
}
