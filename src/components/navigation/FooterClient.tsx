"use client";

import Link from "next/link";
import { useLanguage } from "@/components/i18n/LanguageProvider";

interface FooterClientProps {
  siteName: string;
  legalName: string;
  supportEmail: string;
  currentYear: number;
  categories: { id: string; name: string; slug: string }[];
  infoLinks: { label: string; href: string }[];
  legalLinks: { label: string; href: string }[];
}

export function FooterClient({
  siteName,
  legalName,
  supportEmail,
  currentYear,
  categories,
  infoLinks,
  legalLinks,
}: FooterClientProps) {
  const { dict } = useLanguage();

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
              <span>{siteName}</span>
            </Link>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {dict.footer.tagline}
            </p>
          </div>

          {/* Categories */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {dict.footer.toolCategories}
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/tools/${cat.slug}`}
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline underline-offset-4"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/tools"
                  className="font-medium text-[var(--accent-primary)] hover:underline underline-offset-4"
                >
                  {dict.footer.allToolsDirectory}
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {dict.footer.platform}
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {infoLinks.map((link) => (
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
              {dict.footer.legalPolicies}
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {legalLinks.map((link) => (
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
            &copy; {currentYear} {legalName}. {dict.footer.allRightsReserved}
          </p>
          <p>
            {dict.footer.support}:{" "}
            <a
              href={`mailto:${supportEmail}`}
              className="hover:text-[var(--text-primary)] underline underline-offset-2"
            >
              {supportEmail}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
