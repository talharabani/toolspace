import type { Metadata } from "next";
import Link from "next/link";
import { PageHeroBanner } from "@/components/legal/PageHeroBanner";
import { SectionTocSidebar } from "@/components/legal/SectionTocSidebar";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of Service & Copyright Policy",
  description: `Official Terms of Service and Copyright Policy governing the lawful use of ${siteConfig.name} by DevelopSuit.`,
  alternates: { canonical: `${siteConfig.url}/terms-of-service` },
};

const TERMS_TOC = [
  { id: "acceptance", label: "Acceptance of Terms" },
  { id: "authorized-use", label: "Authorized Use" },
  { id: "copyright-ip", label: "Copyright & DMCA" },
  { id: "prohibited-conduct", label: "Prohibited Conduct" },
  { id: "third-party-apis", label: "Third-Party APIs" },
  { id: "warranties", label: "Warranties Disclaimer" },
  { id: "liability", label: "Limitation of Liability" },
  { id: "enforcement", label: "Enforcement & Violations" },
  { id: "contact-legal", label: "Legal Contact" },
];

export default function TermsPage() {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
      {
        "@type": "ListItem",
        position: 2,
        name: "Terms of Service",
        item: `${siteConfig.url}/terms-of-service`,
      },
    ],
  };

  return (
    <div className="bg-[var(--bg-canvas)] min-h-screen">
      <JsonLd data={breadcrumbJsonLd} />

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 space-y-10">
        <PageHeroBanner
          badge="Legal & Copyright • Effective December 25, 2026"
          title="Terms & Copyright Policy"
          subtitle={`Governing lawful use, intellectual property rights, and security compliance across ${siteConfig.name} by DevelopSuit`}
          headingId="terms-hero-heading"
        />

        <div className="grid gap-10 lg:grid-cols-[240px_1fr] rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 sm:p-10">
          <SectionTocSidebar items={TERMS_TOC} />

          <article className="min-w-0 space-y-10 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
            <section id="acceptance" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                1. Acceptance of Terms
              </h2>
              <p>
                By accessing or using <strong>{siteConfig.name}</strong> (
                {siteConfig.url}), operated by <strong>DevelopSuit</strong>,
                you agree to be legally bound by these Terms of Service, our{" "}
                <Link
                  href="/privacy-policy"
                  className="font-semibold text-[var(--text-primary)] underline underline-offset-4"
                >
                  Privacy Policy
                </Link>
                , and all applicable local, national, and international laws.
              </p>
            </section>

            <section id="authorized-use" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                2. License &amp; Authorized Use
              </h2>
              <p>
                DevelopSuit grants you a limited, revocable, non-exclusive,
                non-transferable license to use {siteConfig.name} utilities for
                lawful personal, educational, and commercial workflows. All core
                tools are provided free of charge without subscriptions or
                mandatory registration.
              </p>
            </section>

            <section id="copyright-ip" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                3. Intellectual Property &amp; Copyright Policy (DMCA)
              </h2>
              <p>
                All {siteConfig.name} source code, design systems, trademarks,
                and original documentation are the intellectual property of{" "}
                <strong>DevelopSuit</strong>. You retain full ownership of all
                files, text, and media you process through our tools.
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>User Responsibility:</strong> You are solely
                  responsible for verifying that you own or hold explicit
                  permission to inspect, convert, edit, or download any media
                  submitted to our tools.
                </li>
                <li>
                  <strong>No DRM or Paywall Circumvention:</strong>{" "}
                  {siteConfig.name} strictly respects platform copyright
                  protections and never bypasses DRM, login gates, or private
                  content restrictions.
                </li>
                <li>
                  <strong>DMCA Takedown Notices:</strong> Rights holders may
                  submit copyright inquiries to{" "}
                  <a
                    href={`mailto:${siteConfig.copyrightEmail}`}
                    className="font-semibold text-[var(--text-primary)] underline underline-offset-4"
                  >
                    {siteConfig.copyrightEmail}
                  </a>{" "}
                  for prompt review and action.
                </li>
              </ul>
            </section>

            <section id="prohibited-conduct" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                4. Prohibited Conduct &amp; Abuse
              </h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  Automated bulk scraping, DDoS attacks, or bypassing API rate
                  limits.
                </li>
                <li>
                  Attempting XSS, SQL/command injection, SSRF probing of
                  internal networks, or exploiting file parsers.
                </li>
                <li>
                  Generating or uploading CSAM, non-consensual sexual content
                  involving real people, or forged official identification
                  documents (e.g., fake passports or ID cards).
                </li>
              </ul>
            </section>

            <section id="third-party-apis" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                5. Third-Party APIs &amp; Creator OAuth
              </h2>
              <p>
                Tools that integrate with Meta/Instagram, TikTok, or YouTube
                operate strictly under each platform&apos;s official APIs and
                terms. You must maintain valid authorization for any account you
                connect and may revoke access at any time.
              </p>
            </section>

            <section id="warranties" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                6. Disclaimer of Warranties
              </h2>
              <p>
                All utilities on {siteConfig.name} are provided on an &ldquo;AS
                IS&rdquo; and &ldquo;AS AVAILABLE&rdquo; basis without
                warranties of uninterrupted uptime, absolute calculation
                accuracy, or fitness for a particular legal or financial purpose.
              </p>
            </section>

            <section id="liability" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                7. Limitation of Liability
              </h2>
              <p>
                To the maximum extent permitted by law, DevelopSuit and{" "}
                {siteConfig.name} shall not be liable for any indirect,
                incidental, consequential, or data-loss damages arising from your
                use of browser-side or server-assisted utilities.
              </p>
            </section>

            <section id="enforcement" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                8. Enforcement &amp; Consequences of Breach
              </h2>
              <p>
                Violation of these Terms or security policies may result in
                immediate IP blocking, OAuth/API token revocation, preservation
                of security logs for abuse investigation, and civil or criminal
                legal action where unauthorized access or infringement occurs.
              </p>
            </section>

            <section
              id="contact-legal"
              className="scroll-mt-24 space-y-3 border-t border-[var(--border-default)] pt-6"
            >
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                9. Legal Contact
              </h2>
              <p>
                For legal notices, copyright claims, or Terms questions, contact{" "}
                <a
                  href={`mailto:${siteConfig.copyrightEmail}`}
                  className="font-semibold text-[var(--text-primary)] underline underline-offset-4"
                >
                  {siteConfig.copyrightEmail}
                </a>{" "}
                or visit our{" "}
                <Link
                  href="/contact"
                  className="font-semibold text-[var(--text-primary)] underline underline-offset-4"
                >
                  Contact &amp; Support page
                </Link>
                .
              </p>
            </section>
          </article>
        </div>
      </div>
    </div>
  );
}
