import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Primitives";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${siteConfig.name} for support, bug reports, or copyright inquiries.`,
  alternates: { canonical: `${siteConfig.url}/contact` },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
      <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
        Contact {siteConfig.name}
      </h1>
      <div className="mt-6 space-y-6 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
        <p>
          Have a question, bug report, or suggestion for a new utility? Reach out
          using the appropriate email address below.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              General Support &amp; Feedback
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Report broken tools, accessibility issues, or feature requests.
            </p>
            <a
              href={`mailto:${siteConfig.supportEmail}`}
              className="mt-3 inline-block text-sm font-medium text-[var(--accent-primary)] hover:underline"
            >
              {siteConfig.supportEmail}
            </a>
          </div>
          <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Copyright &amp; Legal Notices
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Submit DMCA or rights-holder inquiries.
            </p>
            <a
              href={`mailto:${siteConfig.copyrightEmail}`}
              className="mt-3 inline-block text-sm font-medium text-[var(--accent-primary)] hover:underline"
            >
              {siteConfig.copyrightEmail}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
