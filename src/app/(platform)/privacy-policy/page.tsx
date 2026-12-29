import type { Metadata } from "next";
import Link from "next/link";
import { PrivacyTocSidebar } from "@/components/legal/PrivacyTocSidebar";
import { CookiePreferencesCard } from "@/components/legal/CookiePreferencesCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy & Data Protection",
  description: `Official Privacy Policy for ${siteConfig.name} by DevelopSuit. Learn how we collect, process, and protect your data, plus our security breach and enforcement policies.`,
  alternates: { canonical: `${siteConfig.url}/privacy-policy` },
};

export default function PrivacyPolicyPage() {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
      {
        "@type": "ListItem",
        position: 2,
        name: "Privacy Policy",
        item: `${siteConfig.url}/privacy-policy`,
      },
    ],
  };

  return (
    <div className="bg-[var(--bg-canvas)] min-h-screen">
      <JsonLd data={breadcrumbJsonLd} />

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 space-y-10">
        {/* Top Dark Monochrome Hero Banner (Matching Site Theme) */}
        <section
          aria-labelledby="privacy-hero-heading"
          className="relative overflow-hidden rounded-2xl border border-[#222222] bg-[#0e0e0e] px-6 py-12 text-center text-white sm:px-12 sm:py-16"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/showcase/cta-ribbon.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-75"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0e0e0e]/85 via-[#0e0e0e]/80 to-[#0e0e0e]/90"
          />
          <div className="relative z-10 mx-auto max-w-2xl space-y-3">
            <span className="inline-block rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-white/90">
              Legal &amp; Compliance &bull; Effective December 25, 2026
            </span>
            <h1
              id="privacy-hero-heading"
              className="text-3xl font-extrabold tracking-tight sm:text-5xl"
            >
              Privacy Policy
            </h1>
            <p className="text-sm sm:text-base text-white/75 leading-relaxed">
              How {siteConfig.name} (operated by DevelopSuit) Collects, Uses,
              Protects, and Enforces Your Information &amp; Platform Security
            </p>
          </div>
        </section>

        {/* 2-Column Legal Layout: Sticky TOC Left + Detailed Policy Right */}
        <div className="grid gap-10 lg:grid-cols-[240px_1fr] rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 sm:p-10">
          <PrivacyTocSidebar />

          <article className="min-w-0 space-y-10 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
            {/* 1. Introduction */}
            <section id="introduction" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                Welcome to {siteConfig.name}&apos;s Privacy Policy
              </h2>
              <p>
                At <strong>{siteConfig.name}</strong> (operated by{" "}
                <strong>DevelopSuit</strong>, &ldquo;we,&rdquo;
                &ldquo;our,&rdquo; or &ldquo;us&rdquo;), we take your privacy
                and data security seriously. This Privacy Policy explains how we
                collect, process, store, safeguard, and govern information when
                you access our website ({siteConfig.url}) or use any of our 155+
                online utilities.
              </p>
              <p>
                By accessing or using {siteConfig.name}, you acknowledge that
                you have read, understood, and agreed to the practices described
                in this Privacy Policy and our{" "}
                <Link
                  href="/terms-of-service"
                  className="font-semibold text-[var(--text-primary)] underline underline-offset-4"
                >
                  Terms of Service
                </Link>
                . If you do not agree with these terms, you must discontinue
                using the platform immediately.
              </p>
            </section>

            {/* 2. Data Collection */}
            <section id="data-collection" className="scroll-mt-24 space-y-4">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                1. Data Collection
              </h2>
              <p>
                {siteConfig.name} is architected to operate without mandatory
                user accounts, subscriptions, or registration walls. We collect
                only the minimum data strictly necessary to deliver requested
                tool outputs and protect platform integrity:
              </p>
              <ol className="list-decimal space-y-3 pl-5">
                <li>
                  <strong className="text-[var(--text-primary)]">
                    Information You Provide Directly:
                  </strong>
                  <ul className="mt-1.5 list-disc space-y-1.5 pl-5">
                    <li>
                      <strong>Contact &amp; Support Inquiries:</strong> When you
                      email {siteConfig.supportEmail} or submit our contact
                      form, we collect your name, email address, and message
                      content solely to respond to your request.
                    </li>
                    <li>
                      <strong>Tool Inputs &amp; Uploaded Files:</strong> Text,
                      URLs, CSV files, images, audio clips, or PDFs you submit
                      to a tool. Browser-side tools process files locally on
                      your device without uploading them to our servers.
                      Server-assisted tools process inputs transiently in memory
                      and do not permanently archive user files.
                    </li>
                    <li>
                      <strong>Preferences:</strong> Language selection (e.g.,{" "}
                      <code>toolspace_lang</code> cookie) and local tool history
                      saved in your browser&apos;s <code>localStorage</code>.
                    </li>
                  </ul>
                </li>
                <li>
                  <strong className="text-[var(--text-primary)]">
                    Automatically Collected Technical Information:
                  </strong>
                  <ul className="mt-1.5 list-disc space-y-1.5 pl-5">
                    <li>
                      <strong>IP Addresses &amp; Rate-Limiting Logs:</strong> We
                      temporarily inspect request IP addresses in memory to
                      enforce API rate limits, prevent automated abuse, and
                      defend against denial-of-service (DDoS) attacks.
                    </li>
                    <li>
                      <strong>Device &amp; Request Headers:</strong> Browser
                      language (<code>Accept-Language</code>), country geo-header
                      for automatic localization, and HTTP error diagnostics
                      without sensitive user payloads.
                    </li>
                  </ul>
                </li>
                <li>
                  <strong className="text-[var(--text-primary)]">
                    Sensitive &amp; Children&apos;s Data:
                  </strong>{" "}
                  We do not intentionally collect sensitive personal data
                  (health, biometric, government ID numbers, or financial card
                  details). Our services are not directed to children under 13
                  (or 16 in applicable EEA jurisdictions). If we become aware
                  that personal data from a minor has been submitted, we will
                  delete it promptly.
                </li>
              </ol>
            </section>

            {/* 3. Types of Data */}
            <section id="types-of-data" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                2. Types of Data &amp; Browser-First Architecture
              </h2>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>Local Browser-Only Data:</strong> PDF merging,
                  splitting, compression, image resizing, background removal,
                  format conversion, calculators, and unit converters execute
                  locally in your browser via WebAssembly/JavaScript. Your files
                  never leave your device.
                </li>
                <li>
                  <strong>Transient Server Processing Data:</strong> AI writing,
                  PromptCraft, CSV email verification (DNS MX lookup), LESCO
                  bill analysis, and media inspection requests are processed in
                  server memory and discarded immediately after returning the
                  response.
                </li>
                <li>
                  <strong>Non-Personal Aggregate Diagnostics:</strong> Basic
                  uptime and server health metrics (e.g., <code>/api/health</code>)
                  containing zero personally identifiable information (PII).
                </li>
              </ul>
            </section>

            {/* 4. Use of Data */}
            <section id="use-of-data" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                3. How We Use Information
              </h2>
              <p>We use collected information strictly to:</p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>Execute the exact utility or conversion you requested.</li>
                <li>
                  Enforce security boundaries, SSRF URL validation, payload size
                  limits, and per-IP API rate limiting.
                </li>
                <li>
                  Detect and block automated scraping, unauthorized bot traffic,
                  or abusive requests.
                </li>
                <li>
                  Respond to user support inquiries, DMCA/copyright notices, and
                  legal compliance obligations.
                </li>
              </ul>
              <p>
                We <strong>never</strong> sell, rent, or trade your personal
                information or uploaded files to third-party data brokers.
              </p>
            </section>

            {/* 5. Cookies & Advertising */}
            <section id="cookies-ads" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                4. Cookies, Localization &amp; Advertising
              </h2>
              <p>
                We use essential functional cookies (such as remembering your
                selected interface language) and optional encrypted session
                cookies only if you voluntarily connect a Creator OAuth account.
              </p>
              <p>
                When display advertising (such as Google AdSense) is active,
                third-party ad partners may place cookies in accordance with
                your consent preferences, Google&apos;s Publisher Policies, GDPR,
                and CCPA. You can review or update your active consent choices
                below at any time.
              </p>
              <CookiePreferencesCard />
            </section>

            {/* 6. Third-Party Services & OAuth */}
            <section id="data-deletion" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                5. Third-Party APIs, Creator OAuth &amp; Data Deletion
              </h2>
              <p>
                Certain tools integrate with official third-party APIs (such as
                Meta/Instagram Graph API, TikTok API, YouTube oEmbed/Data API,
                and server-side AI inference providers). When you voluntarily
                connect a professional Instagram or TikTok account in our Reel
                Analyzer &amp; Auto DM tool:
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>Encrypted Token Storage:</strong> OAuth access and
                  refresh tokens are encrypted at rest using{" "}
                  <strong>AES-256-GCM</strong> and are never exposed to client
                  JavaScript.
                </li>
                <li>
                  <strong>Instant Disconnect &amp; Deletion:</strong> Clicking{" "}
                  <strong>Disconnect</strong> inside the tool immediately purges
                  your stored OAuth tokens, Auto DM rules, and webhook logs.
                </li>
                <li>
                  <strong>Automated Meta Data Deletion:</strong> Removing app
                  access in your Facebook or Instagram settings automatically
                  triggers our deletion callback at{" "}
                  <code>/api/webhooks/meta/data-deletion</code>.
                </li>
              </ul>
            </section>

            {/* 7. User Rights */}
            <section id="user-rights" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                6. Your Privacy Rights (GDPR, CCPA &amp; Global Standards)
              </h2>
              <p>
                Depending on your jurisdiction, you have the right to:
              </p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  <strong>Right of Access &amp; Portability:</strong> Request
                  confirmation of whether we hold any personal data about you
                  and receive a copy in a structured format.
                </li>
                <li>
                  <strong>Right to Rectification &amp; Erasure:</strong> Request
                  correction or permanent deletion of any personal data (such as
                  support emails or connected OAuth records).
                </li>
                <li>
                  <strong>Right to Restrict or Object:</strong> Object to
                  non-essential cookies or automated processing.
                </li>
              </ul>
            </section>

            {/* 8. Security Measures */}
            <section id="security-measures" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                7. Technical &amp; Organizational Security Measures
              </h2>
              <p>
                We implement defense-in-depth controls modeled on OWASP ASVS
                standards, including:
              </p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  Mandatory HTTPS/TLS encryption in transit with HSTS and strict
                  Content-Security-Policy (CSP) headers.
                </li>
                <li>
                  Strict SSRF validation blocking private, loopback, and cloud
                  metadata IP addresses on all URL-fetching endpoints.
                </li>
                <li>
                  Cross-site POST protection, payload size caps, input
                  sanitization, and automated rate limiting.
                </li>
              </ul>
            </section>

            {/* 9. Breach Notification, Violations & Legal Enforcement */}
            <section id="breach-enforcement" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                8. Data Breach Response, Policy Violations &amp; Legal Enforcement
              </h2>
              <p>
                Protecting platform integrity requires strict enforcement against
                unauthorized access, abuse, and security breaches:
              </p>
              <ul className="list-disc space-y-2.5 pl-5">
                <li>
                  <strong>Data Breach Notification Protocol:</strong> In the
                  unlikely event of a confirmed security incident affecting
                  stored user data (such as OAuth tokens or support records),
                  DevelopSuit will immediately isolate affected services, revoke
                  compromised credentials, investigate the root cause, and
                  notify affected users and applicable regulatory authorities
                  within <strong>72 hours</strong> as required by law.
                </li>
                <li>
                  <strong>Prohibited Conduct &amp; Security Breaches:</strong>{" "}
                  Users are strictly prohibited from attempting to bypass rate
                  limits, probe internal endpoints, inject malicious payloads
                  (XSS, SQL/command injection, SSRF), scrape APIs in bulk,
                  circumvent DRM/authentication, or upload unlawful content
                  (including CSAM or forged official identification documents).
                </li>
                <li>
                  <strong>Consequences of Breach or Violation:</strong> Any
                  individual or automated system found violating this Privacy
                  Policy, our Terms of Service, or platform security controls
                  will be subject to:
                  <ul className="mt-1.5 list-disc space-y-1 pl-5">
                    <li>
                      Immediate permanent IP and network-range blocking across
                      all {siteConfig.name} endpoints.
                    </li>
                    <li>
                      Immediate revocation of any connected OAuth sessions,
                      tokens, or API access without prior notice.
                    </li>
                    <li>
                      Preservation of security audit logs for investigation and
                      reporting to hosting providers, law enforcement, or
                      affected third-party platforms.
                    </li>
                    <li>
                      Civil and criminal legal remedies where unauthorized
                      access, data theft, DDoS attacks, or copyright
                      infringement causes damages to {siteConfig.name},
                      DevelopSuit, or its users.
                    </li>
                  </ul>
                </li>
              </ul>
            </section>

            {/* 10. Contact Information */}
            <section id="contact-info" className="scroll-mt-24 space-y-3 border-t border-[var(--border-default)] pt-6">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                9. Contact Information
              </h2>
              <p>
                If you have questions about this Privacy Policy, wish to exercise
                your data deletion rights, or need to report a security
                vulnerability or policy breach, please contact us directly:
              </p>
              <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 text-sm space-y-1">
                <p>
                  <strong className="text-[var(--text-primary)]">
                    Platform:
                  </strong>{" "}
                  {siteConfig.name} (Operated by DevelopSuit)
                </p>
                <p>
                  <strong className="text-[var(--text-primary)]">
                    Privacy &amp; Security Support:
                  </strong>{" "}
                  <a
                    href={`mailto:${siteConfig.supportEmail}`}
                    className="font-semibold text-[var(--text-primary)] underline underline-offset-4"
                  >
                    {siteConfig.supportEmail}
                  </a>
                </p>
                <p>
                  <strong className="text-[var(--text-primary)]">
                    Copyright &amp; Legal Notices:
                  </strong>{" "}
                  <a
                    href={`mailto:${siteConfig.copyrightEmail}`}
                    className="font-semibold text-[var(--text-primary)] underline underline-offset-4"
                  >
                    {siteConfig.copyrightEmail}
                  </a>
                </p>
                <p>
                  <strong className="text-[var(--text-primary)]">
                    Contact Form:
                  </strong>{" "}
                  <Link
                    href="/contact"
                    className="font-semibold text-[var(--text-primary)] underline underline-offset-4"
                  >
                    {siteConfig.url}/contact
                  </Link>
                </p>
              </div>
            </section>
          </article>
        </div>
      </div>
    </div>
  );
}
