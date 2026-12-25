"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export default function OpenGraphGeneratorModule() {
  const [title, setTitle] = useState("OmniTools — Free Online Utilities");
  const [description, setDescription] = useState(
    "Fast, free browser-based PDF, image, and developer tools."
  );
  const [url, setUrl] = useState("https://toolspace.org");
  const [image, setImage] = useState("https://toolspace.org/og-image.png");
  const [siteName, setSiteName] = useState("OmniTools");
  const [ogType, setOgType] = useState("website");
  const [copied, setCopied] = useState(false);

  const code = useMemo(() => {
    return [
      `<meta property="og:type" content="${ogType}" />`,
      siteName ? `<meta property="og:site_name" content="${esc(siteName)}" />` : "",
      title ? `<meta property="og:title" content="${esc(title)}" />` : "",
      description ? `<meta property="og:description" content="${esc(description)}" />` : "",
      url ? `<meta property="og:url" content="${esc(url)}" />` : "",
      image ? `<meta property="og:image" content="${esc(image)}" />` : "",
      `<meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}" />`,
      title ? `<meta name="twitter:title" content="${esc(title)}" />` : "",
      description ? `<meta name="twitter:description" content="${esc(description)}" />` : "",
      image ? `<meta name="twitter:image" content="${esc(image)}" />` : "",
    ]
      .filter(Boolean)
      .join("\n");
  }, [title, description, url, image, siteName, ogType]);

  async function handleCopy() {
    await navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">og:title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">og:site_name</label>
          <input
            type="text"
            value={siteName}
            onChange={(e) => setSiteName(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-[var(--text-secondary)]">og:description</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] p-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">og:url</label>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">og:type</label>
          <select
            value={ogType}
            onChange={(e) => setOgType(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            <option value="website">website</option>
            <option value="article">article</option>
            <option value="product">product</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-[var(--text-secondary)]">og:image URL</label>
          <input
            type="url"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
      </div>

      {/* Share Card Preview */}
      <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 max-w-md space-y-1">
        <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
          Social Card Preview &middot; {siteName || "Site"}
        </p>
        <p className="text-sm font-semibold text-[var(--text-primary)]">{title}</p>
        <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{description}</p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Open Graph &amp; Twitter Meta Tags
          </span>
          <Button type="button" size="sm" variant="secondary" onClick={handleCopy}>
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy Tags"}
          </Button>
        </div>
        <textarea
          rows={8}
          readOnly
          value={code}
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
        />
      </div>
    </div>
  );
}
