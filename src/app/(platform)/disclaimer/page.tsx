import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Primitives";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: `Platform disclaimer for ${siteConfig.name}.`,
  alternates: { canonical: `${siteConfig.url}/disclaimer` },
};

export default function DisclaimerPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Disclaimer" }]}
      />
      <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
        Disclaimer
      </h1>
      <div className="mt-6 space-y-5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
        <p>
          {siteConfig.name} is an independent utility platform and is not
          affiliated with, endorsed by, or sponsored by Pinterest, TikTok,
          Instagram (Meta), or YouTube (Google).
        </p>
        <p>
          All product names, logos, and trademarks belong to their respective
          owners and are referenced solely to describe compatibility and
          authorized user workflows.
        </p>
      </div>
    </div>
  );
}
