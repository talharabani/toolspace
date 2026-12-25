"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

function escAttr(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export default function MetaTagGeneratorModule() {
  const [title, setTitle] = useState("OmniTools — Free Online Utilities");
  const [description, setDescription] = useState(
    "Fast, free browser-based PDF, image, converter, calculator, and developer tools with no registration."
  );
  const [keywords, setKeywords] = useState("online tools, pdf converter, image compressor");
  const [author, setAuthor] = useState("OmniTools");
  const [canonical, setCanonical] = useState("https://toolspace.org/");
  const [robots, setRobots] = useState("index, follow");
  const [copied, setCopied] = useState(false);

  const html = useMemo(() => {
    const lines = [
      '<meta charset="UTF-8" />',
      '<meta name="viewport" content="width=device-width, initial-scale=1.0" />',
      title.trim() ? `<title>${escAttr(title.trim())}</title>` : "",
      description.trim()
        ? `<meta name="description" content="${escAttr(description.trim())}" />`
        : "",
      keywords.trim()
        ? `<meta name="keywords" content="${escAttr(keywords.trim())}" />`
        : "",
      author.trim()
        ? `<meta name="author" content="${escAttr(author.trim())}" />`
        : "",
      `<meta name="robots" content="${robots}" />`,
      canonical.trim()
        ? `<link rel="canonical" href="${escAttr(canonical.trim())}" />`
        : "",
    ].filter(Boolean);
    return lines.join("\n");
  }, [title, description, keywords, author, canonical, robots]);

  async function handleCopy() {
    await navigator.clipboard?.writeText(html);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <div className="flex justify-between text-xs">
            <label className="font-medium text-[var(--text-secondary)]">Page Title</label>
            <span className={title.length > 60 ? "text-[var(--status-error)]" : "text-[var(--text-muted)]"}>
              {title.length} / 60 chars
            </span>
          </div>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <div className="flex justify-between text-xs">
            <label className="font-medium text-[var(--text-secondary)]">Meta Description</label>
            <span className={description.length > 160 ? "text-[var(--status-error)]" : "text-[var(--text-muted)]"}>
              {description.length} / 160 chars
            </span>
          </div>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Keywords (comma-separated)
          </label>
          <input
            type="text"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Canonical URL
          </label>
          <input
            type="url"
            value={canonical}
            onChange={(e) => setCanonical(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Author
          </label>
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Robots Directive
          </label>
          <select
            value={robots}
            onChange={(e) => setRobots(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            <option value="index, follow">index, follow</option>
            <option value="noindex, follow">noindex, follow</option>
            <option value="index, nofollow">index, nofollow</option>
            <option value="noindex, nofollow">noindex, nofollow</option>
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Generated HTML Meta Tags
          </span>
          <Button type="button" size="sm" variant="secondary" onClick={handleCopy}>
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy HTML"}
          </Button>
        </div>
        <textarea
          rows={7}
          readOnly
          value={html}
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
        />
      </div>
    </div>
  );
}
