import type { Metadata } from "next";
import Link from "next/link";
import { Mail, ShieldAlert, Scale, MessageSquare } from "lucide-react";
import { PageHeroBanner } from "@/components/legal/PageHeroBanner";
import { SectionTocSidebar } from "@/components/legal/SectionTocSidebar";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Support & Contact ${siteConfig.name}`,
  description: `Contact ${siteConfig.name} by DevelopSuit for technical support, bug reports, security disclosures, or copyright notices.`,
  alternates: { canonical: `${siteConfig.url}/contact` },
};

const CONTACT_TOC = [
  { id: "support-channels", label: "Support Channels" },
  { id: "security-reports", label: "Security & Privacy" },
  { id: "copyright-notices", label: "Copyright & DMCA" },
  { id: "quick-help", label: "Quick Help & FAQ" },
];

export default function ContactPage() {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
      {
        "@type": "ListItem",
        position: 2,
        name: "Contact",
        item: `${siteConfig.url}/contact`,
      },
    ],
  };

  return (
    <div className="bg-[var(--bg-canvas)] min-h-screen">
      <JsonLd data={breadcrumbJsonLd} />

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 space-y-10">
        <PageHeroBanner
          badge="Support & Inquiries • DevelopSuit"
          title={`Contact ${siteConfig.name}`}
          subtitle="Report tool issues, request new utilities, submit copyright inquiries, or contact our security & privacy team"
          headingId="contact-hero-heading"
        />

        <div className="grid gap-10 lg:grid-cols-[240px_1fr] rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 sm:p-10">
          <SectionTocSidebar items={CONTACT_TOC} />

          <div className="min-w-0 space-y-10 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
            <section id="support-channels" className="scroll-mt-24 space-y-4">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                Direct Support Channels
              </h2>
              <p>
                Have a question, bug report, or suggestion for a new tool on{" "}
                <strong>{siteConfig.name}</strong>? Reach out to our team
                using the dedicated channels below.
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-canvas)] p-5 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>General Support &amp; Feedback</span>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    Report broken utilities, mobile layout feedback, or request
                    new tools to be built next.
                  </p>
                  <a
                    href={`mailto:${siteConfig.supportEmail}`}
                    className="inline-block pt-1 text-sm font-semibold text-[var(--text-primary)] underline underline-offset-4"
                  >
                    {siteConfig.supportEmail}
                  </a>
                </div>

                <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-canvas)] p-5 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                    <Scale className="h-4 w-4" aria-hidden="true" />
                    <span>Copyright &amp; Legal Notices</span>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    Submit DMCA notices, rights-holder inquiries, or Terms
                    compliance correspondence.
                  </p>
                  <a
                    href={`mailto:${siteConfig.copyrightEmail}`}
                    className="inline-block pt-1 text-sm font-semibold text-[var(--text-primary)] underline underline-offset-4"
                  >
                    {siteConfig.copyrightEmail}
                  </a>
                </div>
              </div>
            </section>

            <section id="security-reports" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                Security &amp; Privacy Disclosures
              </h2>
              <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-canvas)] p-5 space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  <span>Responsible Vulnerability Reporting</span>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
                  If you discover a security vulnerability, OAuth token issue,
                  or privacy concern, email{" "}
                  <a
                    href={`mailto:${siteConfig.supportEmail}?subject=Security%20Disclosure`}
                    className="font-semibold text-[var(--text-primary)] underline underline-offset-4"
                  >
                    {siteConfig.supportEmail}
                  </a>{" "}
                  with clear reproduction steps so our engineering team can
                  investigate and patch it immediately.
                </p>
              </div>
            </section>

            <section id="copyright-notices" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                Creator OAuth &amp; Data Deletion
              </h2>
              <p>
                To remove connected Instagram or TikTok OAuth tokens, click{" "}
                <strong>Disconnect</strong> inside the Reel Analyzer tool, or
                review our{" "}
                <Link
                  href="/privacy-policy#data-deletion"
                  className="font-semibold text-[var(--text-primary)] underline underline-offset-4"
                >
                  Data Deletion Policy
                </Link>
                .
              </p>
            </section>

            <section
              id="quick-help"
              className="scroll-mt-24 space-y-3 border-t border-[var(--border-default)] pt-6"
            >
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                Quick Help &amp; Self-Service Guides
              </h2>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/resources"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#111111] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#2a2a2a]"
                >
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Browse Resources &amp; Guides</span>
                </Link>
                <Link
                  href="/privacy-policy"
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[#f1f1ef]"
                >
                  <span>Privacy Policy</span>
                </Link>
                <Link
                  href="/terms-of-service"
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[#f1f1ef]"
                >
                  <span>Terms &amp; Copyright</span>
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
