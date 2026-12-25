export const RESERVED_ROUTES = new Set<string>([
  "tools",
  "categories",
  "resources",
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

export const FEATURED_SITELINK_SLUGS = [
  "currency-converter",
  "image-background-remover",
  "youtube-channel-analyzer",
  "promptcraft",
  "compress-pdf",
] as const;

export const siteConfig = {
  name: "OmniTools",
  alternateName: "OmniTools by DevelopSuit",
  tagline: "Every tool. One destination.",
  description:
    "OmniTools offers 155+ free, fast, privacy-conscious online tools—including currency converter, AI background remover, YouTube channel analyzer, PromptCraft, PDF editor & converters, image tools, calculators, and developer & SEO utilities with zero login or paywalls.",
  url: resolvedSiteUrl,
  logoPath: "/brand/logo.png",
  supportEmail: "support@toolspace.org",
  copyrightEmail: "copyright@toolspace.org",
  gscVerification: process.env.NEXT_PUBLIC_GSC_VERIFICATION || "",
  locale: "en_US",
  language: "en",
  organization: {
    name: "OmniTools",
    legalName: "OmniTools Utilities",
    foundingYear: 2026,
  },
} as const;
