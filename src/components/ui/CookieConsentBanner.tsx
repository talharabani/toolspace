"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  Cookie,
  Lock,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  buildPreferences,
  COOKIE_CATEGORIES,
  COOKIE_OPEN_EVENT,
  readCookiePreferences,
  saveCookiePreferences,
  type CookieCategoryId,
} from "@/lib/privacy/cookie-consent";

export function CookieConsentBanner() {
  const [bannerVisible, setBannerVisible] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [categories, setCategories] = useState<Record<CookieCategoryId, boolean>>({
    essential: true,
    preferences: true,
    analytics: true,
    advertising: true,
  });
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  useEffect(() => {
    const existing = readCookiePreferences();
    if (!existing) {
      setBannerVisible(true);
    } else {
      setCategories(existing.categories);
      setLastUpdated(existing.updatedAt);
    }

    const onOpenSettings = () => {
      const current = readCookiePreferences();
      if (current) {
        setCategories(current.categories);
        setLastUpdated(current.updatedAt);
      }
      setModalOpen(true);
    };

    window.addEventListener(COOKIE_OPEN_EVENT, onOpenSettings);
    return () => window.removeEventListener(COOKIE_OPEN_EVENT, onOpenSettings);
  }, []);

  function handleAcceptAll() {
    const prefs = buildPreferences("all");
    saveCookiePreferences(prefs);
    setCategories(prefs.categories);
    setLastUpdated(prefs.updatedAt);
    setBannerVisible(false);
    setModalOpen(false);
  }

  function handleEssentialOnly() {
    const prefs = buildPreferences("essential");
    saveCookiePreferences(prefs);
    setCategories(prefs.categories);
    setLastUpdated(prefs.updatedAt);
    setBannerVisible(false);
    setModalOpen(false);
  }

  function handleSaveCustom() {
    const allEnabled =
      categories.preferences && categories.analytics && categories.advertising;
    const allDisabled =
      !categories.preferences &&
      !categories.analytics &&
      !categories.advertising;
    const choice = allEnabled
      ? "all"
      : allDisabled
        ? "essential"
        : "custom";

    const prefs = buildPreferences(choice, categories);
    saveCookiePreferences(prefs);
    setLastUpdated(prefs.updatedAt);
    setBannerVisible(false);
    setModalOpen(false);
  }

  function toggleCategory(id: CookieCategoryId) {
    if (id === "essential") return;
    setCategories((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  if (!bannerVisible && !modalOpen) return null;

  return (
    <>
      {/* Compact Bottom Cookie Notice (OmniTools Black & White Theme) */}
      {bannerVisible && !modalOpen && (
        <div
          role="dialog"
          aria-label="Cookie preferences"
          className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-lg overflow-hidden rounded-2xl border border-[#222222]/15 bg-[#ffffff] shadow-2xl sm:right-auto sm:bottom-5 sm:left-5"
        >
          <div className="flex items-center justify-between bg-[#111111] px-4 py-2.5 text-white">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wide">
              <Cookie className="h-3.5 w-3.5 text-white/90" aria-hidden="true" />
              <span>Cookies &amp; Privacy Controls</span>
            </div>
            <button
              type="button"
              aria-label="Use essential cookies only"
              onClick={handleEssentialOnly}
              className="rounded-md p-1 text-white/70 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="p-4 space-y-3.5">
            <p className="text-xs leading-relaxed text-[#555555]">
              OmniTools uses essential cookies for security and language
              settings, plus optional preferences, analytics, and advertising
              cookies. Manage your choices anytime in our{" "}
              <Link
                href="/privacy-policy#cookies-ads"
                className="font-semibold text-[#111111] underline underline-offset-2"
              >
                Cookies Policy
              </Link>
              .
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleAcceptAll}
                className="rounded-lg bg-[#111111] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2a2a2a] cursor-pointer"
              >
                Accept All
              </button>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4d4d0] bg-[#f7f7f5] px-3.5 py-2 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#efefec] cursor-pointer"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                Customize
              </button>
              <button
                type="button"
                onClick={handleEssentialOnly}
                className="rounded-lg border border-[#e5e5e3] bg-white px-3.5 py-2 text-xs font-semibold text-[#555555] transition-colors hover:bg-[#f7f7f5] hover:text-[#111111] cursor-pointer"
              >
                Essential Only
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Interactive Cookie Preferences Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Manage Cookie Preferences"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#222222]/15 bg-[#ffffff] shadow-2xl">
            {/* Dark Signature Header */}
            <div className="flex items-start justify-between gap-4 bg-[#111111] px-5 py-4 text-white">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/75">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Privacy &amp; Cookie Center</span>
                </div>
                <h2 className="text-base sm:text-lg font-bold tracking-tight text-white">
                  Manage Your Cookie Preferences
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close cookie preferences"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Category Toggles */}
            <div className="max-h-[62vh] overflow-y-auto p-5 space-y-3 bg-[#f9f9f7]">
              <p className="text-xs leading-relaxed text-[#555555]">
                Choose which cookie categories OmniTools may store in your
                browser. Your choice is saved immediately and synced with our{" "}
                <Link
                  href="/privacy-policy#cookies-ads"
                  onClick={() => setModalOpen(false)}
                  className="font-semibold text-[#111111] underline underline-offset-2"
                >
                  Privacy &amp; Cookies Policy
                </Link>
                .
              </p>

              {COOKIE_CATEGORIES.map((cat) => {
                const enabled = cat.required || categories[cat.id];
                return (
                  <div
                    key={cat.id}
                    className="rounded-xl border border-[#e5e5e3] bg-white p-4 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-[#111111]">
                            {cat.title}
                          </span>
                          {cat.required && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#111111] px-2 py-0.5 text-[10px] font-semibold text-white">
                              <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                              Always Active
                            </span>
                          )}
                        </div>
                        <p className="text-xs leading-relaxed text-[#555555]">
                          {cat.description}
                        </p>
                        <p className="text-[11px] font-mono text-[#777777]">
                          Storage: {cat.cookiesUsed}
                        </p>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        aria-label={`Toggle ${cat.title}`}
                        disabled={cat.required}
                        onClick={() => toggleCategory(cat.id)}
                        className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${
                          cat.required
                            ? "cursor-not-allowed border-[#111111] bg-[#111111] opacity-80"
                            : enabled
                              ? "cursor-pointer border-[#111111] bg-[#111111]"
                              : "cursor-pointer border-[#d4d4d0] bg-[#e5e5e3]"
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                            enabled ? "translate-x-6" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                );
              })}

              {lastUpdated && (
                <p className="text-[11px] text-[#777777]">
                  Last saved:{" "}
                  {new Date(lastUpdated).toLocaleString(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              )}
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e5e5e3] bg-white px-5 py-3.5">
              <button
                type="button"
                onClick={handleEssentialOnly}
                className="rounded-lg border border-[#d4d4d0] bg-white px-3.5 py-2 text-xs font-semibold text-[#555555] transition-colors hover:bg-[#f7f7f5] hover:text-[#111111] cursor-pointer"
              >
                Essential Only
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveCustom}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#111111] bg-white px-4 py-2 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#f7f7f5] cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Save Preferences
                </button>
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  className="rounded-lg bg-[#111111] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2a2a2a] cursor-pointer"
                >
                  Accept All
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
