import { AdSlot } from "@/components/advertisements/AdSlot";
import { JsonLd } from "@/components/seo/JsonLd";
import { ImageBeforeAfterSlider } from "@/components/tools/ImageBeforeAfterSlider";
import { ToolCard } from "@/components/tools/ToolCard";
import { ToolUsageTracker } from "@/components/tools/ToolUsageTracker";
import { Alert, Breadcrumbs } from "@/components/ui/Primitives";
import { ToolIcon } from "@/components/ui/ToolIcon";
import { getCategoryById } from "@/config/categories.registry";
import { siteConfig } from "@/config/site";
import { getRelatedTools } from "@/config/tools.registry";
import { getToolContent } from "@/content/tools/all-tools-content";
import { ToolModuleLoader } from "@/features/tools/ToolModuleLoader";
import type { ToolDefinition } from "@/types/tools";

export function ToolPageTemplate({ tool }: { tool: ToolDefinition }) {
  const category = getCategoryById(tool.category);
  const content = getToolContent(tool.contentKey);
  const relatedTools = getRelatedTools(tool);
  const canonicalUrl = `${siteConfig.url}${tool.seo.canonicalPath}`;

  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: "Tools", href: "/tools" },
    ...(category
      ? [{ label: category.name, href: `/tools/${category.slug}` }]
      : []),
    { label: tool.name },
  ];

  const softwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.name,
    description: tool.seo.description,
    url: canonicalUrl,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.organization.name,
      url: siteConfig.url,
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbItems.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.label,
      ...(item.href ? { item: `${siteConfig.url}${item.href}` } : {}),
    })),
  };

  const faqJsonLd =
    content.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: content.faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.answer,
            },
          })),
        }
      : null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <ToolUsageTracker toolSlug={tool.slug} />
      <JsonLd data={softwareJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      {faqJsonLd && <JsonLd data={faqJsonLd} />}

      {/* 2. Breadcrumb Navigation */}
      <Breadcrumbs items={breadcrumbItems} />

      {/* 3 & 4. Tool-specific H1 & concise introduction */}
      <header className="mb-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--accent-primary)]">
            <ToolIcon name={tool.icon} className="h-5 w-5" />
          </span>
          <h1 className="text-2xl font-extrabold tracking-[-0.035em] leading-[1.1] text-[var(--text-primary)] sm:text-4xl">
            {tool.name}
          </h1>
        </div>
        <p className="mt-2.5 text-base leading-relaxed text-[var(--text-secondary)]">
          {tool.detailedDescription}
        </p>
      </header>

      {/* 5 & 6. Primary Functional Tool Interface */}
      <section aria-label={`${tool.name} interface`}>
        <ToolModuleLoader componentKey={tool.componentKey} toolName={tool.name} />
      </section>

      {tool.category === "images" && (
        <ImageBeforeAfterSlider toolSlug={tool.slug} toolName={tool.name} />
      )}

      {/* 7. Compliant Ad Placement below primary tool */}
      <AdSlot placement="below-tool" className="mt-6" />

      {/* Detailed Tool Content */}
      <div className="mt-10 space-y-10">
        {/* 8. How-to-use instructions (hidden on mobile, shown on laptop/desktop) */}
        {content.howToUse.length > 0 && (
          <section aria-labelledby="how-to-use-heading" className="hidden lg:block">
            <h2
              id="how-to-use-heading"
              className="text-xl font-semibold text-[var(--text-primary)]"
            >
              How to Use {tool.name}
            </h2>
            <ol className="mt-4 space-y-3">
              {content.howToUse.map((step, index) => (
                <li
                  key={index}
                  className="group flex items-start gap-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 transition-all duration-200 hover:border-[#111111] hover:bg-[#111111]"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-xs font-semibold text-[#111111] transition-colors group-hover:bg-white/15 group-hover:text-white">
                    {index + 1}
                  </span>
                  <span className="text-sm leading-relaxed text-[var(--text-secondary)] group-hover:text-white/85">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* 9. Tool Features (hidden on mobile, shown on laptop/desktop) */}
        {content.features.length > 0 && (
          <section aria-labelledby="features-heading" className="hidden lg:block">
            <h2
              id="features-heading"
              className="text-xl font-semibold text-[var(--text-primary)]"
            >
              Key Features
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {content.features.map((feature) => (
                <div
                  key={feature.title}
                  className="group rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 transition-all duration-200 hover:border-[#111111] hover:bg-[#111111]"
                >
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)] group-hover:text-white/75">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 10. Relevant Use Cases */}
        {content.useCases.length > 0 && (
          <section aria-labelledby="use-cases-heading">
            <h2
              id="use-cases-heading"
              className="text-xl font-semibold text-[var(--text-primary)]"
            >
              Common Use Cases
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">
              {content.useCases.map((useCase) => (
                <li key={useCase}>{useCase}</li>
              ))}
            </ul>
          </section>
        )}

        {/* 11. Limitations and Important Information (hidden on mobile, shown on laptop/desktop) */}
        {(content.limitations.length > 0 || content.complianceNotice) && (
          <section aria-labelledby="limitations-heading" className="hidden lg:block space-y-4">
            <h2
              id="limitations-heading"
              className="text-xl font-semibold text-[var(--text-primary)]"
            >
              Limitations &amp; Important Information
            </h2>
            {content.complianceNotice && (
              <Alert variant="info" title="Authorized Use Policy">
                {content.complianceNotice}
              </Alert>
            )}
            {content.limitations.length > 0 && (
              <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {content.limitations.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        )}

        <AdSlot placement="in-content" />

        {/* 12. Related Tools */}
        {relatedTools.length > 0 && (
          <section aria-labelledby="related-tools-heading">
            <h2
              id="related-tools-heading"
              className="text-xl font-semibold text-[var(--text-primary)]"
            >
              Related Tools
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {relatedTools.map((rel) => (
                <ToolCard key={rel.id} tool={rel} showCategory={false} />
              ))}
            </div>
          </section>
        )}

        {/* 13. Frequently Asked Questions */}
        {content.faqs.length > 0 && (
          <section aria-labelledby="faq-heading">
            <h2
              id="faq-heading"
              className="text-xl font-semibold text-[var(--text-primary)]"
            >
              Frequently Asked Questions
            </h2>
            <dl className="mt-4 divide-y divide-[var(--border-default)] rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)]">
              {content.faqs.map((faq) => (
                <div key={faq.question} className="p-4 sm:p-5">
                  <dt className="text-sm font-semibold text-[var(--text-primary)]">
                    {faq.question}
                  </dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {faq.answer}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
    </div>
  );
}
