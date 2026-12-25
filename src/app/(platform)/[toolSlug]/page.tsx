import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolPageTemplate } from "@/components/tools/ToolPageTemplate";
import { siteConfig } from "@/config/site";
import { getPublishedTools, getToolBySlug } from "@/config/tools.registry";

export function generateStaticParams() {
  return getPublishedTools().map((tool) => ({
    toolSlug: tool.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ toolSlug: string }>;
}): Promise<Metadata> {
  const { toolSlug } = await params;
  const tool = getToolBySlug(toolSlug);

  if (!tool) {
    return { title: "Tool Not Found" };
  }

  const canonical = `${siteConfig.url}${tool.seo.canonicalPath}`;

  return {
    title: tool.seo.title,
    description: tool.seo.description,
    keywords: [tool.seo.primaryKeyword, ...tool.seo.secondaryKeywords],
    alternates: {
      canonical,
    },
    openGraph: {
      title: tool.seo.ogTitle,
      description: tool.seo.ogDescription,
      url: canonical,
      siteName: siteConfig.name,
      type: "website",
      images: [
        {
          url: `${siteConfig.url}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: tool.seo.ogTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: tool.seo.ogTitle,
      description: tool.seo.ogDescription,
      images: [`${siteConfig.url}/opengraph-image`],
    },
  };
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ toolSlug: string }>;
}) {
  const { toolSlug } = await params;
  const tool = getToolBySlug(toolSlug);

  if (!tool) {
    notFound();
  }

  return <ToolPageTemplate tool={tool} />;
}
