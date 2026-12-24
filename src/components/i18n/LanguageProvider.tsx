"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import {
  GEO_COOKIE_NAME,
  getDictionary,
  isSupportedLocale,
  LANG_COOKIE_NAME,
  LOCALE_MAP,
  normalizeLanguageTag,
  type SupportedLocale,
  type UiDictionary,
} from "@/config/i18n";

interface LanguageContextValue {
  locale: SupportedLocale;
  setLocale: (next: SupportedLocale) => void;
  dict: UiDictionary;
  isTranslating: boolean;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: "en",
  setLocale: () => {},
  dict: getDictionary("en"),
  isTranslating: false,
});

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const prefix = `${name}=`;
  const parts = document.cookie.split(";");
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }
  return null;
}

function detectInitialLocale(): SupportedLocale {
  if (typeof window === "undefined") return "en";

  try {
    const stored = window.localStorage.getItem(LANG_COOKIE_NAME);
    if (isSupportedLocale(stored)) return stored;
  } catch {
    // Ignore storage access errors
  }

  const explicitCookie = readCookie(LANG_COOKIE_NAME);
  if (isSupportedLocale(explicitCookie)) return explicitCookie;

  const geoCookie = readCookie(GEO_COOKIE_NAME);
  if (isSupportedLocale(geoCookie)) return geoCookie;

  const browserLangs = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];
  for (const tag of browserLangs) {
    const matched = normalizeLanguageTag(tag);
    if (matched) return matched;
  }

  return "en";
}

function shouldSkipTextNode(node: Text): boolean {
  const parent = node.parentElement;
  if (!parent) return true;
  if (
    parent.closest(
      "script, style, noscript, code, pre, kbd, samp, textarea, [data-no-translate], [contenteditable='true']"
    )
  ) {
    return true;
  }
  const raw = node.nodeValue ?? "";
  const trimmed = raw.trim();
  if (trimmed.length < 2 || trimmed.length > 500) return true;
  // Skip pure numbers, punctuation, URLs, emails, or single technical tokens
  if (/^[\d\s.,:%+\-/$€£¥₹₨()[\]{}•|—–→←]+$/.test(trimmed)) return true;
  if (/^https?:\/\/\S+$/i.test(trimmed)) return true;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return true;
  return false;
}

function getTranslationCacheKey(locale: SupportedLocale): string {
  return `toolspace_tr_v1_${locale}`;
}

function loadTranslationCache(locale: SupportedLocale): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(getTranslationCacheKey(locale));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, string>)
      : {};
  } catch {
    return {};
  }
}

function saveTranslationCache(
  locale: SupportedLocale,
  cache: Record<string, string>
) {
  try {
    const entries = Object.entries(cache);
    const trimmed =
      entries.length > 800
        ? Object.fromEntries(entries.slice(entries.length - 800))
        : cache;
    window.localStorage.setItem(
      getTranslationCacheKey(locale),
      JSON.stringify(trimmed)
    );
  } catch {
    // Ignore quota errors
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [locale, setLocaleState] = useState<SupportedLocale>("en");
  const [isTranslating, setIsTranslating] = useState(false);
  const originalsRef = useRef<WeakMap<Text, string>>(new WeakMap());

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const initial = detectInitialLocale();
      if (initial !== "en") {
        setLocaleState(initial);
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const setLocale = useCallback((next: SupportedLocale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LANG_COOKIE_NAME, next);
    } catch {
      // Ignore storage errors
    }
    const secureFlag = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${LANG_COOKIE_NAME}=${encodeURIComponent(
      next
    )}; Path=/; Max-Age=31536000; SameSite=Lax${secureFlag}`;
  }, []);

  // Sync <html lang="..." dir="...">
  useEffect(() => {
    const meta = LOCALE_MAP[locale] ?? LOCALE_MAP.en;
    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir;
  }, [locale]);

  // Translate main content DOM nodes when locale !== "en", or restore English when locale === "en"
  useEffect(() => {
    const mainEl = document.getElementById("main-content");
    if (!mainEl) return;

    const controller = new AbortController();
    let cancelled = false;

    async function syncDomTranslations() {
      if (!mainEl) return;

      const walker = document.createTreeWalker(mainEl, NodeFilter.SHOW_TEXT);
      const nodes: Array<{ node: Text; original: string; leading: string; trailing: string }> = [];

      let current = walker.nextNode();
      while (current) {
        if (current.nodeType === Node.TEXT_NODE) {
          const textNode = current as Text;
          if (!shouldSkipTextNode(textNode)) {
            let original = originalsRef.current.get(textNode);
            if (original === undefined) {
              original = textNode.nodeValue ?? "";
              originalsRef.current.set(textNode, original);
            }
            const trimmed = original.trim();
            if (trimmed.length >= 2) {
              const leadingMatch = original.match(/^\s*/);
              const trailingMatch = original.match(/\s*$/);
              nodes.push({
                node: textNode,
                original: trimmed,
                leading: leadingMatch ? leadingMatch[0] : "",
                trailing: trailingMatch ? trailingMatch[0] : "",
              });
            }
          }
        }
        current = walker.nextNode();
      }

      if (locale === "en") {
        for (const item of nodes) {
          const targetText = `${item.leading}${item.original}${item.trailing}`;
          if (item.node.nodeValue !== targetText) {
            item.node.nodeValue = targetText;
          }
        }
        setIsTranslating(false);
        return;
      }

      const cache = loadTranslationCache(locale);
      const uncachedSet = new Set<string>();

      for (const item of nodes) {
        const cached = cache[item.original];
        if (cached) {
          item.node.nodeValue = `${item.leading}${cached}${item.trailing}`;
        } else {
          uncachedSet.add(item.original);
        }
      }

      const uncached = Array.from(uncachedSet);
      if (uncached.length === 0) {
        setIsTranslating(false);
        return;
      }

      setIsTranslating(true);
      const BATCH_SIZE = 45;

      try {
        for (let i = 0; i < uncached.length; i += BATCH_SIZE) {
          if (cancelled) return;
          const batch = uncached.slice(i, i + BATCH_SIZE);
          const res = await fetch("/api/tools/ui-translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ targetLocale: locale, texts: batch }),
            signal: controller.signal,
          });

          if (!res.ok) break;
          const data = (await res.json()) as { translations?: string[] };
          if (!Array.isArray(data.translations)) continue;

          batch.forEach((src, idx) => {
            const translated = data.translations?.[idx];
            if (typeof translated === "string" && translated.trim()) {
              cache[src] = translated.trim();
            }
          });

          if (!cancelled) {
            for (const item of nodes) {
              const translated = cache[item.original];
              if (translated) {
                item.node.nodeValue = `${item.leading}${translated}${item.trailing}`;
              }
            }
          }
        }
        saveTranslationCache(locale, cache);
      } catch {
        // Ignore abort / network errors gracefully
      } finally {
        if (!cancelled) {
          setIsTranslating(false);
        }
      }
    }

    // Wait one animation frame for dynamic tool components to settle
    const timer = window.setTimeout(() => {
      void syncDomTranslations();
    }, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [locale, pathname]);

  const dict = useMemo(() => getDictionary(locale), [locale]);

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      dict,
      isTranslating,
    }),
    [locale, setLocale, dict, isTranslating]
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
