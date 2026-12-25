import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { blogPosts } from "@/content/blog/posts";

export const metadata: Metadata = {
  title: "OmniTools Journal — Guides & Editorial",
  description:
    "Editorial guides on media formats, YouTube analytics, email deliverability, and getting the most from OmniTools utilities.",
  alternates: {
    canonical: `${siteConfig.url}/blog`,
  },
};

export default function BlogIndexPage() {
  const ordered = blogPosts
    .slice()
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const [leadPost, ...otherPosts] = ordered;

  return (
    <div className="bg-white text-[#111111] min-h-screen">
      {/* Editorial Publication Masthead */}
      <div className="border-b border-[#e5e5e5]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-4 text-[11px] font-semibold uppercase tracking-widest text-[#666666]">
            <Link href="/blog" className="text-[#111111]">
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
            by DevelopSuit
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 space-y-12">
        {/* Featured Lead Story */}
        {leadPost && (
          <section aria-labelledby="lead-story-heading" className="border-b border-[#e5e5e5] pb-12">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-medium uppercase tracking-widest text-[#666666]">
                {leadPost.category} &middot; {leadPost.publishedAt}
              </p>
              <Link href={`/blog/${leadPost.slug}`} className="group block mt-3">
                <h1
                  id="lead-story-heading"
                  className="font-serif text-3xl sm:text-5xl font-bold tracking-tight leading-[1.12] text-[#111111] group-hover:underline underline-offset-4"
                >
                  {leadPost.title}
                </h1>
              </Link>
              <p className="mt-3 text-base sm:text-lg leading-relaxed text-[#555555]">
                {leadPost.excerpt}
              </p>
              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-[#666666]">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#111111] text-[10px] font-bold text-white">
                  OT
                </span>
                <span>
                  By <strong className="text-[#111111]">{leadPost.author}</strong> &middot;{" "}
                  {leadPost.readTime}
                </span>
              </div>
            </div>

            <Link
              href={`/blog/${leadPost.slug}`}
              className="mt-7 block mx-auto max-w-4xl overflow-hidden rounded-sm border border-[#e5e5e5]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={leadPost.coverImage}
                alt={leadPost.title}
                className="h-64 sm:h-96 w-full object-cover object-center transition-transform duration-500 hover:scale-[1.02]"
              />
            </Link>
            <p className="mt-2.5 text-center text-xs text-[#666666]">
              {leadPost.coverCaption}
            </p>
          </section>
        )}

        {/* Editorial Grid of Articles */}
        <section aria-labelledby="latest-articles-heading" className="space-y-6">
          <div className="flex items-center justify-between border-b border-[#111111] pb-2">
            <h2
              id="latest-articles-heading"
              className="text-xs font-bold uppercase tracking-widest text-[#111111]"
            >
              Latest Editorial Guides
            </h2>
            <Link
              href="/resources"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#111111] hover:underline underline-offset-4"
            >
              <span>Tool Launches &amp; Resources</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {otherPosts.map((post) => (
              <article key={post.slug} className="group flex flex-col">
                <Link
                  href={`/blog/${post.slug}`}
                  className="overflow-hidden rounded-sm border border-[#e5e5e5] bg-[#111111]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="h-44 w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                </Link>
                <div className="mt-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#666666]">
                  <span>{post.category}</span>
                  <span>&middot;</span>
                  <time dateTime={post.publishedAt}>{post.publishedAt}</time>
                </div>
                <Link href={`/blog/${post.slug}`} className="mt-1.5 block">
                  <h3 className="font-serif text-xl font-bold leading-snug text-[#111111] group-hover:underline underline-offset-4">
                    {post.title}
                  </h3>
                </Link>
                <p className="mt-2 text-sm leading-relaxed text-[#555555] line-clamp-3">
                  {post.excerpt}
                </p>
                <div className="mt-3 pt-2">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#111111] hover:underline underline-offset-4"
                  >
                    <span>Read article</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
