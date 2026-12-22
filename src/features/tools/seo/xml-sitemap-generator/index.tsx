"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { Button } from "@/components/ui/Primitives";
import { triggerBlobDownload } from "@/lib/utilities/file-helpers";

function escXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export default function XmlSitemapGeneratorModule() {
  const [urlsInput, setUrlsInput] = useState(
    "https://toolspace.org/\nhttps://toolspace.org/tools\nhttps://toolspace.org/json-formatter"
  );
  const [changefreq, setChangefreq] = useState("weekly");
  const [priority, setPriority] = useState("0.8");
  const [lastmod, setLastmod] = useState("2026-12-22");
  const [copied, setCopied] = useState(false);

  const xml = useMemo(() => {
    const urls = urlsInput
      .split(/\r?\n/)
      .map((u) => u.trim())
      .filter((u) => /^https?:\/\//i.test(u));

    const entries = urls.map(
      (url) => `  <url>
    <loc>${escXml(url)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""}
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`
    );

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</urlset>`;
  }, [urlsInput, changefreq, priority, lastmod]);

  async function handleCopy() {
    await navigator.clipboard?.writeText(xml);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Change Frequency
          </label>
          <select
            value={changefreq}
            onChange={(e) => setChangefreq(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            {["daily", "weekly", "monthly", "yearly"].map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Priority
          </label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            {["1.0", "0.9", "0.8", "0.7", "0.5", "0.3"].map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Last Modified
          </label>
          <input
            type="date"
            value={lastmod}
            onChange={(e) => setLastmod(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            URLs (one per line, starting with https://)
          </label>
          <textarea
            rows={8}
            value={urlsInput}
            onChange={(e) => setUrlsInput(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Generated sitemap.xml
          </label>
          <textarea
            rows={8}
            readOnly
            value={xml}
            className="mt-1.5 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
          />
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" size="sm" variant="secondary" onClick={handleCopy}>
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy XML"}
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={() =>
            triggerBlobDownload(
              new Blob([xml], { type: "application/xml;charset=utf-8" }),
              "sitemap.xml"
            )
          }
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Download sitemap.xml
        </Button>
      </div>
    </div>
  );
}
