import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Primitives";
import { siteConfig } from "@/config/site";
import { blogPosts } from "@/content/blog/posts";

export const metadata: Metadata = {
  title: "Guides & Documentation",
  description:
    "Practical guides on media formats, authorized creator exports, and getting the most from Toolspace utilities.",
  alternates: {
    canonical: `${siteConfig.url}/blog`,
  },
};

export default function BlogIndexPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Guides" }]} />

      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          Guides &amp; Documentation
        </h1>
        <p className="mt-2 text-base text-[var(--text-secondary)]">
          Straightforward references on media formats, authorized platform
          exports, and practical workflows.
        </p>
      </header>

      <div className="space-y-4">
        {blogPosts.map((post) => (
          <article
            key={post.slug}
            className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)]">
              <time dateTime={post.publishedAt}>{post.publishedAt}</time>
              <span>&middot;</span>
              <span>{post.readTime}</span>
            </div>
            <h2 className="mt-2 text-lg font-semibold text-[var(--text-primary)]">
              <Link
                href={`/blog/${post.slug}`}
                className="hover:text-[var(--accent-primary)] hover:underline underline-offset-4"
              >
                {post.title}
              </Link>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {post.excerpt}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
