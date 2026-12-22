import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Primitives";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About",
  description: `Learn about ${siteConfig.name}, our principles, and our commitment to free, accessible online utilities.`,
  alternates: { canonical: `${siteConfig.url}/about` },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />
      <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
        About {siteConfig.name}
      </h1>
      <div className="mt-6 space-y-5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
        <p>
          {siteConfig.name} is an online utility platform designed to provide
          fast, reliable, and free browser-based tools without mandatory
          registration, subscriptions, or paywalls.
        </p>
        <p>
          Every tool on {siteConfig.name} is built as an independent module with
          transparent behavior. Where third-party platforms restrict direct
          access or require user authentication, we explain those limitations
          clearly and point to official, authorized workflows rather than
          simulating unsupported downloads.
        </p>
        <h2 className="pt-2 text-lg font-semibold text-[var(--text-primary)]">
          Core Principles
        </h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Free access to all core utilities without credit limits.</li>
          <li>No mandatory sign-up or personal data collection to run tools.</li>
          <li>Respect for copyright, platform terms of service, and user privacy.</li>
          <li>Fast, accessible interfaces that work across mobile and desktop devices.</li>
        </ul>
      </div>
    </div>
  );
}
