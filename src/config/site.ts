export const RESERVED_ROUTES = new Set<string>([
  "tools",
  "blog",
  "about",
  "contact",
  "privacy-policy",
  "terms-of-service",
  "copyright-policy",
  "disclaimer",
  "api",
  "sitemap.xml",
  "robots.txt",
  "ads.txt",
  "manifest.webmanifest",
  "_next",
  "favicon.ico",
]);

const resolvedSiteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000")
).replace(/\/+$/, "");

export const siteConfig = {
  name: "Toolspace",
  tagline: "Free, Fast Online Utilities Built for Everyday Work",
  description:
    "Toolspace offers 140+ free, fast, privacy-conscious online tools—including AI background remover, PDF editor & converters, image tools, invoice & receipt generators, calculators, CSS generators, and developer & SEO utilities with zero login or paywalls.",
  url: resolvedSiteUrl,
  supportEmail: "support@toolspace.org",
  copyrightEmail: "copyright@toolspace.org",
  gscVerification: process.env.NEXT_PUBLIC_GSC_VERIFICATION || "",
  locale: "en_US",
  language: "en",
  organization: {
    name: "Toolspace",
    legalName: "Toolspace Utilities",
    foundingYear: 2026,
  },
} as const;
