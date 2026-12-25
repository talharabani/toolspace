import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { ToolCard } from "@/components/tools/ToolCard";
import { Breadcrumbs, EmptyState } from "@/components/ui/Primitives";
import {
  categoriesRegistry,
  getCategoryBySlug,
} from "@/config/categories.registry";
import { siteConfig } from "@/config/site";
import { getToolsByCategory } from "@/config/tools.registry";

export function generateStaticParams() {
  return categoriesRegistry.map((cat) => ({
    category: cat.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: categorySlug } = await params;
  const category = getCategoryBySlug(categorySlug);

  if (!category) {
    return { title: "Category Not Found" };
  }

  const canonical = `${siteConfig.url}/tools/${category.slug}`;

  return {
    title: category.seoTitle,
    description: category.seoDescription,
    alternates: {
      canonical,
    },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      title: category.seoTitle,
      description: category.seoDescription,
      url: canonical,
      images: [
        {
          url: `${siteConfig.url}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: category.seoTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: category.seoTitle,
      description: category.seoDescription,
      images: [`${siteConfig.url}/opengraph-image`],
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: categorySlug } = await params;
  const category = getCategoryBySlug(categorySlug);

  if (!category) {
    notFound();
  }

  const tools = getToolsByCategory(category.id);

  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: "Tools", href: "/tools" },
    { label: category.name },
  ];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbItems.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.label,
      ...(item.href ? { item: `${siteConfig.url}${item.href}` } : {}),
    })),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd data={breadcrumbJsonLd} />
      <Breadcrumbs items={breadcrumbItems} />

      <header className="mb-8 max-w-2xl">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          {category.name}
        </h1>
        <p className="mt-2 text-base leading-relaxed text-[var(--text-secondary)]">
          {category.detailedDescription}
        </p>
      </header>

      {tools.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} showCategory={false} />
          ))}
        </div>
      ) : (
        <EmptyState
          title={`${category.name} are coming soon`}
          description="This category is reserved in our architecture, and no tools have been published here yet."
          action={
            <Link
              href="/tools"
              className="inline-flex items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              Browse available tools
            </Link>
          }
        />
      )}
    </div>
  );
}
