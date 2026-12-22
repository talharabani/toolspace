import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Primitives";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Copyright Policy",
  description: `Copyright & DMCA Policy for ${siteConfig.name}.`,
  alternates: { canonical: `${siteConfig.url}/copyright-policy` },
};

export default function CopyrightPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Copyright Policy" }]}
      />
      <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
        Copyright Policy
      </h1>
      <div className="mt-6 space-y-5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
        <p>
          {siteConfig.name} respects intellectual property rights and does not
          host, index, or archive third-party copyrighted media.
        </p>
        <p>
          Our tools operate strictly on user-submitted URLs through public
          oEmbed APIs or authorized media workflows, and do not bypass DRM,
          login walls, or private-content controls.
        </p>
        <p>
          If you are a copyright owner and have a concern regarding any tool or
          link behavior on {siteConfig.name}, please contact{" "}
          <a
            href={`mailto:${siteConfig.copyrightEmail}`}
            className="font-medium text-[var(--accent-primary)] underline"
          >
            {siteConfig.copyrightEmail}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
