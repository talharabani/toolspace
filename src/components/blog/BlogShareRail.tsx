"use client";

import { useState } from "react";
import { Check, Link2, Mail, Share2 } from "lucide-react";

export function BlogShareRail({
  title,
  url,
}: {
  title: string;
  url: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  }

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  return (
    <div className="sticky top-24 flex flex-row lg:flex-col items-center gap-2.5">
      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on X"
        className="flex h-9 w-9 items-center justify-center rounded-full bg-[#111111] text-white text-xs font-bold transition-transform hover:scale-105"
      >
        𝕏
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on Facebook"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d4d4d4] bg-white text-[#111111] text-xs font-bold transition-colors hover:bg-[#111111] hover:text-white"
      >
        f
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on LinkedIn"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d4d4d4] bg-white text-[#111111] text-[11px] font-bold transition-colors hover:bg-[#111111] hover:text-white"
      >
        in
      </a>
      <a
        href={`mailto:?subject=${encodedTitle}&body=${encodedUrl}`}
        aria-label="Share via Email"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d4d4d4] bg-white text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
      >
        <Mail className="h-4 w-4" aria-hidden="true" />
      </a>
      <button
        type="button"
        onClick={() => void copyLink()}
        aria-label="Copy article link"
        title="Copy link"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d4d4d4] bg-white text-[#111111] transition-colors hover:bg-[#111111] hover:text-white cursor-pointer"
      >
        {copied ? (
          <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
        ) : (
          <Link2 className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
      <span className="hidden lg:inline-flex items-center gap-1 pt-1 text-[10px] uppercase tracking-widest text-[#888888]">
        <Share2 className="h-3 w-3" aria-hidden="true" />
      </span>
    </div>
  );
}
