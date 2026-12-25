export type ResourceKind = "launch" | "blog" | "roadmap";

export interface ResourceEntry {
  slug: string;
  title: string;
  summary: string;
  kind: ResourceKind;
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  hashtags: string[];
  relatedToolSlugs: string[];
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
}

export const resourceEntries: ResourceEntry[] = [
  {
    slug: "launching-promptcraft-multilingual-ai-prompt-generator",
    title: "New Tool Launch: PromptCraft — Multilingual AI Image & Video Prompt Generator",
    summary:
      "We added PromptCraft to OmniTools so anyone can type a short request in English, Urdu, Roman Urdu, or Hindi and get a structured AI prompt with identity-preservation rules.",
    kind: "launch",
    publishedAt: "2026-12-25",
    updatedAt: "2026-12-25",
    readTime: "3 min read",
    hashtags: ["#PromptCraft", "#AIPrompts", "#NewLaunch", "#UrduPrompts", "#OmniTools"],
    relatedToolSlugs: [
      "promptcraft",
      "image-background-remover",
      "unblur-image",
      "screenshot-editor",
    ],
    sections: [
      {
        heading: "What PromptCraft does and why we built it",
        paragraphs: [
          "Most AI image and video generators require detailed English prompts with lighting, camera angle, clothing, and negative constraints. PromptCraft bridges that gap by letting you write naturally in English, Urdu, Roman Urdu, or Hindi (for example, 'mujhe doctor bana do' or 'passport size photo') and turning it into a structured prompt.",
        ],
      },
      {
        heading: "Key capabilities included in this release",
        paragraphs: [
          "PromptCraft automatically detects categories across Photo, Outfit & Role, Social, Design, Scenes, and Video. When you attach your own photo, it enforces identity-preservation rules so the AI keeps your exact face, features, skin tone, and age.",
          "It also includes a searchable template gallery, 'Make Another Version' variations, local prompt history, and strict safety filtering.",
        ],
      },
    ],
  },
  {
    slug: "introducing-reel-analyzer-and-instagram-auto-dm",
    title: "New Tool Launch: Reel Analyzer & Official Instagram Auto DM",
    summary:
      "Analyze TikTok, Instagram, and Facebook Reel metrics honestly, generate diagnostic improvement reports, and automate comment-to-DM replies via Meta's official Private Replies API.",
    kind: "launch",
    publishedAt: "2026-12-24",
    updatedAt: "2026-12-25",
    readTime: "4 min read",
    hashtags: ["#ReelAnalyzer", "#AutoDM", "#CreatorTools", "#NewLaunch", "#InstagramGrowth"],
    relatedToolSlugs: [
      "reel-analyzer-auto-dm",
      "youtube-channel-analyzer",
      "song-identifier",
    ],
    sections: [
      {
        heading: "Transparent analytics without fabricated numbers",
        paragraphs: [
          "Unlike tools that guess views or engagement, Reel Analyzer separates Public Mode (official oEmbed metadata + optional OCR screenshot import) from Connected Creator OAuth Mode. Every engagement, share, save, and comment rate shows its exact formula.",
        ],
      },
      {
        heading: "Official Meta Private Replies for Auto DM",
        paragraphs: [
          "Professional Instagram accounts can connect securely, select a post, define trigger keywords, and send one automated reply per comment within Meta's 7-day official window—with encrypted tokens and webhook deduplication.",
        ],
      },
    ],
  },
  {
    slug: "csv-email-list-verifier-live-dns-mx-checks",
    title: "New Tool Launch: CSV Email List Verifier with Live DNS MX Checks",
    summary:
      "Upload any CSV email list to detect disposable domains, syntax errors, and inactive mail servers via live DNS MX lookups, then download split Active and Bounced CSVs.",
    kind: "launch",
    publishedAt: "2026-12-23",
    updatedAt: "2026-12-25",
    readTime: "3 min read",
    hashtags: ["#EmailVerifier", "#CSVTools", "#SEOTools", "#Marketing", "#NewLaunch"],
    relatedToolSlugs: [
      "email-list-verifier",
      "redirect-checker",
      "schema-generator",
      "csv-to-excel",
    ],
    sections: [
      {
        heading: "Reduce bounce rates before sending campaigns",
        paragraphs: [
          "Sending newsletters to invalid or disposable addresses hurts sender reputation. Our CSV Email List Verifier checks formatting, catches common domain typos, filters throwaway providers, and verifies live DNS MX records.",
        ],
      },
      {
        heading: "Instant Active vs. Non-Active CSV export",
        paragraphs: [
          "After verification finishes, you can download two clean CSV files—one containing active, deliverable addresses and another listing bounced or risky addresses for review.",
        ],
      },
    ],
  },
  {
    slug: "omnitools-platform-overview-and-upcoming-roadmap",
    title: "About OmniTools by DevelopSuit & Upcoming Tools Roadmap",
    summary:
      "Learn how OmniTools by DevelopSuit is built—156+ free browser-first utilities with zero sign-ups, plus what categories and tools are scheduled next.",
    kind: "roadmap",
    publishedAt: "2026-12-25",
    updatedAt: "2026-12-25",
    readTime: "4 min read",
    hashtags: ["#OmniTools", "#DevelopSuit", "#FreeOnlineTools", "#Roadmap", "#WebUtilities"],
    relatedToolSlugs: [
      "currency-converter",
      "compress-pdf",
      "image-background-remover",
      "youtube-channel-analyzer",
    ],
    sections: [
      {
        heading: "Why OmniTools stays 100% free with zero paywalls",
        paragraphs: [
          "OmniTools is engineered by DevelopSuit as a fast, distraction-free utility hub. PDF, image, converter, and developer utilities run directly in your browser wherever possible, keeping your files private and eliminating registration walls.",
        ],
      },
      {
        heading: "How we add new tools every week",
        paragraphs: [
          "Every tool on OmniTools is built as an independent module with dedicated SEO documentation, mobile-responsive controls, and drag-and-drop or Ctrl+V paste support. Upcoming additions include batch document converters, expanded developer formatters, and regional utility calculators.",
        ],
      },
    ],
  },
];

export function getResourceBySlug(slug: string): ResourceEntry | undefined {
  return resourceEntries.find((entry) => entry.slug === slug);
}
