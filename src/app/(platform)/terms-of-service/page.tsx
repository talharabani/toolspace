import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Primitives";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of Service governing the use of ${siteConfig.name}.`,
  alternates: { canonical: `${siteConfig.url}/terms-of-service` },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Terms of Service" }]}
      />
      <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
        Terms of Service
      </h1>
      <p className="mt-2 text-xs text-[var(--text-muted)]">
        Last updated: December 22, 2026
      </p>
      <div className="mt-6 space-y-5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
        <p>
          By accessing {siteConfig.name}, you agree to use our utilities solely
          for lawful purposes and in compliance with all applicable copyright
          laws and third-party platform terms.
        </p>
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          Acceptable Use
        </h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>You may not use automated scripts to overload or abuse our APIs.</li>
          <li>
            You are solely responsible for ensuring you own or have permission
            to access or save any media you inspect.
          </li>
          <li>
            Utilities are provided &ldquo;as is&rdquo; without warranties of
            uninterrupted availability.
          </li>
        </ul>
      </div>
    </div>
  );
}
