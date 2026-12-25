"use client";

import { useState } from "react";

export default function SerpPreviewModule() {
  const [title, setTitle] = useState("Compress PDF — Reduce PDF File Size Online Free | OmniTools");
  const [url, setUrl] = useState("https://toolspace.org/compress-pdf");
  const [description, setDescription] = useState(
    "Compress PDF files locally in your browser with lossless structure optimization or image-quality levels and see exact file size savings."
  );
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");

  const displayTitle =
    title.length > 60 ? `${title.slice(0, 57)}...` : title || "Untitled Page";
  const displayDesc =
    description.length > 160
      ? `${description.slice(0, 157)}...`
      : description || "Add a meta description to preview how it appears in search results.";

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-4">
        <div>
          <div className="flex justify-between text-xs">
            <label className="font-medium text-[var(--text-secondary)]">SEO Title</label>
            <span className={title.length > 60 ? "text-[var(--status-error)] font-medium" : "text-[var(--text-muted)]"}>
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

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Canonical URL
          </label>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs">
            <label className="font-medium text-[var(--text-secondary)]">Meta Description</label>
            <span className={description.length > 160 ? "text-[var(--status-error)] font-medium" : "text-[var(--text-muted)]"}>
              {description.length} / 160 chars
            </span>
          </div>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 text-sm"
          />
        </div>
      </div>

      <div className="flex gap-2">
        {(["desktop", "mobile"] as const).map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDevice(d)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
              device === d
                ? "bg-[var(--accent-primary)] text-white"
                : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
            }`}
          >
            {d === "desktop" ? "Desktop Preview" : "Mobile Preview"}
          </button>
        ))}
      </div>

      <div
        className={`rounded-lg border border-[var(--border-default)] bg-white p-5 space-y-1 ${
          device === "mobile" ? "max-w-sm" : "max-w-2xl"
        }`}
      >
        <p className="text-xs text-[#202124] truncate">{url}</p>
        <p className="text-lg font-medium leading-snug text-[#1a0dab]">
          {displayTitle}
        </p>
        <p className="text-sm leading-relaxed text-[#4d5156]">{displayDesc}</p>
      </div>
    </div>
  );
}
