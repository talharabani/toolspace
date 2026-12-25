import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AdSlot } from "@/components/advertisements/AdSlot";
import { BlogShareRail } from "@/components/blog/BlogShareRail";
import { JsonLd } from "@/components/seo/JsonLd";
import { ToolCard } from "@/components/tools/ToolCard";
import { siteConfig } from "@/config/site";
import { getToolBySlug } from "@/config/tools.registry";
import { blogPosts, getBlogPostBySlug } from "@/content/blog/posts";
import type { ToolDefinition } from "@/types/tools";

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return { title: "Guide Not Found" };

  return {
    title: post.title,
    description: post.excerpt,
    alternates: {
      canonical: `${siteConfig.url}/blog/${post.slug}`,
    },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url: `${siteConfig.url}/blog/${post.slug}`,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      images: [{ url: `${siteConfig.url}${post.coverImage}` }],
    },
  };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const relatedTools = post.relatedToolSlugs
    .map((s) => getToolBySlug(s))
    .filter((t): t is ToolDefinition => Boolean(t));

  const morePosts = blogPosts
    .filter((p) => p.slug !== post.slug)
    .slice(0, 4);

  const canonicalUrl = `${siteConfig.url}/blog/${post.slug}`;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    image: `${siteConfig.url}${post.coverImage}`,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: {
      "@type": "Organization",
      name: post.author,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.organization.name,
      url: siteConfig.url,
    },
  };

  return (
    <div className="bg-white text-[#111111] min-h-screen">
      <JsonLd data={articleJsonLd} />

      {/* Classic Editorial Masthead */}
      <div className="border-b border-[#e5e5e5]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-4 text-[11px] font-semibold uppercase tracking-widest text-[#666666]">
            <Link href="/blog" className="text-[#111111] hover:underline underline-offset-4">
              Articles
            </Link>
            <Link href="/resources" className="hover:text-[#111111]">
              Resources
            </Link>
            <Link href="/tools" className="hover:text-[#111111] hidden sm:inline">
              Tools
            </Link>
          </div>
          <Link
            href="/blog"
            className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#111111]"
          >
            {siteConfig.name} Journal
          </Link>
          <div className="text-[11px] font-medium text-[#666666] hidden sm:block">
            {post.category}
          </div>
        </div>
      </div>

      {/* Centered Editorial Headline + Byline + Wide Hero Photo */}
      <article className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <header className="mx-auto max-w-3xl text-center">
          <div className="text-xs font-medium text-[#666666]">
            <time dateTime={post.publishedAt}>{post.publishedAt}</time>
            <span className="mx-2">&middot;</span>
            <span>{post.readTime}</span>
          </div>

          <h1 className="mt-3 font-serif text-3xl sm:text-5xl font-bold tracking-tight leading-[1.12] text-[#111111]">
            {post.title}
          </h1>

          <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#555555]">
            {post.excerpt}
          </p>

          <div className="mt-5 flex items-center justify-center gap-2.5 text-xs text-[#666666]">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111111] text-[11px] font-bold text-white">
              OT
            </span>
            <div className="text-left">
              <div className="font-semibold text-[#111111]">By {post.author}</div>
              <Link
                href="/blog"
                className="text-[11px] text-[#666666] hover:text-[#111111] hover:underline"
              >
                Read more articles &rarr;
              </Link>
            </div>
          </div>
        </header>

        {/* Wide Featured Photo */}
        <figure className="mx-auto mt-8 max-w-4xl">
          <div className="overflow-hidden rounded-sm border border-[#e5e5e5] bg-[#111111]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.coverImage}
              alt={post.title}
              className="h-64 sm:h-[420px] w-full object-cover object-center"
            />
          </div>
          <figcaption className="mt-2.5 text-center text-xs leading-relaxed text-[#666666]">
            {post.coverCaption}
          </figcaption>
        </figure>

        {/* 3-Column Editorial Body: Sticky Share Rail | More Articles Sidebar | Main Article */}
        <div className="mx-auto mt-10 grid max-w-5xl gap-8 lg:grid-cols-[44px_240px_1fr] lg:gap-10">
          {/* Col 1: Sticky Share Rail */}
          <aside aria-label="Share this article" className="order-3 lg:order-1">
            <BlogShareRail title={post.title} url={canonicalUrl} />
          </aside>

          {/* Col 2: Left Editorial Sidebar ("MORE FROM OMNITOOLS") */}
          <aside
            aria-label="More articles"
            className="order-2 lg:order-2 space-y-6 border-t border-[#e5e5e5] pt-6 lg:border-t-0 lg:pt-0"
          >
            <div>
              <div className="flex items-center justify-between border-b border-[#111111] pb-2">
                <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#111111]">
                  More from {siteConfig.name}
                </h2>
                <Link
                  href="/blog"
                  className="text-[11px] font-medium text-[#666666] hover:text-[#111111]"
                >
                  Read all &rarr;
                </Link>
              </div>
              <ul className="mt-4 divide-y divide-[#eeeeee]">
                {morePosts.map((other) => (
                  <li key={other.slug} className="py-3 first:pt-0">
                    <Link
                      href={`/blog/${other.slug}`}
                      className="group flex items-start gap-3"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={other.coverImage}
                        alt=""
                        aria-hidden="true"
                        className="h-14 w-14 shrink-0 rounded-sm object-cover bg-[#111111]"
                      />
                      <span className="font-serif text-sm font-semibold leading-snug text-[#111111] group-hover:underline underline-offset-2 line-clamp-3">
                        {other.title}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {relatedTools[0] && (
              <div className="rounded-sm border border-[#e5e5e5] bg-[#fafafa] p-4 space-y-2.5">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#666666]">
                  Featured Utility
                </p>
                <h3 className="font-serif text-base font-bold text-[#111111]">
                  {relatedTools[0].name}
                </h3>
                <p className="text-xs leading-relaxed text-[#555555]">
                  {relatedTools[0].shortDescription}
                </p>
                <Link
                  href={`/${relatedTools[0].slug}`}
                  className="inline-flex items-center gap-1 rounded-sm bg-[#111111] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2a2a2a]"
                >
                  <span>Open Tool</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
            )}

            <AdSlot placement="sidebar" />
          </aside>

          {/* Col 3: Main Article Column with Drop Cap */}
          <div className="order-1 lg:order-3 min-w-0 space-y-7">
            {post.sections.map((section, sIdx) => (
              <section key={section.heading} className="space-y-4">
                <h2 className="font-serif text-2xl font-bold tracking-tight text-[#111111]">
                  {section.heading}
                </h2>
                {section.paragraphs.map((p, pIdx) => (
                  <p
                    key={pIdx}
                    className={`text-[17px] leading-[1.78] text-[#222222] ${
                      sIdx === 0 && pIdx === 0
                        ? "first-letter:float-left first-letter:font-serif first-letter:text-5xl first-letter:font-bold first-letter:leading-[0.82] first-letter:mr-3 first-letter:mt-1 first-letter:text-[#111111]"
                        : ""
                    }`}
                  >
                    {p}
                  </p>
                ))}

                {/* Embedded Editorial Tool Card after the first section */}
                {sIdx === 0 && relatedTools[0] && (
                  <div className="my-6 rounded-md border border-[#e5e5e5] bg-[#fafafa] p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#666666]">
                      <span className="font-semibold text-[#111111]">
                        {siteConfig.name} Utility Spotlight
                      </span>
                      <span>Free &bull; Browser-First</span>
                    </div>
                    <p className="mt-2 font-serif text-lg font-bold text-[#111111]">
                      {relatedTools[0].name}
                    </p>
                    <p className="mt-1 text-sm text-[#444444]">
                      {relatedTools[0].shortDescription}
                    </p>
                    <div className="mt-3">
                      <Link
                        href={`/${relatedTools[0].slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] underline underline-offset-4 hover:text-[#444444]"
                      >
                        <span>Try {relatedTools[0].name} now</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                )}
              </section>
            ))}

            {/* Related Tools Grid */}
            {relatedTools.length > 0 && (
              <section className="mt-10 border-t border-[#e5e5e5] pt-8">
                <h2 className="font-serif text-xl font-bold text-[#111111]">
                  Tools Referenced in This Article
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {relatedTools.map((tool) => (
                    <ToolCard key={tool.id} tool={tool} />
                  ))}
                </div>
              </section>
            )}

            <div className="pt-4 border-t border-[#e5e5e5]">
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#111111] hover:underline underline-offset-4"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to {siteConfig.name} Journal</span>
              </Link>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
