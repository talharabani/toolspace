export type CookieCategoryId =
  | "essential"
  | "preferences"
  | "analytics"
  | "advertising";

export type CookieConsentChoice = "all" | "essential" | "custom";

export interface CookieCategoryDefinition {
  id: CookieCategoryId;
  title: string;
  description: string;
  cookiesUsed: string;
  required: boolean;
}

export interface CookiePreferences {
  version: 1;
  choice: CookieConsentChoice;
  categories: Record<CookieCategoryId, boolean>;
  updatedAt: string;
}

export const COOKIE_CONSENT_KEY = "omnitools_cookie_consent_v1";
export const COOKIE_PREFS_KEY = "omnitools_cookie_prefs_v1";
export const COOKIE_NAME = "omnitools_consent";
export const COOKIE_OPEN_EVENT = "omnitools:open-cookie-settings";
export const COOKIE_UPDATED_EVENT = "omnitools:cookie-updated";
export const COOKIE_ACCEPTED_EVENT = "omnitools:cookie-accepted";

export const COOKIE_CATEGORIES: CookieCategoryDefinition[] = [
  {
    id: "essential",
    title: "Essential & Security",
    description:
      "Required for core site navigation, CSRF/rate-limit protection, interface language selection, and voluntary Creator OAuth sessions.",
    cookiesUsed: "omnitools_consent, omnitools_locale, visitor session",
    required: true,
  },
  {
    id: "preferences",
    title: "Preferences & Tool History",
    description:
      "Remembers your recent tools, speaking practice dashboard stats, and workspace display settings locally in your browser.",
    cookiesUsed: "omnitools_recent_tools, omnitools_english_speaking_stats_v1",
    required: false,
  },
  {
    id: "analytics",
    title: "Anonymous Analytics",
    description:
      "Helps us measure tool reliability, page speed, and popular utilities without collecting personal identities or uploaded files.",
    cookiesUsed: "omnitools_analytics_consent",
    required: false,
  },
  {
    id: "advertising",
    title: "Advertising & Personalization",
    description:
      "Controls whether third-party ad partners (such as Google AdSense) can use cookies for relevant display ads when enabled.",
    cookiesUsed: "Google Consent Mode v2 (ad_storage, ad_user_data)",
    required: false,
  },
];

export function buildPreferences(
  choice: CookieConsentChoice,
  custom?: Partial<Record<CookieCategoryId, boolean>>
): CookiePreferences {
  const categories: Record<CookieCategoryId, boolean> =
    choice === "all"
      ? {
          essential: true,
          preferences: true,
          analytics: true,
          advertising: true,
        }
      : choice === "essential"
        ? {
            essential: true,
            preferences: false,
            analytics: false,
            advertising: false,
          }
        : {
            essential: true,
            preferences: Boolean(custom?.preferences),
            analytics: Boolean(custom?.analytics),
            advertising: Boolean(custom?.advertising),
          };

  return {
    version: 1,
    choice,
    categories,
    updatedAt: new Date().toISOString(),
  };
}

export function readCookiePreferences(): CookiePreferences | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(COOKIE_PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
      if (parsed && parsed.categories) {
        return {
          version: 1,
          choice:
            parsed.choice === "all" ||
            parsed.choice === "essential" ||
            parsed.choice === "custom"
              ? parsed.choice
              : "essential",
          categories: {
            essential: true,
            preferences: Boolean(parsed.categories.preferences),
            analytics: Boolean(parsed.categories.analytics),
            advertising: Boolean(parsed.categories.advertising),
          },
          updatedAt:
            typeof parsed.updatedAt === "string"
              ? parsed.updatedAt
              : new Date().toISOString(),
        };
      }
    }

    const legacy = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    if (legacy === "all" || legacy === "essential") {
      return buildPreferences(legacy);
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function saveCookiePreferences(prefs: CookiePreferences): void {
  if (typeof window === "undefined") return;
  const normalized: CookiePreferences = {
    ...prefs,
    version: 1,
    categories: {
      ...prefs.categories,
      essential: true,
    },
    updatedAt: new Date().toISOString(),
  };

  try {
    window.localStorage.setItem(COOKIE_CONSENT_KEY, normalized.choice);
    window.localStorage.setItem(COOKIE_PREFS_KEY, JSON.stringify(normalized));

    // Persist a real first-party consent cookie (180 days)
    const maxAgeSeconds = 180 * 24 * 60 * 60;
    const secureFlag =
      window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${COOKIE_NAME}=${encodeURIComponent(
      normalized.choice
    )}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax${secureFlag}`;

    // Sync Google Consent Mode v2 if gtag is loaded
    const w = window as unknown as {
      gtag?: (...args: unknown[]) => void;
    };
    if (typeof w.gtag === "function") {
      w.gtag("consent", "update", {
        analytics_storage: normalized.categories.analytics
          ? "granted"
          : "denied",
        ad_storage: normalized.categories.advertising ? "granted" : "denied",
        ad_user_data: normalized.categories.advertising
          ? "granted"
          : "denied",
        ad_personalization: normalized.categories.advertising
          ? "granted"
          : "denied",
        functionality_storage: normalized.categories.preferences
          ? "granted"
          : "denied",
      });
    }

    window.dispatchEvent(new Event(COOKIE_ACCEPTED_EVENT));
    window.dispatchEvent(
      new CustomEvent<CookiePreferences>(COOKIE_UPDATED_EVENT, {
        detail: normalized,
      })
    );
  } catch {
    // ignore storage/cookie errors
  }
}

export function openCookiePreferences(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(COOKIE_OPEN_EVENT));
}
