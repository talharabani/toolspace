"use client";

import { useEffect, useState } from "react";
import { Cookie, SlidersHorizontal } from "lucide-react";
import {
  COOKIE_CATEGORIES,
  COOKIE_UPDATED_EVENT,
  openCookiePreferences,
  readCookiePreferences,
  type CookiePreferences,
} from "@/lib/privacy/cookie-consent";

export function CookiePreferencesCard() {
  const [prefs, setPrefs] = useState<CookiePreferences | null>(null);

  useEffect(() => {
    setPrefs(readCookiePreferences());
    const onUpdated = () => {
      setPrefs(readCookiePreferences());
    };
    window.addEventListener(COOKIE_UPDATED_EVENT, onUpdated);
    return () => window.removeEventListener(COOKIE_UPDATED_EVENT, onUpdated);
  }, []);

  const statusLabel = !prefs
    ? "Default (Pending)"
    : prefs.choice === "all"
      ? "All Cookies Accepted"
      : prefs.choice === "essential"
        ? "Essential Only"
        : "Custom Preferences";

  return (
    <div className="mt-4 overflow-hidden rounded-2xl border border-[#222222]/15 bg-[#ffffff] shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#111111] px-4 py-3 text-white">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wide">
          <Cookie className="h-4 w-4 text-white/90" aria-hidden="true" />
          <span>Your Live Cookie Settings</span>
        </div>
        <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white">
          {statusLabel}
        </span>
      </div>

      <div className="p-4 space-y-3">
        <div className="grid gap-2 sm:grid-cols-2">
          {COOKIE_CATEGORIES.map((cat) => {
            const active =
              cat.required || (prefs ? prefs.categories[cat.id] : false);
            return (
              <div
                key={cat.id}
                className="flex items-center justify-between rounded-xl border border-[#e5e5e3] bg-[#f9f9f7] px-3 py-2 text-xs"
              >
                <span className="font-semibold text-[#111111]">{cat.title}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    active
                      ? "bg-[#111111] text-white"
                      : "border border-[#d4d4d0] bg-white text-[#666666]"
                  }`}
                >
                  {cat.required ? "Always On" : active ? "Enabled" : "Off"}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-[11px] text-[#666666]">
            {prefs?.updatedAt
              ? `Updated ${new Date(prefs.updatedAt).toLocaleDateString()}`
              : "Changes are saved immediately to your browser."}
          </p>
          <button
            type="button"
            onClick={openCookiePreferences}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#111111] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2a2a2a] cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Manage Cookie Preferences
          </button>
        </div>
      </div>
    </div>
  );
}
