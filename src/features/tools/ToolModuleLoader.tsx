"use client";

import dynamic from "next/dynamic";
import { ToolErrorBoundary } from "@/components/tools/ToolErrorBoundary";
import type { ToolComponentKey } from "@/types/tools";

const TOOL_LOADING = (
  <div
    className="w-full rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4 animate-pulse"
    aria-busy="true"
    aria-label="Loading tool interface"
  >
    <div className="h-28 w-full rounded-lg border-2 border-dashed border-[var(--border-default)] bg-[var(--bg-canvas)]" />
    <div className="flex items-center justify-between gap-3">
      <div className="h-9 w-36 rounded-lg bg-[var(--bg-subtle)]" />
      <div className="h-9 w-28 rounded-lg bg-[var(--bg-subtle)]" />
    </div>
  </div>
);

const COMPONENT_MAP: Record<ToolComponentKey, React.ComponentType> = {
  // Video Tools
  "pinterest-downloader": dynamic(
    () => import("@/features/tools/video/pinterest-downloader"),
    { loading: () => TOOL_LOADING }
  ),
  "tiktok-downloader": dynamic(
    () => import("@/features/tools/video/tiktok-downloader"),
    { loading: () => TOOL_LOADING }
  ),
  "instagram-downloader": dynamic(
    () => import("@/features/tools/video/instagram-downloader"),
    { loading: () => TOOL_LOADING }
  ),
  "youtube-downloader": dynamic(
    () => import("@/features/tools/video/youtube-downloader"),
    { loading: () => TOOL_LOADING }
  ),

  // PDF Tools
  "jpg-to-pdf": dynamic(() => import("@/features/tools/pdf/jpg-to-pdf"), {
    loading: () => TOOL_LOADING,
  }),
  "pdf-to-jpg": dynamic(() => import("@/features/tools/pdf/pdf-to-jpg"), {
    loading: () => TOOL_LOADING,
  }),
  "merge-pdf": dynamic(() => import("@/features/tools/pdf/merge-pdf"), {
    loading: () => TOOL_LOADING,
  }),
  "compress-pdf": dynamic(() => import("@/features/tools/pdf/compress-pdf"), {
    loading: () => TOOL_LOADING,
  }),
  "split-pdf": dynamic(() => import("@/features/tools/pdf/split-pdf"), {
    loading: () => TOOL_LOADING,
  }),
  "rotate-pdf": dynamic(() => import("@/features/tools/pdf/rotate-pdf"), {
    loading: () => TOOL_LOADING,
  }),
  "organize-pdf": dynamic(() => import("@/features/tools/pdf/organize-pdf"), {
    loading: () => TOOL_LOADING,
  }),
  "add-page-numbers": dynamic(
    () => import("@/features/tools/pdf/add-page-numbers"),
    { loading: () => TOOL_LOADING }
  ),
  "pdf-editor": dynamic(() => import("@/features/tools/pdf/pdf-editor"), {
    loading: () => TOOL_LOADING,
  }),
  "protect-pdf": dynamic(() => import("@/features/tools/pdf/protect-pdf"), {
    loading: () => TOOL_LOADING,
  }),
  "unlock-pdf": dynamic(() => import("@/features/tools/pdf/unlock-pdf"), {
    loading: () => TOOL_LOADING,
  }),

  // Document Tools
  "word-to-pdf": dynamic(
    () => import("@/features/tools/documents/word-to-pdf"),
    { loading: () => TOOL_LOADING }
  ),
  "pdf-to-word": dynamic(
    () => import("@/features/tools/documents/pdf-to-word"),
    { loading: () => TOOL_LOADING }
  ),
  "excel-to-pdf": dynamic(
    () => import("@/features/tools/documents/excel-to-pdf"),
    { loading: () => TOOL_LOADING }
  ),
  "powerpoint-to-pdf": dynamic(
    () => import("@/features/tools/documents/powerpoint-to-pdf"),
    { loading: () => TOOL_LOADING }
  ),

  // Image & Watermark Tools
  "image-compressor": dynamic(
    () => import("@/features/tools/images/image-compressor"),
    { loading: () => TOOL_LOADING }
  ),
  "image-resizer": dynamic(
    () => import("@/features/tools/images/image-resizer"),
    { loading: () => TOOL_LOADING }
  ),
  "png-to-jpg": dynamic(
    () => import("@/features/tools/images/png-to-jpg"),
    { loading: () => TOOL_LOADING }
  ),
  "jpg-to-png": dynamic(
    () => import("@/features/tools/images/jpg-to-png"),
    { loading: () => TOOL_LOADING }
  ),
  "webp-to-jpg": dynamic(
    () => import("@/features/tools/images/webp-to-jpg"),
    { loading: () => TOOL_LOADING }
  ),
  "image-background-remover": dynamic(
    () => import("@/features/tools/images/image-background-remover"),
    { loading: () => TOOL_LOADING }
  ),
  "image-watermark-remover": dynamic(
    () => import("@/features/tools/watermark/image-watermark-remover"),
    { loading: () => TOOL_LOADING }
  ),
  "image-cropper": dynamic(
    () => import("@/features/tools/images/image-cropper"),
    { loading: () => TOOL_LOADING }
  ),
  "jpg-to-webp": dynamic(
    () => import("@/features/tools/images/jpg-to-webp"),
    { loading: () => TOOL_LOADING }
  ),
  "heic-to-jpg": dynamic(
    () => import("@/features/tools/images/heic-to-jpg"),
    { loading: () => TOOL_LOADING }
  ),
  "svg-to-png": dynamic(
    () => import("@/features/tools/images/svg-to-png"),
    { loading: () => TOOL_LOADING }
  ),
  "image-upscaler": dynamic(
    () => import("@/features/tools/images/image-upscaler"),
    { loading: () => TOOL_LOADING }
  ),
  "blur-image": dynamic(
    () => import("@/features/tools/images/blur-image"),
    { loading: () => TOOL_LOADING }
  ),
  "image-to-base64": dynamic(
    () => import("@/features/tools/images/image-to-base64"),
    { loading: () => TOOL_LOADING }
  ),
  "image-color-picker": dynamic(
    () => import("@/features/tools/images/image-color-picker"),
    { loading: () => TOOL_LOADING }
  ),

  // Calculators, Text, Utilities, AI & Writing
  "age-calculator": dynamic(
    () => import("@/features/tools/calculators/age-calculator"),
    { loading: () => TOOL_LOADING }
  ),
  "percentage-calculator": dynamic(
    () => import("@/features/tools/calculators/percentage-calculator"),
    { loading: () => TOOL_LOADING }
  ),
  "bmi-calculator": dynamic(
    () => import("@/features/tools/calculators/bmi-calculator"),
    { loading: () => TOOL_LOADING }
  ),
  "discount-calculator": dynamic(
    () => import("@/features/tools/calculators/discount-calculator"),
    { loading: () => TOOL_LOADING }
  ),
  "gpa-calculator": dynamic(
    () => import("@/features/tools/calculators/gpa-calculator"),
    { loading: () => TOOL_LOADING }
  ),
  "cgpa-calculator": dynamic(
    () => import("@/features/tools/calculators/cgpa-calculator"),
    { loading: () => TOOL_LOADING }
  ),
  "loan-calculator": dynamic(
    () => import("@/features/tools/calculators/loan-calculator"),
    { loading: () => TOOL_LOADING }
  ),
  "salary-calculator": dynamic(
    () => import("@/features/tools/calculators/salary-calculator"),
    { loading: () => TOOL_LOADING }
  ),
  "profit-calculator": dynamic(
    () => import("@/features/tools/calculators/profit-calculator"),
    { loading: () => TOOL_LOADING }
  ),
  "tax-calculator": dynamic(
    () => import("@/features/tools/calculators/tax-calculator"),
    { loading: () => TOOL_LOADING }
  ),
  "date-calculator": dynamic(
    () => import("@/features/tools/calculators/date-calculator"),
    { loading: () => TOOL_LOADING }
  ),
  "time-calculator": dynamic(
    () => import("@/features/tools/calculators/time-calculator"),
    { loading: () => TOOL_LOADING }
  ),
  "average-calculator": dynamic(
    () => import("@/features/tools/calculators/average-calculator"),
    { loading: () => TOOL_LOADING }
  ),
  "scientific-calculator": dynamic(
    () => import("@/features/tools/calculators/scientific-calculator"),
    { loading: () => TOOL_LOADING }
  ),
  "calorie-calculator": dynamic(
    () => import("@/features/tools/calculators/calorie-calculator"),
    { loading: () => TOOL_LOADING }
  ),
  "word-counter": dynamic(
    () => import("@/features/tools/text/word-counter"),
    { loading: () => TOOL_LOADING }
  ),
  "character-counter": dynamic(
    () => import("@/features/tools/text/character-counter"),
    { loading: () => TOOL_LOADING }
  ),
  "case-converter": dynamic(
    () => import("@/features/tools/text/case-converter"),
    { loading: () => TOOL_LOADING }
  ),
  "sentence-counter": dynamic(
    () => import("@/features/tools/text/sentence-counter"),
    { loading: () => TOOL_LOADING }
  ),
  "remove-duplicate-lines": dynamic(
    () => import("@/features/tools/text/remove-duplicate-lines"),
    { loading: () => TOOL_LOADING }
  ),
  "text-cleaner": dynamic(() => import("@/features/tools/text/text-cleaner"), {
    loading: () => TOOL_LOADING,
  }),
  "grammar-checker": dynamic(
    () => import("@/features/tools/writing/grammar-checker"),
    { loading: () => TOOL_LOADING }
  ),
  "spell-checker": dynamic(
    () => import("@/features/tools/writing/spell-checker"),
    { loading: () => TOOL_LOADING }
  ),
  "sentence-rewriter": dynamic(
    () => import("@/features/tools/writing/sentence-rewriter"),
    { loading: () => TOOL_LOADING }
  ),
  "text-summarizer": dynamic(
    () => import("@/features/tools/ai/text-summarizer"),
    { loading: () => TOOL_LOADING }
  ),
  "reading-time-calculator": dynamic(
    () => import("@/features/tools/writing/reading-time-calculator"),
    { loading: () => TOOL_LOADING }
  ),
  "text-to-speech": dynamic(
    () => import("@/features/tools/ai/text-to-speech"),
    { loading: () => TOOL_LOADING }
  ),
  "speech-to-text": dynamic(
    () => import("@/features/tools/ai/speech-to-text"),
    { loading: () => TOOL_LOADING }
  ),
  "currency-converter": dynamic(
    () => import("@/features/tools/converters/currency-converter"),
    { loading: () => TOOL_LOADING }
  ),
  "length-converter": dynamic(
    () => import("@/features/tools/converters/length-converter"),
    { loading: () => TOOL_LOADING }
  ),
  "weight-converter": dynamic(
    () => import("@/features/tools/converters/weight-converter"),
    { loading: () => TOOL_LOADING }
  ),
  "temperature-converter": dynamic(
    () => import("@/features/tools/converters/temperature-converter"),
    { loading: () => TOOL_LOADING }
  ),
  "speed-converter": dynamic(
    () => import("@/features/tools/converters/speed-converter"),
    { loading: () => TOOL_LOADING }
  ),
  "area-converter": dynamic(
    () => import("@/features/tools/converters/area-converter"),
    { loading: () => TOOL_LOADING }
  ),
  "volume-converter": dynamic(
    () => import("@/features/tools/converters/volume-converter"),
    { loading: () => TOOL_LOADING }
  ),
  "time-converter": dynamic(
    () => import("@/features/tools/converters/time-converter"),
    { loading: () => TOOL_LOADING }
  ),
  "data-storage-converter": dynamic(
    () => import("@/features/tools/converters/data-storage-converter"),
    { loading: () => TOOL_LOADING }
  ),
  "energy-converter": dynamic(
    () => import("@/features/tools/converters/energy-converter"),
    { loading: () => TOOL_LOADING }
  ),
  "pressure-converter": dynamic(
    () => import("@/features/tools/converters/pressure-converter"),
    { loading: () => TOOL_LOADING }
  ),
  "number-system-converter": dynamic(
    () => import("@/features/tools/converters/number-system-converter"),
    { loading: () => TOOL_LOADING }
  ),
  "json-formatter": dynamic(
    () => import("@/features/tools/developer/json-formatter"),
    { loading: () => TOOL_LOADING }
  ),
  "json-validator": dynamic(
    () => import("@/features/tools/developer/json-validator"),
    { loading: () => TOOL_LOADING }
  ),
  "html-formatter": dynamic(
    () => import("@/features/tools/developer/html-formatter"),
    { loading: () => TOOL_LOADING }
  ),
  "css-minifier": dynamic(
    () => import("@/features/tools/developer/css-minifier"),
    { loading: () => TOOL_LOADING }
  ),
  "javascript-minifier": dynamic(
    () => import("@/features/tools/developer/javascript-minifier"),
    { loading: () => TOOL_LOADING }
  ),
  "base64-encoder": dynamic(
    () => import("@/features/tools/developer/base64-encoder"),
    { loading: () => TOOL_LOADING }
  ),
  "base64-decoder": dynamic(
    () => import("@/features/tools/developer/base64-decoder"),
    { loading: () => TOOL_LOADING }
  ),
  "url-encoder": dynamic(
    () => import("@/features/tools/developer/url-encoder"),
    { loading: () => TOOL_LOADING }
  ),
  "url-decoder": dynamic(
    () => import("@/features/tools/developer/url-decoder"),
    { loading: () => TOOL_LOADING }
  ),
  "uuid-generator": dynamic(
    () => import("@/features/tools/developer/uuid-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "regex-tester": dynamic(
    () => import("@/features/tools/developer/regex-tester"),
    { loading: () => TOOL_LOADING }
  ),
  "timestamp-converter": dynamic(
    () => import("@/features/tools/developer/timestamp-converter"),
    { loading: () => TOOL_LOADING }
  ),
  "meta-tag-generator": dynamic(
    () => import("@/features/tools/seo/meta-tag-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "robots-txt-generator": dynamic(
    () => import("@/features/tools/seo/robots-txt-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "xml-sitemap-generator": dynamic(
    () => import("@/features/tools/seo/xml-sitemap-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "keyword-density-checker": dynamic(
    () => import("@/features/tools/seo/keyword-density-checker"),
    { loading: () => TOOL_LOADING }
  ),
  "slug-generator": dynamic(
    () => import("@/features/tools/seo/slug-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "open-graph-generator": dynamic(
    () => import("@/features/tools/seo/open-graph-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "schema-generator": dynamic(
    () => import("@/features/tools/seo/schema-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "serp-preview": dynamic(
    () => import("@/features/tools/seo/serp-preview"),
    { loading: () => TOOL_LOADING }
  ),
  "heading-checker": dynamic(
    () => import("@/features/tools/seo/heading-checker"),
    { loading: () => TOOL_LOADING }
  ),
  "redirect-checker": dynamic(
    () => import("@/features/tools/seo/redirect-checker"),
    { loading: () => TOOL_LOADING }
  ),
  "qr-code-generator": dynamic(
    () => import("@/features/tools/utilities/qr-code-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "barcode-generator": dynamic(
    () => import("@/features/tools/utilities/barcode-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "password-generator": dynamic(
    () => import("@/features/tools/utilities/password-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "random-number-generator": dynamic(
    () => import("@/features/tools/utilities/random-number-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "random-name-picker": dynamic(
    () => import("@/features/tools/utilities/random-name-picker"),
    { loading: () => TOOL_LOADING }
  ),
  "countdown-timer": dynamic(
    () => import("@/features/tools/utilities/countdown-timer"),
    { loading: () => TOOL_LOADING }
  ),
  "stopwatch": dynamic(() => import("@/features/tools/utilities/stopwatch"), {
    loading: () => TOOL_LOADING,
  }),
  "lorem-ipsum-generator": dynamic(
    () => import("@/features/tools/utilities/lorem-ipsum-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "online-notepad": dynamic(
    () => import("@/features/tools/utilities/online-notepad"),
    { loading: () => TOOL_LOADING }
  ),
  "color-converter": dynamic(
    () => import("@/features/tools/utilities/color-converter"),
    { loading: () => TOOL_LOADING }
  ),
  "lesco-bill-reader": dynamic(
    () => import("@/features/tools/utilities/lesco-bill-reader"),
    { loading: () => TOOL_LOADING }
  ),
  "ai-text-humanizer": dynamic(
    () => import("@/features/tools/ai/ai-text-humanizer"),
    { loading: () => TOOL_LOADING }
  ),
  "paraphrasing-tool": dynamic(
    () => import("@/features/tools/writing/paraphrasing-tool"),
    { loading: () => TOOL_LOADING }
  ),
  "receipt-generator": dynamic(
    () => import("@/features/tools/productivity/receipt-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "sign-pdf": dynamic(
    () => import("@/features/tools/pdf/sign-pdf"),
    { loading: () => TOOL_LOADING }
  ),
  "color-references": dynamic(
    () => import("@/features/tools/utilities/color-references"),
    { loading: () => TOOL_LOADING }
  ),
  "time-zone-converter": dynamic(
    () => import("@/features/tools/converters/time-zone-converter"),
    { loading: () => TOOL_LOADING }
  ),
  "language-translator": dynamic(
    () => import("@/features/tools/ai/language-translator"),
    { loading: () => TOOL_LOADING }
  ),
  "image-to-text": dynamic(
    () => import("@/features/tools/images/image-to-text"),
    { loading: () => TOOL_LOADING }
  ),
  "video-noise-cancellation": dynamic(
    () => import("@/features/tools/video/video-noise-cancellation"),
    { loading: () => TOOL_LOADING }
  ),
  "working-hours-calculator": dynamic(
    () => import("@/features/tools/calculators/working-hours-calculator"),
    { loading: () => TOOL_LOADING }
  ),
  "data-visuals": dynamic(
    () => import("@/features/tools/productivity/data-visuals"),
    { loading: () => TOOL_LOADING }
  ),
  "csv-to-excel": dynamic(
    () => import("@/features/tools/documents/csv-to-excel"),
    { loading: () => TOOL_LOADING }
  ),
  "csv-formatter-validator": dynamic(
    () => import("@/features/tools/developer/csv-formatter-validator"),
    { loading: () => TOOL_LOADING }
  ),
  "invoice-generator": dynamic(
    () => import("@/features/tools/productivity/invoice-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "plumber-invoice-generator": dynamic(
    () => import("@/features/tools/productivity/plumber-invoice-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "electrician-invoice-generator": dynamic(
    () => import("@/features/tools/productivity/electrician-invoice-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "freelance-invoice-generator": dynamic(
    () => import("@/features/tools/productivity/freelance-invoice-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "contractor-invoice-generator": dynamic(
    () => import("@/features/tools/productivity/contractor-invoice-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "consulting-invoice-generator": dynamic(
    () => import("@/features/tools/productivity/consulting-invoice-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "css-button-generator": dynamic(
    () => import("@/features/tools/developer/css-generators/css-button-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "css-card-generator": dynamic(
    () => import("@/features/tools/developer/css-generators/css-card-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "css-cursor-gallery": dynamic(
    () => import("@/features/tools/developer/css-generators/css-cursor-gallery"),
    { loading: () => TOOL_LOADING }
  ),
  "css-border-generator": dynamic(
    () => import("@/features/tools/developer/css-generators/css-border-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "css-filter-generator": dynamic(
    () => import("@/features/tools/developer/css-generators/css-filter-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "css-flexbox-generator": dynamic(
    () => import("@/features/tools/developer/css-generators/css-flexbox-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "css-gradient-generator": dynamic(
    () => import("@/features/tools/developer/css-generators/css-gradient-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "css-gradient-text-generator": dynamic(
    () => import("@/features/tools/developer/css-generators/css-gradient-text-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "css-table-styler": dynamic(
    () => import("@/features/tools/developer/css-generators/css-table-styler"),
    { loading: () => TOOL_LOADING }
  ),
  "css-pattern-generator": dynamic(
    () => import("@/features/tools/developer/css-generators/css-pattern-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "css-loading-spinner-generator": dynamic(
    () => import("@/features/tools/developer/css-generators/css-loading-spinner-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "css-grid-generator": dynamic(
    () => import("@/features/tools/developer/css-generators/css-grid-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "css-text-shadow-generator": dynamic(
    () => import("@/features/tools/developer/css-generators/css-text-shadow-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "css-tooltip-generator": dynamic(
    () => import("@/features/tools/developer/css-generators/css-tooltip-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "css-transform-generator": dynamic(
    () => import("@/features/tools/developer/css-generators/css-transform-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "css-variable-generator": dynamic(
    () => import("@/features/tools/developer/css-generators/css-variable-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "unblur-image": dynamic(
    () => import("@/features/tools/images/unblur-image"),
    { loading: () => TOOL_LOADING }
  ),
  "screenshot-editor": dynamic(
    () => import("@/features/tools/images/screenshot-editor"),
    { loading: () => TOOL_LOADING }
  ),
  "gold-zakat-calculator": dynamic(
    () => import("@/features/tools/calculators/gold-zakat-calculator"),
    { loading: () => TOOL_LOADING }
  ),
  "marla-kanal-converter": dynamic(
    () => import("@/features/tools/converters/marla-kanal-converter"),
    { loading: () => TOOL_LOADING }
  ),
  "passport-photo-maker": dynamic(
    () => import("@/features/tools/images/passport-photo-maker"),
    { loading: () => TOOL_LOADING }
  ),
  "bijli-bill-calculator": dynamic(
    () => import("@/features/tools/calculators/bijli-bill-calculator"),
    { loading: () => TOOL_LOADING }
  ),
  "new-year-countdown-card-maker": dynamic(
    () => import("@/features/tools/utilities/new-year-countdown-card-maker"),
    { loading: () => TOOL_LOADING }
  ),
  "2027-calendar-holidays": dynamic(
    () => import("@/features/tools/educational/calendar-2027-holidays"),
    { loading: () => TOOL_LOADING }
  ),
  "ramadan-2027-countdown-timings": dynamic(
    () => import("@/features/tools/utilities/ramadan-2027-countdown-timings"),
    { loading: () => TOOL_LOADING }
  ),
  "email-list-verifier": dynamic(
    () => import("@/features/tools/productivity/email-list-verifier"),
    { loading: () => TOOL_LOADING }
  ),
  "song-identifier": dynamic(
    () => import("@/features/tools/audio/song-identifier"),
    { loading: () => TOOL_LOADING }
  ),
  "youtube-channel-analyzer": dynamic(
    () => import("@/features/tools/video/youtube-channel-analyzer"),
    { loading: () => TOOL_LOADING }
  ),
  "reel-analyzer-auto-dm": dynamic(
    () => import("@/features/tools/video/reel-analyzer-auto-dm"),
    { loading: () => TOOL_LOADING }
  ),
  promptcraft: dynamic(
    () => import("@/features/tools/ai/promptcraft"),
    { loading: () => TOOL_LOADING }
  ),
  "english-speaking-score": dynamic(
    () => import("@/features/tools/educational/english-speaking-score"),
    { loading: () => TOOL_LOADING }
  ),
  "click-counter": dynamic(
    () => import("@/features/tools/utilities/click-counter"),
    { loading: () => TOOL_LOADING }
  ),
  "dice-roller": dynamic(
    () => import("@/features/tools/utilities/dice-roller"),
    { loading: () => TOOL_LOADING }
  ),
  "random-country-generator": dynamic(
    () => import("@/features/tools/utilities/random-country-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "random-car-generator": dynamic(
    () => import("@/features/tools/utilities/random-car-generator"),
    { loading: () => TOOL_LOADING }
  ),
  "live-youtube-subscriber-counter": dynamic(
    () => import("@/features/tools/utilities/live-youtube-subscriber-counter"),
    { loading: () => TOOL_LOADING }
  ),
  "live-instagram-follower-counter": dynamic(
    () => import("@/features/tools/utilities/live-instagram-follower-counter"),
    { loading: () => TOOL_LOADING }
  ),
  "live-tiktok-follower-counter": dynamic(
    () => import("@/features/tools/utilities/live-tiktok-follower-counter"),
    { loading: () => TOOL_LOADING }
  ),
};

export function ToolModuleLoader({
  componentKey,
  toolName,
}: {
  componentKey: ToolComponentKey;
  toolName: string;
}) {
  const ModuleComponent = COMPONENT_MAP[componentKey];

  return (
    <ToolErrorBoundary toolName={toolName}>
      <ModuleComponent />
    </ToolErrorBoundary>
  );
}
