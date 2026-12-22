"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { Button } from "@/components/ui/Primitives";
import { triggerBlobDownload } from "@/lib/utilities/file-helpers";

export default function RobotsTxtGeneratorModule() {
  const [userAgent, setUserAgent] = useState("*");
  const [defaultPolicy, setDefaultPolicy] = useState<"allow" | "disallow">("allow");
  const [disallowPaths, setDisallowPaths] = useState("/api/\n/admin/");
  const [allowPaths, setAllowPaths] = useState("/");
  const [crawlDelay, setCrawlDelay] = useState("");
  const [sitemapUrl, setSitemapUrl] = useState("https://toolspace.org/sitemap.xml");
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    const lines: string[] = [`User-agent: ${userAgent.trim() || "*"}`];
    if (defaultPolicy === "disallow") {
      lines.push("Disallow: /");
    } else {
      const allows = allowPaths.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      const disallows = disallowPaths.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      allows.forEach((p) => lines.push(`Allow: ${p}`));
      disallows.forEach((p) => lines.push(`Disallow: ${p}`));
    }
    if (crawlDelay.trim() && Number(crawlDelay) > 0) {
      lines.push(`Crawl-delay: ${Number(crawlDelay)}`);
    }
    if (sitemapUrl.trim()) {
      lines.push("");
      lines.push(`Sitemap: ${sitemapUrl.trim()}`);
    }
    return lines.join("\n");
  }, [userAgent, defaultPolicy, disallowPaths, allowPaths, crawlDelay, sitemapUrl]);

  async function handleCopy() {
    await navigator.clipboard?.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            User-agent
          </label>
          <input
            type="text"
            value={userAgent}
            onChange={(e) => setUserAgent(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm font-mono"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Default Policy
          </label>
          <select
            value={defaultPolicy}
            onChange={(e) => setDefaultPolicy(e.target.value as "allow" | "disallow")}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            <option value="allow">Allow crawling (with exclusions)</option>
            <option value="disallow">Disallow all crawling</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Allow Paths (one per line)
          </label>
          <textarea
            rows={3}
            value={allowPaths}
            onChange={(e) => setAllowPaths(e.target.value)}
            disabled={defaultPolicy === "disallow"}
            className="mt-1 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] p-2.5 font-mono text-xs disabled:opacity-50"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Disallow Paths (one per line)
          </label>
          <textarea
            rows={3}
            value={disallowPaths}
            onChange={(e) => setDisallowPaths(e.target.value)}
            disabled={defaultPolicy === "disallow"}
            className="mt-1 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] p-2.5 font-mono text-xs disabled:opacity-50"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Sitemap URL
          </label>
          <input
            type="url"
            value={sitemapUrl}
            onChange={(e) => setSitemapUrl(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Crawl-delay (seconds, optional)
          </label>
          <input
            type="number"
            min={0}
            value={crawlDelay}
            onChange={(e) => setCrawlDelay(e.target.value)}
            placeholder="Leave blank for default"
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Generated robots.txt
          </span>
          <div className="flex gap-2">
            <Button type="button" size="sm" variant="secondary" onClick={handleCopy}>
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() =>
                triggerBlobDownload(
                  new Blob([output], { type: "text/plain;charset=utf-8" }),
                  "robots.txt"
                )
              }
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download robots.txt
            </Button>
          </div>
        </div>
        <textarea
          rows={7}
          readOnly
          value={output}
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
        />
      </div>
    </div>
  );
}
