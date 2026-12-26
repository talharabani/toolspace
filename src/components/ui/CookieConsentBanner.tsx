"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie, X } from "lucide-react";

const STORAGE_KEY = "omnitools_cookie_consent_v1";

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        setVisible(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  function saveChoice(choice: "all" | "essential") {
    try {
      window.localStorage.setItem(STORAGE_KEY, choice);
      window.dispatchEvent(new Event("omnitools:cookie-accepted"));
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 shadow-xl sm:right-auto sm:bottom-5 sm:left-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
          <Cookie className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Cookie &amp; Privacy Notice</span>
        </div>
        <button
          type="button"
          aria-label="Dismiss cookie notice"
          onClick={() => saveChoice("essential")}
          className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[#f1f1ef] hover:text-[#111111] cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
        OmniTools uses essential cookies for language preferences and security,
        plus optional analytics/advertising cookies where enabled. Read our{" "}
        <Link
          href="/privacy-policy#cookies-ads"
          className="font-semibold text-[var(--text-primary)] underline underline-offset-2"
        >
          Privacy Policy
        </Link>
        .
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => saveChoice("all")}
          className="rounded-lg bg-[#111111] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#2a2a2a] cursor-pointer"
        >
          Accept All
        </button>
        <button
          type="button"
          onClick={() => saveChoice("essential")}
          className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[#f1f1ef] cursor-pointer"
        >
          Essential Only
        </button>
      </div>
    </div>
  );
}
