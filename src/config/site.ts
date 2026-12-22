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

export const siteConfig = {
  name: "Toolspace",
  tagline: "Free, Fast Online Utilities Built for Everyday Work",
  description:
    "Toolspace is a free, privacy-conscious collection of web utilities. Access video tools and upcoming document, image, and converter utilities with no registration or paywalls.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
    /\/+$/,
    ""
  ),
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
