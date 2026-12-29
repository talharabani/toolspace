export type ToolStatus = "published" | "draft" | "disabled";

export type CategoryId =
  | "video"
  | "audio"
  | "pdf"
  | "documents"
  | "images"
  | "watermark"
  | "writing"
  | "text"
  | "ai"
  | "calculators"
  | "unit-converters"
  | "currency-converters"
  | "developer"
  | "seo"
  | "productivity"
  | "educational"
  | "utilities";

export type ToolIconName =
  | "video"
  | "music"
  | "file-text"
  | "files"
  | "image"
  | "shield-check"
  | "pen-tool"
  | "type"
  | "cpu"
  | "calculator"
  | "ruler"
  | "coins"
  | "code"
  | "search"
  | "check-square"
  | "book-open"
  | "wrench"
  | "clapperboard"
  | "film"
  | "play-circle"
  | "bookmark"
  | "qr-code"
  | "eraser"
  | "minimize-2"
  | "maximize-2"
  | "scissors"
  | "combine"
  | "percent"
  | "calendar"
  | "refresh-cw"
  | "lock"
  | "unlock"
  | "rotate-cw"
  | "hash"
  | "table"
  | "presentation"
  | "edit-3"
  | "layout-grid"
  | "crop"
  | "eye-off"
  | "pipette"
  | "sparkles"
  | "file-code"
  | "clock"
  | "graduation-cap"
  | "scale"
  | "tag"
  | "flame"
  | "trending-up"
  | "volume-2"
  | "mic"
  | "spell-check"
  | "list-filter"
  | "align-left";

export type ToolComponentKey =
  | "pinterest-downloader"
  | "tiktok-downloader"
  | "instagram-downloader"
  | "youtube-downloader"
  | "jpg-to-pdf"
  | "pdf-to-jpg"
  | "merge-pdf"
  | "compress-pdf"
  | "split-pdf"
  | "rotate-pdf"
  | "pdf-editor"
  | "protect-pdf"
  | "unlock-pdf"
  | "organize-pdf"
  | "add-page-numbers"
  | "word-to-pdf"
  | "pdf-to-word"
  | "excel-to-pdf"
  | "powerpoint-to-pdf"
  | "image-compressor"
  | "image-resizer"
  | "png-to-jpg"
  | "jpg-to-png"
  | "webp-to-jpg"
  | "image-background-remover"
  | "image-watermark-remover"
  | "image-cropper"
  | "jpg-to-webp"
  | "heic-to-jpg"
  | "svg-to-png"
  | "image-upscaler"
  | "blur-image"
  | "image-to-base64"
  | "image-color-picker"
  | "age-calculator"
  | "percentage-calculator"
  | "bmi-calculator"
  | "discount-calculator"
  | "gpa-calculator"
  | "cgpa-calculator"
  | "loan-calculator"
  | "salary-calculator"
  | "profit-calculator"
  | "tax-calculator"
  | "date-calculator"
  | "time-calculator"
  | "average-calculator"
  | "scientific-calculator"
  | "calorie-calculator"
  | "word-counter"
  | "character-counter"
  | "case-converter"
  | "sentence-counter"
  | "remove-duplicate-lines"
  | "text-cleaner"
  | "grammar-checker"
  | "spell-checker"
  | "sentence-rewriter"
  | "text-summarizer"
  | "reading-time-calculator"
  | "text-to-speech"
  | "speech-to-text"
  | "currency-converter"
  | "length-converter"
  | "weight-converter"
  | "temperature-converter"
  | "speed-converter"
  | "area-converter"
  | "volume-converter"
  | "time-converter"
  | "data-storage-converter"
  | "energy-converter"
  | "pressure-converter"
  | "number-system-converter"
  | "json-formatter"
  | "json-validator"
  | "html-formatter"
  | "css-minifier"
  | "javascript-minifier"
  | "base64-encoder"
  | "base64-decoder"
  | "url-encoder"
  | "url-decoder"
  | "uuid-generator"
  | "regex-tester"
  | "timestamp-converter"
  | "meta-tag-generator"
  | "robots-txt-generator"
  | "xml-sitemap-generator"
  | "keyword-density-checker"
  | "slug-generator"
  | "open-graph-generator"
  | "schema-generator"
  | "serp-preview"
  | "heading-checker"
  | "redirect-checker"
  | "qr-code-generator"
  | "barcode-generator"
  | "password-generator"
  | "random-number-generator"
  | "random-name-picker"
  | "countdown-timer"
  | "stopwatch"
  | "lorem-ipsum-generator"
  | "online-notepad"
  | "color-converter"
  | "lesco-bill-reader"
  | "receipt-generator"
  | "sign-pdf"
  | "color-references"
  | "time-zone-converter"
  | "language-translator"
  | "image-to-text"
  | "video-noise-cancellation"
  | "working-hours-calculator"
  | "data-visuals"
  | "csv-to-excel"
  | "csv-formatter-validator"
  | "invoice-generator"
  | "plumber-invoice-generator"
  | "electrician-invoice-generator"
  | "freelance-invoice-generator"
  | "contractor-invoice-generator"
  | "consulting-invoice-generator"
  | "css-button-generator"
  | "css-card-generator"
  | "css-cursor-gallery"
  | "css-border-generator"
  | "css-filter-generator"
  | "css-flexbox-generator"
  | "css-gradient-generator"
  | "css-gradient-text-generator"
  | "css-table-styler"
  | "css-pattern-generator"
  | "css-loading-spinner-generator"
  | "css-grid-generator"
  | "css-text-shadow-generator"
  | "css-tooltip-generator"
  | "css-transform-generator"
  | "css-variable-generator"
  | "ai-text-humanizer"
  | "paraphrasing-tool"
  | "unblur-image"
  | "screenshot-editor"
  | "gold-zakat-calculator"
  | "marla-kanal-converter"
  | "passport-photo-maker"
  | "bijli-bill-calculator"
  | "new-year-countdown-card-maker"
  | "2027-calendar-holidays"
  | "ramadan-2027-countdown-timings"
  | "email-list-verifier"
  | "song-identifier"
  | "youtube-channel-analyzer"
  | "reel-analyzer-auto-dm"
  | "promptcraft"
  | "english-speaking-score"
  | "click-counter"
  | "dice-roller"
  | "random-country-generator"
  | "random-car-generator"
  | "live-youtube-subscriber-counter"
  | "live-instagram-follower-counter"
  | "live-tiktok-follower-counter";

export interface CategoryDefinition {
  id: CategoryId;
  name: string;
  slug: string;
  shortDescription: string;
  detailedDescription: string;
  icon: ToolIconName;
  seoTitle: string;
  seoDescription: string;
  displayOrder: number;
}

export interface ToolFaqItem {
  question: string;
  answer: string;
}

export interface ToolContentData {
  howToUse: string[];
  features: {
    title: string;
    description: string;
  }[];
  useCases: string[];
  limitations: string[];
  complianceNotice: string;
  faqs: ToolFaqItem[];
}

export interface ToolSeoConfig {
  title: string;
  description: string;
  canonicalPath: string;
  ogTitle: string;
  ogDescription: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  searchIntent: string;
}

export interface ToolBackendRequirements {
  requiresServerApi: boolean;
  endpoint?: string;
  rateLimitPerMinute?: number;
  supportsClientFallback?: boolean;
}

export interface ToolDefinition {
  id: string;
  name: string;
  slug: string;
  category: CategoryId;
  shortDescription: string;
  detailedDescription: string;
  icon: ToolIconName;
  searchKeywords: string[];
  searchAliases: string[];
  seo: ToolSeoConfig;
  status: ToolStatus;
  featured: boolean;
  popularityRank: number;
  relatedToolIds: string[];
  componentKey: ToolComponentKey;
  backendRequirements: ToolBackendRequirements;
  contentKey: string;
  publishedAt: string;
  updatedAt: string;
}

export interface MediaFormatOption {
  id: string;
  label: string;
  container: string;
  quality?: string;
  sizeBytes?: number;
  url: string;
  hasAudio: boolean;
  hasVideo: boolean;
}

export interface DownloaderInspectionResult {
  status: "ready" | "restricted" | "unsupported" | "error";
  platform: "pinterest" | "tiktok" | "instagram" | "youtube";
  title?: string;
  author?: string;
  thumbnailUrl?: string;
  durationSeconds?: number;
  sourceUrl: string;
  formats: MediaFormatOption[];
  message: string;
  authorizedAlternatives?: {
    title: string;
    description: string;
    url?: string;
  }[];
}
