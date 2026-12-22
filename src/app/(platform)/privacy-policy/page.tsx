import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Primitives";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy Policy for ${siteConfig.name}. Learn how we handle submitted URLs, logs, and cookies.`,
  alternates: { canonical: `${siteConfig.url}/privacy-policy` },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]}
      />
      <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
        Privacy Policy
      </h1>
      <p className="mt-2 text-xs text-[var(--text-muted)]">
        Last updated: December 22, 2026
      </p>
      <div className="mt-6 space-y-5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
        <p>
          {siteConfig.name} is designed to operate without user accounts or
          mandatory personal data collection.
        </p>
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          1. Information Processed by Tools
        </h2>
        <p>
          When you submit a URL to an inspection tool, the URL is processed
          in-memory to retrieve public metadata or authorized streams. We do
          not permanently store submitted URLs or downloaded media files.
        </p>
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          2. Security &amp; Rate Limiting
        </h2>
        <p>
          We temporarily process request IP addresses in memory to enforce rate
          limits and prevent abuse of public API endpoints.
        </p>
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          3. Advertising &amp; Consent
        </h2>
        <p>
          If display advertising (such as Google AdSense) is enabled in the
          future, third-party vendors may use cookies in accordance with your
          consent preferences and applicable privacy laws.
        </p>
      </div>
    </div>
  );
}
