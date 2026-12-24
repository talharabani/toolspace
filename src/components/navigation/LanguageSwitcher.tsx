"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe, Loader2 } from "lucide-react";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { LOCALE_MAP, SUPPORTED_LOCALES } from "@/config/i18n";

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, dict, isTranslating } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const current = LOCALE_MAP[locale] ?? LOCALE_MAP.en;

  return (
    <div ref={ref} className="relative" data-no-translate="true">
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${dict.nav.language}: ${current.nativeName}`}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors"
      >
        {isTranslating ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent-primary)]" aria-hidden="true" />
        ) : (
          <Globe className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
        )}
        <span className="font-semibold text-[var(--text-primary)]">
          {compact ? current.flag : current.nativeName}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="listbox"
          aria-label={dict.nav.language}
          className="absolute right-0 top-full z-50 mt-2 w-56 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-1.5 shadow-lg max-h-[70vh] overflow-y-auto overscroll-contain"
        >
          <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {dict.nav.language}
          </div>
          <div className="space-y-0.5">
            {SUPPORTED_LOCALES.map((item) => {
              const active = item.code === locale;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    setLocale(item.code);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-sm transition-colors ${
                    active
                      ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent-primary)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="inline-flex w-6 shrink-0 items-center justify-center rounded bg-[var(--bg-subtle)] px-1 py-0.5 text-[10px] font-bold text-[var(--text-muted)]">
                      {item.flag}
                    </span>
                    <span className="truncate">{item.nativeName}</span>
                  </span>
                  {active ? (
                    <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
                  ) : (
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {item.name}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
