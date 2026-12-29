"use client";

import { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { openCookiePreferences } from "@/lib/privacy/cookie-consent";

interface FooterClientProps {
  siteName: string;
  legalName: string;
  supportEmail: string;
  currentYear: number;
  categories: { id: string; name: string; slug: string }[];
  infoLinks: { label: string; href: string }[];
  legalLinks: { label: string; href: string }[];
}

const GROUPED_TOOL_SUITES = [
  { label: "Video & Audio Tools", href: "/tools/video" },
  { label: "Image & Design Tools", href: "/tools/images" },
  { label: "PDF & Document Tools", href: "/tools/pdf" },
  { label: "AI, Writing & SEO Tools", href: "/tools/writing" },
  { label: "Converters & Daily Utilities", href: "/tools/utilities" },
];

export function FooterClient({
  siteName,
  legalName,
  supportEmail,
  currentYear,
  infoLinks,
  legalLinks,
}: FooterClientProps) {
  const { dict } = useLanguage();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) return;
    setSubscribed(true);
    setEmail("");
  }

  return (
    <footer className="mt-auto border-t border-[#222222] bg-[#0e0e0e] text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1.4fr]">
          {/* Brand Summary */}
          <div className="space-y-3">
            <Link
              href="/"
              aria-label={siteName}
              className="inline-flex items-center gap-2.5"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/brand-icon.svg"
                alt=""
                aria-hidden="true"
                className="h-7 w-7 shrink-0 invert"
              />
              <span className="text-lg font-extrabold tracking-tight text-white leading-none">
                {siteName}
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-white/70">
              {dict.footer.tagline}
            </p>
            <p className="text-xs text-white/50">
              Engineered by <span className="text-white/85 font-medium">DevelopSuit</span>
            </p>
          </div>

          {/* Grouped Tool Suites (Compact) */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white/50">
              {dict.footer.toolCategories}
            </h2>
            <ul className="mt-3 space-y-2 text-xs">
              {GROUPED_TOOL_SUITES.map((suite) => (
                <li key={suite.href}>
                  <Link
                    href={suite.href}
                    className="text-white/75 hover:text-white hover:underline underline-offset-4"
                  >
                    {suite.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/tools"
                  className="font-semibold text-white hover:underline underline-offset-4"
                >
                  {dict.footer.allToolsDirectory}
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform & Legal */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-white/50">
              {dict.footer.legalPolicies}
            </h2>
            <ul className="mt-3 space-y-2 text-xs">
              {infoLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-white/75 hover:text-white hover:underline underline-offset-4"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-white/75 hover:text-white hover:underline underline-offset-4"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={openCookiePreferences}
                  className="text-white/75 hover:text-white hover:underline underline-offset-4 cursor-pointer"
                >
                  Cookie Settings
                </button>
              </li>
            </ul>
          </div>

          {/* Subscribe / Get Updates */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-white">Get Updates</h2>
            <p className="text-xs leading-relaxed text-white/70">
              Sign up to hear when DevelopSuit releases new free online tools and
              guides.
            </p>
            {subscribed ? (
              <div className="rounded-md border border-white/20 bg-white/10 px-3 py-2 text-xs text-white">
                Thanks for subscribing! You&apos;re on the update list.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  aria-label="Email address for updates"
                  className="h-9 min-w-0 flex-1 rounded-md border border-white/20 bg-white/10 px-3 text-xs text-white placeholder:text-white/50 focus:border-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-9 shrink-0 rounded-md border border-white bg-white px-4 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#e5e5e2] cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-6 text-xs text-white/60 sm:flex-row sm:items-center">
          <p>
            &copy; {currentYear} {legalName} • DevelopSuit.{" "}
            {dict.footer.allRightsReserved}
          </p>
          <p>
            {dict.footer.support}:{" "}
            <a
              href={`mailto:${supportEmail}`}
              className="text-white/80 hover:text-white underline underline-offset-2"
            >
              {supportEmail}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
