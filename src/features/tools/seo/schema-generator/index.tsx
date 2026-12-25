"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

type SchemaType = "Article" | "WebApplication" | "Organization" | "FAQPage";

export default function SchemaGeneratorModule() {
  const [schemaType, setSchemaType] = useState<SchemaType>("Article");
  const [name, setName] = useState("How to Compress PDFs Safely");
  const [url, setUrl] = useState("https://toolspace.org/compress-pdf");
  const [description, setDescription] = useState(
    "A guide to reducing PDF file size in your browser."
  );
  const [authorOrOrg, setAuthorOrOrg] = useState("OmniTools");
  const [faqQ, setFaqQ] = useState("Is this tool free?");
  const [faqA, setFaqA] = useState("Yes, all core tools on OmniTools are free.");
  const [copied, setCopied] = useState(false);

  const jsonLd = useMemo(() => {
    let payload: Record<string, unknown>;
    if (schemaType === "Article") {
      payload = {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: name,
        description,
        url,
        publisher: { "@type": "Organization", name: authorOrOrg },
      };
    } else if (schemaType === "WebApplication") {
      payload = {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name,
        description,
        url,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      };
    } else if (schemaType === "Organization") {
      payload = {
        "@context": "https://schema.org",
        "@type": "Organization",
        name,
        url,
        description,
      };
    } else {
      payload = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: faqQ,
            acceptedAnswer: { "@type": "Answer", text: faqA },
          },
        ],
      };
    }

    return `<script type="application/ld+json">\n${JSON.stringify(payload, null, 2)}\n</script>`;
  }, [schemaType, name, url, description, authorOrOrg, faqQ, faqA]);

  async function handleCopy() {
    await navigator.clipboard?.writeText(jsonLd);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap gap-2">
        {(["Article", "WebApplication", "Organization", "FAQPage"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setSchemaType(t)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
              schemaType === t
                ? "bg-[var(--accent-primary)] text-white"
                : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {schemaType === "FAQPage" ? (
        <div className="grid gap-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Question</label>
            <input
              type="text"
              value={faqQ}
              onChange={(e) => setFaqQ(e.target.value)}
              className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Answer</label>
            <textarea
              rows={2}
              value={faqA}
              onChange={(e) => setFaqA(e.target.value)}
              className="mt-1 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] p-2.5 text-sm"
            />
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              {schemaType === "Article" ? "Headline" : "Name"}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">URL</label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
          {schemaType === "Article" && (
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">Publisher</label>
              <input
                type="text"
                value={authorOrOrg}
                onChange={(e) => setAuthorOrOrg(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
              />
            </div>
          )}
        </div>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            JSON-LD Script
          </span>
          <Button type="button" size="sm" variant="secondary" onClick={handleCopy}>
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy JSON-LD"}
          </Button>
        </div>
        <textarea
          rows={10}
          readOnly
          value={jsonLd}
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
        />
      </div>
    </div>
  );
}
