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
          limits and protect the platform from abuse.
        </p>

        <h2
          id="data-deletion"
          className="text-lg font-semibold text-[var(--text-primary)]"
        >
          3. Creator OAuth Connections (Instagram, Meta &amp; TikTok) &amp; Data Deletion
        </h2>
        <p>
          When you voluntarily connect a professional Instagram (Business/Creator)
          or TikTok account in our Reel Analyzer &amp; Auto DM tool, we request
          only the minimum official OAuth permissions needed to display your
          insights and send automated comment replies you configure.
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Token Encryption:</strong> All OAuth access and refresh
            tokens are encrypted at rest using AES-256-GCM before storage and
            never exposed to browser JavaScript.
          </li>
          <li>
            <strong>Disconnect &amp; Instant Deletion:</strong> You can click{" "}
            <strong>Disconnect</strong> inside the tool at any time to
            immediately delete your stored OAuth tokens, Auto DM rules, and
            comment event logs from our database.
          </li>
          <li>
            <strong>Meta Data Deletion Callback:</strong> You may also remove
            app access directly from your Facebook/Instagram Settings &rarr; Apps
            and Websites, which triggers our automated data deletion endpoint
            at{" "}
            <code>/api/webhooks/meta/data-deletion</code>.
          </li>
        </ul>
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          4. Advertising &amp; Consent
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
