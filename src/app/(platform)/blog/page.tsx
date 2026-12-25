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
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="group block rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 transition-all duration-200 hover:border-[#e6d5b8] hover:bg-[#e6d5b8] hover:text-[#091224]"
          >
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)] transition-colors group-hover:text-[#091224]/70">
              <time dateTime={post.publishedAt}>{post.publishedAt}</time>
              <span>&middot;</span>
              <span>{post.readTime}</span>
            </div>
            <h2 className="mt-2 text-lg font-semibold text-[var(--text-primary)] transition-colors group-hover:text-[#091224]">
              {post.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)] transition-colors group-hover:text-[#091224]/80">
              {post.excerpt}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
