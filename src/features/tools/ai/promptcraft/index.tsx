"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  History,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import {
  detectPromptCategory,
  PROMPT_CATEGORIES,
  PROMPTCRAFT_TEMPLATES,
  type PromptCategoryId,
  type PromptTemplateItem,
} from "@/lib/utilities/promptcraft";

interface HistoryEntry {
  id: string;
  request: string;
  category: PromptCategoryId;
  prompt: string;
  negativePrompt: string;
  createdAt: string;
}

const HISTORY_STORAGE_KEY = "toolspace_promptcraft_history_v1";

const ASPECT_RATIOS = ["1:1", "3:4", "4:5", "9:16", "16:9", "3:2"];
const STYLES = [
  "photorealistic",
  "cinematic film",
  "studio portrait",
  "minimalist graphic",
  "3D product render",
  "editorial magazine",
];
const LIGHTINGS = [
  "soft natural daylight",
  "studio key + rim light",
  "golden hour warm glow",
  "dramatic moody chiaroscuro",
  "clean bright commercial",
];

export default function PromptCraftModule() {
  const [requestText, setRequestText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<PromptCategoryId | "auto">("auto");
  const [usesOwnPhoto, setUsesOwnPhoto] = useState(true);
  const [aspectRatio, setAspectRatio] = useState("3:4");
  const [style, setStyle] = useState("photorealistic");
  const [background, setBackground] = useState("");
  const [lighting, setLighting] = useState("soft natural daylight");
  const [colors, setColors] = useState("");
  const [textOnImage, setTextOnImage] = useState("");
  const [textLanguage, setTextLanguage] = useState("English");

  const [variation, setVariation] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    mode: "ai" | "fallback";
    category: PromptCategoryId;
    prompt: string;
    negativePrompt: string;
  } | null>(null);
  const [copiedField, setCopiedField] = useState<"prompt" | "negative" | null>(null);

  const [templateSearch, setTemplateSearch] = useState("");
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as unknown;
          if (Array.isArray(parsed)) setHistory(parsed as HistoryEntry[]);
        }
      } catch {
        // Ignore storage errors
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const detectedCategory = useMemo(
    () =>
      selectedCategory === "auto"
        ? detectPromptCategory(requestText || "custom")
        : selectedCategory,
    [selectedCategory, requestText]
  );

  const filteredTemplates = useMemo(() => {
    const q = templateSearch.trim().toLowerCase();
    if (!q) return PROMPTCRAFT_TEMPLATES;
    return PROMPTCRAFT_TEMPLATES.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.sampleRequest.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }, [templateSearch]);

  async function runGenerate(nextVariation: number) {
    if (!requestText.trim()) {
      setError("Please describe what you want to create (in English, Urdu, Roman Urdu, or Hindi).");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setVariation(nextVariation);

    try {
      const res = await fetch("/api/tools/promptcraft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          request: requestText.trim(),
          category: selectedCategory === "auto" ? undefined : selectedCategory,
          usesOwnPhoto,
          aspectRatio,
          style,
          background: background.trim(),
          lighting,
          colors: colors.trim(),
          textOnImage: textOnImage.trim(),
          textLanguage,
          variation: nextVariation,
        }),
      });

      const json = (await res.json()) as {
        mode?: "ai" | "fallback";
        category?: PromptCategoryId;
        prompt?: string;
        negativePrompt?: string;
        error?: string;
      };

      if (!res.ok || !json.prompt) {
        setError(json.error || "Could not generate prompt.");
        return;
      }

      const generated = {
        mode: json.mode || ("fallback" as const),
        category: json.category || detectedCategory,
        prompt: json.prompt,
        negativePrompt: json.negativePrompt || "",
      };
      setResult(generated);

      const entry: HistoryEntry = {
        id: `${Date.now()}`,
        request: requestText.trim(),
        category: generated.category,
        prompt: generated.prompt,
        negativePrompt: generated.negativePrompt,
        createdAt: new Date().toISOString(),
      };
      const updated = [entry, ...history].slice(0, 12);
      setHistory(updated);
      try {
        window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore quota errors
      }
    } catch {
      setError("Network error while generating prompt. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  }

  function applyTemplate(tpl: PromptTemplateItem) {
    setRequestText(tpl.sampleRequest);
    setSelectedCategory(tpl.category);
    setAspectRatio(tpl.defaultAspectRatio);
    setUsesOwnPhoto(tpl.usesOwnPhoto);
    setError(null);
  }

  async function handleCopy(text: string, field: "prompt" | "negative") {
    await navigator.clipboard.writeText(text);
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(null), 1800);
  }

  function clearHistory() {
    setHistory([]);
    try {
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }

  return (
    <div className="space-y-6">
      {/* Main Generator Card */}
      <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 sm:p-6 space-y-5">
        <div>
          <label
            htmlFor="promptcraft-input"
            className="block text-xs font-semibold text-[var(--text-primary)]"
          >
            Describe what you want (English, Urdu, Roman Urdu, or Hindi)
          </label>
          <textarea
            id="promptcraft-input"
            rows={3}
            value={requestText}
            onChange={(e) => setRequestText(e.target.value)}
            maxLength={600}
            placeholder='e.g. "mujhe doctor bana do" or "passport size photo white background" or "شادی کا کارڈ"'
            className="mt-1.5 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 text-sm"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[var(--text-muted)]">
              Detected Category:{" "}
              <strong className="text-[var(--text-primary)] uppercase">
                {PROMPT_CATEGORIES.find((c) => c.id === detectedCategory)?.label ??
                  detectedCategory}
              </strong>
            </span>
            <label className="inline-flex items-center gap-2 cursor-pointer text-[var(--text-primary)]">
              <input
                type="checkbox"
                checked={usesOwnPhoto}
                onChange={(e) => setUsesOwnPhoto(e.target.checked)}
                className="h-4 w-4 rounded accent-[#111111]"
              />
              <span>Attaching my own photo (preserve exact face &amp; age)</span>
            </label>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory("auto")}
            className={`rounded-md border px-2.5 py-1 text-xs font-semibold cursor-pointer transition-colors ${
              selectedCategory === "auto"
                ? "border-[#111111] bg-[#111111] text-white"
                : "border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[#111111] hover:bg-[#111111] hover:text-white"
            }`}
          >
            Auto-Detect
          </button>
          {PROMPT_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-md border px-2.5 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                selectedCategory === cat.id
                  ? "border-[#111111] bg-[#111111] text-white"
                  : "border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[#111111] hover:bg-[#111111] hover:text-white"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Quick Options Grid */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block text-xs">
            <span className="text-[var(--text-muted)]">Aspect Ratio</span>
            <select
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value)}
              className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-xs"
            >
              {ASPECT_RATIOS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs">
            <span className="text-[var(--text-muted)]">Style</span>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-xs"
            >
              {STYLES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs">
            <span className="text-[var(--text-muted)]">Lighting</span>
            <select
              value={lighting}
              onChange={(e) => setLighting(e.target.value)}
              className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-xs"
            >
              {LIGHTINGS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs">
            <span className="text-[var(--text-muted)]">Colors (Optional)</span>
            <input
              type="text"
              value={colors}
              onChange={(e) => setColors(e.target.value)}
              placeholder="e.g. navy blue & gold"
              className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-xs"
            />
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block text-xs">
            <span className="text-[var(--text-muted)]">Background (Optional)</span>
            <input
              type="text"
              value={background}
              onChange={(e) => setBackground(e.target.value)}
              placeholder="e.g. clean white, hospital, Lahore street"
              className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-xs"
            />
          </label>

          <label className="block text-xs">
            <span className="text-[var(--text-muted)]">
              Text on Image (Exact Spelling)
            </span>
            <input
              type="text"
              value={textOnImage}
              onChange={(e) => setTextOnImage(e.target.value)}
              placeholder="e.g. GRAND OPENING"
              className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-xs"
            />
          </label>

          <label className="block text-xs">
            <span className="text-[var(--text-muted)]">Text Language</span>
            <select
              value={textLanguage}
              onChange={(e) => setTextLanguage(e.target.value)}
              className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-xs"
            >
              <option value="English">English</option>
              <option value="Urdu">Urdu</option>
              <option value="Arabic">Arabic</option>
              <option value="Hindi">Hindi</option>
              <option value="Spanish">Spanish</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button
            type="button"
            onClick={() => void runGenerate(1)}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Crafting Prompt...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Prompt
              </>
            )}
          </Button>

          {result ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => void runGenerate(variation + 1)}
              disabled={isGenerating}
            >
              <RefreshCw className="h-4 w-4" />
              Make Another Version
            </Button>
          ) : null}
        </div>

        {error ? <Alert variant="error">{error}</Alert> : null}

        {/* Generated Prompt Output */}
        {result ? (
          <div className="rounded-xl border border-[#111111] bg-[var(--bg-canvas)] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs">
                <span className="rounded bg-[#111111] px-2.5 py-0.5 font-semibold uppercase text-white">
                  {result.category}
                </span>
                <span className="text-[var(--text-muted)]">
                  {result.mode === "ai" ? "AI Crafted" : "Template Fallback"} &bull;
                  Version #{variation}
                </span>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={() => void handleCopy(result.prompt, "prompt")}
              >
                {copiedField === "prompt" ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Prompt
                  </>
                )}
              </Button>
            </div>

            {result.mode === "fallback" ? (
              <Alert variant="warning">
                AI prompt service was unavailable for this request, so this result was generated using OmniTools&apos; built-in template fallback.
              </Alert>
            ) : null}

            <pre className="whitespace-pre-wrap rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-3.5 font-sans text-xs sm:text-sm leading-relaxed text-[var(--text-primary)]">
              {result.prompt}
            </pre>

            {result.negativePrompt ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-3 text-xs">
                <div className="min-w-0 flex-1">
                  <span className="font-semibold text-[var(--text-muted)]">
                    Things to Avoid (Negative Prompt):{" "}
                  </span>
                  <span className="text-[var(--text-secondary)]">
                    {result.negativePrompt}
                  </span>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => void handleCopy(result.negativePrompt, "negative")}
                >
                  {copiedField === "negative" ? "Copied!" : "Copy Avoid"}
                </Button>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Searchable Template Gallery */}
      <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 sm:p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Template Gallery
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Click any template to pre-fill and customize it.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={templateSearch}
              onChange={(e) => setTemplateSearch(e.target.value)}
              placeholder="Search templates..."
              className="h-9 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] pl-9 pr-3 text-xs"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTemplates.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => applyTemplate(tpl)}
              className="group rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 text-left transition-colors hover:border-[#111111] hover:bg-[#111111] cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--text-primary)] group-hover:text-white">
                  {tpl.title}
                </span>
                <span className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] uppercase text-[var(--text-primary)] group-hover:bg-white/15 group-hover:text-white">
                  {tpl.category}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[var(--text-secondary)] line-clamp-2 group-hover:text-white/75">
                {tpl.sampleRequest}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Local Prompt History */}
      {history.length > 0 ? (
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 sm:p-6 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
              <History className="h-4 w-4 text-[var(--text-primary)]" />
              <span>Recent Prompts ({history.length})</span>
            </div>
            <Button type="button" size="sm" variant="secondary" onClick={clearHistory}>
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </Button>
          </div>
          <div className="space-y-2">
            {history.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold text-[var(--text-primary)]">
                    {item.request}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {item.category} &bull; {item.createdAt.slice(0, 10)}
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setRequestText(item.request);
                    setResult({
                      mode: "fallback",
                      category: item.category,
                      prompt: item.prompt,
                      negativePrompt: item.negativePrompt,
                    });
                  }}
                >
                  Load
                </Button>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
