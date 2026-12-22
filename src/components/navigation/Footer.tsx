import Link from "next/link";
import { getNavigationData } from "@/config/navigation";
import { siteConfig } from "@/config/site";

export function Footer() {
  const nav = getNavigationData();
  const currentYear = siteConfig.organization.foundingYear;

  return (
    <footer className="mt-auto border-t border-[var(--border-default)] bg-[var(--bg-surface)]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Summary */}
          <div className="space-y-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--accent-primary)] text-xs font-bold text-white">
                TS
              </span>
              <span>{siteConfig.name}</span>
            </Link>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Free, fast, browser-accessible online utilities with no mandatory
              registration or paywalls.
            </p>
          </div>

          {/* Categories */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Tool Categories
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {nav.activeCategories.map((group) => (
                <li key={group.category.id}>
                  <Link
                    href={`/tools/${group.category.slug}`}
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline underline-offset-4"
                  >
                    {group.category.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/tools"
                  className="font-medium text-[var(--accent-primary)] hover:underline underline-offset-4"
                >
                  All Tools Directory
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Platform
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {nav.footerInfoLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline underline-offset-4"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Compliance */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Legal &amp; Policies
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {nav.footerLegalLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline underline-offset-4"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-[var(--border-default)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center">
          <p>
            &copy; {currentYear} {siteConfig.organization.legalName}. All rights
            reserved.
          </p>
          <p>
            Support:{" "}
            <a
              href={`mailto:${siteConfig.supportEmail}`}
              className="hover:text-[var(--text-primary)] underline underline-offset-2"
            >
              {siteConfig.supportEmail}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
