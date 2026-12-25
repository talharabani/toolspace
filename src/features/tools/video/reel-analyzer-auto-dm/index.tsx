"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  CheckCircle2,
  Link2,
  Loader2,
  MessageSquare,
  Pause,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Unplug,
} from "lucide-react";
import { FileDropzone } from "@/components/ui/FileDropzone";
import { Alert, Button } from "@/components/ui/Primitives";
import {
  buildReelImprovementReport,
  type ReelMetricsInput,
  type ReelPlatform,
} from "@/lib/utilities/reel-report";

type TabId = "analyzer" | "report" | "autodm";

interface PublicAnalyzeResponse {
  platform: ReelPlatform;
  sourceUrl: string;
  publicMetadata: {
    title: string | null;
    author: string | null;
    thumbnailUrl: string | null;
    note: string;
  };
  error?: string;
}

interface ConnectionRecord {
  id: number;
  platform: "instagram" | "tiktok" | "facebook";
  account_id: string;
  account_username: string;
  status: string;
  updated_at: string;
}

interface ConnectionsCapabilities {
  dbConfigured: boolean;
  encryptionConfigured: boolean;
  instagramConfigured: boolean;
  tiktokConfigured: boolean;
  connections: ConnectionRecord[];
}

interface ConnectedVideo {
  id: string;
  platform: "instagram" | "tiktok";
  title: string;
  caption: string;
  url: string;
  thumbnailUrl: string | null;
  views: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  reach: number | null;
  saves: number | null;
  avgWatchTimeSec: number | null;
  durationSec?: number | null;
}

interface AutoDmRule {
  id: number;
  connection_id: number;
  media_id: string;
  media_caption: string | null;
  trigger_keywords: string[];
  dm_text: string;
  dm_link: string | null;
  is_paused: boolean;
}

interface AutoDmEvent {
  id: number;
  rule_id: number;
  comment_id: string;
  comment_text: string | null;
  status: string;
  error_message: string | null;
  created_at: string;
}

const RECENT_STORAGE_KEY = "toolspace_reel_recent_v1";

function parseCompactOcrNumber(raw: string): number | null {
  const cleaned = raw.replace(/,/g, "").trim();
  const m = cleaned.match(/^([\d.]+)\s*([KMB])?$/i);
  if (!m) return null;
  const val = Number(m[1]);
  if (Number.isNaN(val)) return null;
  const suffix = (m[2] || "").toUpperCase();
  if (suffix === "K") return Math.round(val * 1_000);
  if (suffix === "M") return Math.round(val * 1_000_000);
  if (suffix === "B") return Math.round(val * 1_000_000_000);
  return Math.round(val);
}

function extractMetricsFromOcrText(text: string): Partial<Record<"views" | "likes" | "comments" | "shares" | "reach" | "saves", number>> {
  const out: Partial<Record<"views" | "likes" | "comments" | "shares" | "reach" | "saves", number>> = {};
  const patterns: Array<{ key: keyof typeof out; regex: RegExp }> = [
    { key: "views", regex: /(?:plays|views)\s*[:\-]?\s*([\d.,]+[KMB]?)/i },
    { key: "likes", regex: /likes?\s*[:\-]?\s*([\d.,]+[KMB]?)/i },
    { key: "comments", regex: /comments?\s*[:\-]?\s*([\d.,]+[KMB]?)/i },
    { key: "shares", regex: /shares?\s*[:\-]?\s*([\d.,]+[KMB]?)/i },
    { key: "reach", regex: /(?:accounts reached|reach)\s*[:\-]?\s*([\d.,]+[KMB]?)/i },
    { key: "saves", regex: /saves?\s*[:\-]?\s*([\d.,]+[KMB]?)/i },
  ];

  for (const { key, regex } of patterns) {
    const match = text.match(regex);
    if (match?.[1]) {
      const parsed = parseCompactOcrNumber(match[1]);
      if (parsed !== null) out[key] = parsed;
    }
  }
  return out;
}

function parseOptionalInt(val: string): number | null {
  const t = val.trim();
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
}

function parseOptionalFloat(val: string): number | null {
  const t = val.trim();
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export default function ReelAnalyzerAutoDmModule() {
  const [activeTab, setActiveTab] = useState<TabId>("analyzer");

  // Analyzer state
  const [urlInput, setUrlInput] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [publicResult, setPublicResult] = useState<PublicAnalyzeResponse | null>(null);

  // Manual / Confirmed metrics state
  const [platform, setPlatform] = useState<ReelPlatform>("instagram");
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [hashtagsCount, setHashtagsCount] = useState("");
  const [views, setViews] = useState("");
  const [likes, setLikes] = useState("");
  const [comments, setComments] = useState("");
  const [shares, setShares] = useState("");
  const [reach, setReach] = useState("");
  const [saves, setSaves] = useState("");
  const [avgWatchTimeSec, setAvgWatchTimeSec] = useState("");
  const [durationSec, setDurationSec] = useState("");
  const [dataSource, setDataSource] = useState<"manual" | "ocr" | "oauth">("manual");

  // OCR screenshot confirmation state
  const [isOcrRunning, setIsOcrRunning] = useState(false);
  const [ocrDraft, setOcrDraft] = useState<Record<string, string> | null>(null);

  // Recent videos for comparison
  const [recentVideos, setRecentVideos] = useState<ReelMetricsInput[]>([]);

  // AI Suggestions state
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState<{ label: string; suggestions: string[] } | null>(null);

  // OAuth & Auto DM state
  const [capabilities, setCapabilities] = useState<ConnectionsCapabilities | null>(null);
  const [connectedVideos, setConnectedVideos] = useState<ConnectedVideo[]>([]);
  const [loadingVideos, setLoadingVideos] = useState(false);
  const [rules, setRules] = useState<AutoDmRule[]>([]);
  const [events, setEvents] = useState<AutoDmEvent[]>([]);
  const [selectedMediaId, setSelectedMediaId] = useState("");
  const [keywordsInput, setKeywordsInput] = useState("guide, link, send");
  const [dmText, setDmText] = useState("Thanks for commenting! Here is the link you requested:");
  const [dmLink, setDmLink] = useState("");
  const [autoDmError, setAutoDmError] = useState<string | null>(null);
  const [autoDmSuccess, setAutoDmSuccess] = useState<string | null>(null);

  const loadCapabilitiesAndRules = useCallback(async () => {
    try {
      const [connRes, dmRes] = await Promise.all([
        fetch("/api/tools/reel-connections"),
        fetch("/api/tools/reel-auto-dm"),
      ]);
      if (connRes.ok) {
        const c = (await connRes.json()) as ConnectionsCapabilities;
        setCapabilities(c);
      }
      if (dmRes.ok) {
        const d = (await dmRes.json()) as { rules: AutoDmRule[]; events: AutoDmEvent[] };
        setRules(d.rules ?? []);
        setEvents(d.events ?? []);
      }
    } catch {
      // Ignore transient errors
    }
  }, []);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as unknown;
          if (Array.isArray(parsed)) setRecentVideos(parsed as ReelMetricsInput[]);
        }
      } catch {
        // Ignore storage errors
      }
    });
    void loadCapabilitiesAndRules();
    return () => window.cancelAnimationFrame(raf);
  }, [loadCapabilitiesAndRules]);

  async function handlePublicAnalyze(e?: React.FormEvent) {
    e?.preventDefault();
    if (!urlInput.trim()) {
      setAnalyzeError("Please paste a TikTok, Instagram, or Facebook reel URL.");
      return;
    }
    setIsAnalyzing(true);
    setAnalyzeError(null);
    setPublicResult(null);

    try {
      const res = await fetch("/api/tools/reel-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlInput.trim() }),
      });
      const json = (await res.json()) as PublicAnalyzeResponse;
      if (!res.ok) {
        setAnalyzeError(json.error || "Could not inspect this URL.");
        return;
      }
      setPublicResult(json);
      setPlatform(json.platform);
      if (json.publicMetadata.title) setTitle(json.publicMetadata.title);
    } catch {
      setAnalyzeError("Network error while inspecting URL.");
    } finally {
      setIsAnalyzing(false);
    }
  }

  async function handleScreenshotUpload(file: File) {
    setIsOcrRunning(true);
    setAnalyzeError(null);
    setOcrDraft(null);
    try {
      const Tesseract = await import("tesseract.js");
      const result = await Tesseract.recognize(file, "eng");
      const extracted = extractMetricsFromOcrText(result.data.text || "");
      setOcrDraft({
        views: extracted.views !== undefined ? String(extracted.views) : "",
        likes: extracted.likes !== undefined ? String(extracted.likes) : "",
        comments: extracted.comments !== undefined ? String(extracted.comments) : "",
        shares: extracted.shares !== undefined ? String(extracted.shares) : "",
        reach: extracted.reach !== undefined ? String(extracted.reach) : "",
        saves: extracted.saves !== undefined ? String(extracted.saves) : "",
      });
    } catch {
      setAnalyzeError("Could not read text from screenshot. Enter numbers manually.");
    } finally {
      setIsOcrRunning(false);
    }
  }

  function confirmOcrValues() {
    if (!ocrDraft) return;
    if (ocrDraft.views) setViews(ocrDraft.views);
    if (ocrDraft.likes) setLikes(ocrDraft.likes);
    if (ocrDraft.comments) setComments(ocrDraft.comments);
    if (ocrDraft.shares) setShares(ocrDraft.shares);
    if (ocrDraft.reach) setReach(ocrDraft.reach);
    if (ocrDraft.saves) setSaves(ocrDraft.saves);
    setDataSource("ocr");
    setOcrDraft(null);
  }

  const currentMetrics: ReelMetricsInput = useMemo(
    () => ({
      id: publicResult?.sourceUrl || title || `manual-${platform}`,
      platform,
      title: title || undefined,
      url: publicResult?.sourceUrl || urlInput || undefined,
      caption: caption.trim() ? caption : undefined,
      hashtagsCount: parseOptionalInt(hashtagsCount) ?? undefined,
      views: parseOptionalInt(views),
      likes: parseOptionalInt(likes),
      comments: parseOptionalInt(comments),
      shares: parseOptionalInt(shares),
      reach: parseOptionalInt(reach),
      saves: parseOptionalInt(saves),
      avgWatchTimeSec: parseOptionalFloat(avgWatchTimeSec),
      durationSec: parseOptionalFloat(durationSec),
    }),
    [
      publicResult,
      title,
      platform,
      urlInput,
      caption,
      hashtagsCount,
      views,
      likes,
      comments,
      shares,
      reach,
      saves,
      avgWatchTimeSec,
      durationSec,
    ]
  );

  const report = useMemo(
    () => buildReelImprovementReport(currentMetrics, recentVideos),
    [currentMetrics, recentVideos]
  );

  async function handleSaveAndViewReport() {
    const nextList = [
      currentMetrics,
      ...recentVideos.filter((v) => v.id !== currentMetrics.id),
    ].slice(0, 15);
    setRecentVideos(nextList);
    try {
      window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(nextList));
    } catch {
      // Ignore storage errors
    }

    // Persist snapshot to PostgreSQL if DB is configured
    try {
      await fetch("/api/tools/reel-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: currentMetrics.platform,
          url: currentMetrics.url,
          title: currentMetrics.title,
          views: currentMetrics.views,
          likes: currentMetrics.likes,
          comments: currentMetrics.comments,
          shares: currentMetrics.shares,
          reach: currentMetrics.reach,
          saves: currentMetrics.saves,
          avgWatchTimeSec: currentMetrics.avgWatchTimeSec,
          source: dataSource,
        }),
      });
    } catch {
      // Snapshot still saved locally
    }

    setActiveTab("report");
  }

  async function handleGetAiSuggestions() {
    setIsAiLoading(true);
    setAiError(null);
    setAiSuggestions(null);
    try {
      const res = await fetch("/api/tools/reel-report-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: currentMetrics.platform,
          title: currentMetrics.title,
          caption: currentMetrics.caption,
          views: currentMetrics.views,
          likes: currentMetrics.likes,
          comments: currentMetrics.comments,
          shares: currentMetrics.shares,
          reach: currentMetrics.reach,
          saves: currentMetrics.saves,
          avgWatchTimeSec: currentMetrics.avgWatchTimeSec,
          durationSec: currentMetrics.durationSec,
        }),
      });
      const json = (await res.json()) as {
        label?: string;
        suggestions?: string[];
        error?: string;
      };
      if (!res.ok || !json.suggestions) {
        setAiError(json.error || "Could not generate AI suggestions.");
        return;
      }
      setAiSuggestions({
        label: json.label || "AI Suggestions",
        suggestions: json.suggestions,
      });
    } catch {
      setAiError("Network error while requesting AI suggestions.");
    } finally {
      setIsAiLoading(false);
    }
  }

  async function loadConnectedVideos(targetPlatform: "instagram" | "tiktok") {
    setLoadingVideos(true);
    setAutoDmError(null);
    try {
      const res = await fetch(`/api/tools/reel-insights?platform=${targetPlatform}`);
      const json = (await res.json()) as {
        videos?: ConnectedVideo[];
        error?: string;
      };
      if (!res.ok) {
        setAutoDmError(json.error || "Could not load videos.");
        return;
      }
      setConnectedVideos(json.videos ?? []);
      if (json.videos?.[0]) setSelectedMediaId(json.videos[0].id);
    } catch {
      setAutoDmError("Network error loading connected videos.");
    } finally {
      setLoadingVideos(false);
    }
  }

  function applyConnectedVideoToAnalyzer(v: ConnectedVideo) {
    setPlatform(v.platform);
    setTitle(v.title);
    setCaption(v.caption);
    setUrlInput(v.url);
    setViews(v.views !== null ? String(v.views) : "");
    setLikes(v.likes !== null ? String(v.likes) : "");
    setComments(v.comments !== null ? String(v.comments) : "");
    setShares(v.shares !== null ? String(v.shares) : "");
    setReach(v.reach !== null ? String(v.reach) : "");
    setSaves(v.saves !== null ? String(v.saves) : "");
    setAvgWatchTimeSec(v.avgWatchTimeSec !== null ? String(v.avgWatchTimeSec) : "");
    setDurationSec(v.durationSec !== undefined && v.durationSec !== null ? String(v.durationSec) : "");
    setDataSource("oauth");
    setActiveTab("report");
  }

  async function handleDisconnect(connectionId: number) {
    await fetch("/api/tools/reel-connections", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ connectionId }),
    });
    setConnectedVideos([]);
    await loadCapabilitiesAndRules();
  }

  async function handleCreateAutoDmRule(e: React.FormEvent) {
    e.preventDefault();
    setAutoDmError(null);
    setAutoDmSuccess(null);

    const igConn = capabilities?.connections.find((c) => c.platform === "instagram");
    if (!igConn) {
      setAutoDmError("Connect an Instagram Business/Creator account first.");
      return;
    }

    const keywords = keywordsInput
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);
    if (!selectedMediaId.trim() || keywords.length === 0 || !dmText.trim()) {
      setAutoDmError("Select a post, enter at least one trigger keyword, and enter DM text.");
      return;
    }

    const res = await fetch("/api/tools/reel-auto-dm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        connectionId: igConn.id,
        mediaId: selectedMediaId.trim(),
        triggerKeywords: keywords,
        dmText: dmText.trim(),
        dmLink: dmLink.trim(),
      }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setAutoDmError(json.error || "Failed to create Auto DM rule.");
      return;
    }
    setAutoDmSuccess("Auto DM rule saved. Meta webhook will reply once per matching comment within 7 days.");
    await loadCapabilitiesAndRules();
  }

  async function handleTogglePause(rule: AutoDmRule) {
    await fetch("/api/tools/reel-auto-dm", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ruleId: rule.id, isPaused: !rule.is_paused }),
    });
    await loadCapabilitiesAndRules();
  }

  async function handleDeleteRule(ruleId: number) {
    await fetch("/api/tools/reel-auto-dm", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ruleId }),
    });
    await loadCapabilitiesAndRules();
  }

  const igConnection = capabilities?.connections.find((c) => c.platform === "instagram");
  const ttConnection = capabilities?.connections.find((c) => c.platform === "tiktok");

  return (
    <div className="space-y-6">
      {/* 3-Page Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Reel Analyzer & Auto DM sections"
        className="flex flex-wrap gap-2 border-b border-[var(--border-default)] pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "analyzer"}
          onClick={() => setActiveTab("analyzer")}
          className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "analyzer"
              ? "border-[#111111] bg-[#111111] text-white"
              : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[#111111] hover:bg-[#111111] hover:text-white"
          }`}
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          <span>1. Analyzer</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "report"}
          onClick={() => setActiveTab("report")}
          className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "report"
              ? "border-[#111111] bg-[#111111] text-white"
              : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[#111111] hover:bg-[#111111] hover:text-white"
          }`}
        >
          <BarChart3 className="h-4 w-4" aria-hidden="true" />
          <span>2. Improvement Report</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "autodm"}
          onClick={() => setActiveTab("autodm")}
          className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "autodm"
              ? "border-[#111111] bg-[#111111] text-white"
              : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[#111111] hover:bg-[#111111] hover:text-white"
          }`}
        >
          <MessageSquare className="h-4 w-4" aria-hidden="true" />
          <span>3. Auto DM (Instagram)</span>
        </button>
      </div>

      {/* PAGE 1: ANALYZER */}
      {activeTab === "analyzer" && (
        <div className="space-y-6">
          {/* Public Mode URL Inspector */}
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 space-y-4">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Public Mode — Paste Reel / Video Link
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Supports TikTok, Instagram Reels, and Facebook Reels. Shows only
                metrics returned by official oEmbed APIs—never fabricated.
              </p>
            </div>

            <form onSubmit={handlePublicAnalyze} className="flex flex-col gap-2.5 sm:flex-row">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://www.instagram.com/reel/... or https://www.tiktok.com/@user/video/..."
                className="h-11 flex-1 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3.5 text-sm"
              />
              <Button type="submit" disabled={isAnalyzing}>
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Inspecting...
                  </>
                ) : (
                  <>
                    <Link2 className="h-4 w-4" />
                    Inspect Link
                  </>
                )}
              </Button>
            </form>

            {analyzeError ? <Alert variant="error">{analyzeError}</Alert> : null}

            {publicResult ? (
              <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                      {publicResult.platform} (Public Mode)
                    </span>
                    <h3 className="mt-1.5 text-sm font-bold text-[var(--text-primary)]">
                      {publicResult.publicMetadata.title || "Title not returned by public oEmbed"}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Author: {publicResult.publicMetadata.author || "Not available"}
                    </p>
                  </div>
                </div>
                <Alert variant="info">{publicResult.publicMetadata.note}</Alert>
                <div className="grid gap-2 text-xs sm:grid-cols-3">
                  <div className="rounded border border-[var(--border-default)] p-2.5">
                    <div className="text-[var(--text-muted)]">Views / Likes / Shares</div>
                    <div className="mt-0.5 font-semibold">Not available</div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Requires Creator OAuth or manual/screenshot entry
                    </div>
                  </div>
                  <div className="rounded border border-[var(--border-default)] p-2.5">
                    <div className="text-[var(--text-muted)]">Reach &amp; Saves</div>
                    <div className="mt-0.5 font-semibold">Not available</div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Requires Instagram Business/Creator OAuth
                    </div>
                  </div>
                  <div className="rounded border border-[var(--border-default)] p-2.5">
                    <div className="text-[var(--text-muted)]">Watch Time</div>
                    <div className="mt-0.5 font-semibold">Not available</div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Requires Creator OAuth Insights
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {/* Insights Screenshot OCR Upload */}
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 space-y-4">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Upload Insights Screenshot (OCR Extraction)
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Upload a screenshot of your Instagram/TikTok/Facebook Insights.
                Numbers are extracted locally in your browser and require your
                confirmation before applying.
              </p>
            </div>

            <FileDropzone
              accept="image/*"
              onFiles={(files) => {
                if (files[0]) void handleScreenshotUpload(files[0]);
              }}
              title="Drop Insights screenshot here, paste (Ctrl+V), or browse"
              subtitle="Processed locally in browser via Tesseract OCR"
              buttonLabel="Select Screenshot"
            />

            {isOcrRunning ? (
              <div className="flex items-center gap-2 text-xs text-[var(--text-primary)]">
                <Loader2 className="h-4 w-4 animate-spin" />
                Extracting metrics from screenshot...
              </div>
            ) : null}

            {ocrDraft ? (
              <div className="rounded-lg border border-[#111111] bg-[var(--bg-canvas)] p-4 space-y-3">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Confirm Extracted Values (edit any field before applying):
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  {(["views", "likes", "comments", "shares", "reach", "saves"] as const).map(
                    (field) => (
                      <label key={field} className="block text-xs">
                        <span className="capitalize text-[var(--text-muted)]">
                          {field}
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={ocrDraft[field] ?? ""}
                          onChange={(e) =>
                            setOcrDraft((prev) =>
                              prev ? { ...prev, [field]: e.target.value } : prev
                            )
                          }
                          placeholder="Not detected"
                          className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-xs"
                        />
                      </label>
                    )
                  )}
                </div>
                <div className="flex gap-2">
                  <Button type="button" size="sm" onClick={confirmOcrValues}>
                    <CheckCircle2 className="h-4 w-4" />
                    Confirm &amp; Apply Values
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => setOcrDraft(null)}
                  >
                    Discard
                  </Button>
                </div>
              </div>
            ) : null}
          </div>

          {/* Manual Metrics Entry */}
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Confirm or Enter Metrics Manually
              </h2>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as ReelPlatform)}
                aria-label="Select platform"
                className="h-9 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold"
              >
                <option value="instagram">Instagram</option>
                <option value="tiktok">TikTok</option>
                <option value="facebook">Facebook</option>
              </select>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block text-xs">
                <span className="text-[var(--text-muted)]">Views / Plays</span>
                <input
                  type="number"
                  min={0}
                  value={views}
                  onChange={(e) => setViews(e.target.value)}
                  placeholder="e.g. 12500"
                  className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                />
              </label>
              <label className="block text-xs">
                <span className="text-[var(--text-muted)]">Likes</span>
                <input
                  type="number"
                  min={0}
                  value={likes}
                  onChange={(e) => setLikes(e.target.value)}
                  placeholder="e.g. 640"
                  className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                />
              </label>
              <label className="block text-xs">
                <span className="text-[var(--text-muted)]">Comments</span>
                <input
                  type="number"
                  min={0}
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="e.g. 42"
                  className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                />
              </label>
              <label className="block text-xs">
                <span className="text-[var(--text-muted)]">Shares</span>
                <input
                  type="number"
                  min={0}
                  value={shares}
                  onChange={(e) => setShares(e.target.value)}
                  placeholder="e.g. 85"
                  className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                />
              </label>
              <label className="block text-xs">
                <span className="text-[var(--text-muted)]">Reach (Optional)</span>
                <input
                  type="number"
                  min={0}
                  value={reach}
                  onChange={(e) => setReach(e.target.value)}
                  placeholder="Instagram Insights"
                  className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                />
              </label>
              <label className="block text-xs">
                <span className="text-[var(--text-muted)]">Saves (Optional)</span>
                <input
                  type="number"
                  min={0}
                  value={saves}
                  onChange={(e) => setSaves(e.target.value)}
                  placeholder="Instagram Insights"
                  className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                />
              </label>
              <label className="block text-xs">
                <span className="text-[var(--text-muted)]">Avg Watch Time (sec)</span>
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={avgWatchTimeSec}
                  onChange={(e) => setAvgWatchTimeSec(e.target.value)}
                  placeholder="e.g. 11.4"
                  className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                />
              </label>
              <label className="block text-xs">
                <span className="text-[var(--text-muted)]">Video Duration (sec)</span>
                <input
                  type="number"
                  min={1}
                  step="0.1"
                  value={durationSec}
                  onChange={(e) => setDurationSec(e.target.value)}
                  placeholder="e.g. 24"
                  className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
              <label className="block text-xs">
                <span className="text-[var(--text-muted)]">Caption (Optional)</span>
                <input
                  type="text"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Paste your reel caption to check hook & CTA..."
                  className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                />
              </label>
              <label className="block text-xs">
                <span className="text-[var(--text-muted)]">Hashtags Count</span>
                <input
                  type="number"
                  min={0}
                  value={hashtagsCount}
                  onChange={(e) => setHashtagsCount(e.target.value)}
                  placeholder="e.g. 5"
                  className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                />
              </label>
            </div>

            <Button type="button" onClick={handleSaveAndViewReport}>
              <BarChart3 className="h-4 w-4" />
              Save Snapshot &amp; Generate Improvement Report
            </Button>
          </div>

          {/* Connected Mode (OAuth) */}
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 space-y-4">
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Connected Mode (Official Creator OAuth)
            </h2>
            <div className="flex flex-wrap gap-3">
              {igConnection ? (
                <>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void loadConnectedVideos("instagram")}
                    disabled={loadingVideos}
                  >
                    <RefreshCw className={`h-4 w-4 ${loadingVideos ? "animate-spin" : ""}`} />
                    Load Instagram Reels (@{igConnection.account_username})
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => void handleDisconnect(igConnection.id)}
                  >
                    <Unplug className="h-4 w-4" />
                    Disconnect Instagram
                  </Button>
                </>
              ) : (
                <a
                  href="/api/tools/reel-oauth/instagram/start"
                  className="inline-flex h-9 items-center gap-2 rounded-md border border-white/20 bg-[#060608] px-3.5 text-xs font-semibold text-white hover:bg-[#1a1a20]"
                >
                  Connect Instagram (Business / Creator)
                </a>
              )}

              {ttConnection ? (
                <>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void loadConnectedVideos("tiktok")}
                    disabled={loadingVideos}
                  >
                    <RefreshCw className={`h-4 w-4 ${loadingVideos ? "animate-spin" : ""}`} />
                    Load TikTok Videos (@{ttConnection.account_username})
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => void handleDisconnect(ttConnection.id)}
                  >
                    <Unplug className="h-4 w-4" />
                    Disconnect TikTok
                  </Button>
                </>
              ) : (
                <a
                  href="/api/tools/reel-oauth/tiktok/start"
                  className="inline-flex h-9 items-center gap-2 rounded-md border border-white/20 bg-[#060608] px-3.5 text-xs font-semibold text-white hover:bg-[#1a1a20]"
                >
                  Connect TikTok (Login Kit)
                </a>
              )}
            </div>

            {capabilities && (!capabilities.dbConfigured || !capabilities.instagramConfigured) ? (
              <Alert variant="info">
                Official OAuth requires <code>DATABASE_URL</code>,{" "}
                <code>TOKEN_ENCRYPTION_KEY</code>, and Meta/TikTok app credentials
                in your Vercel environment variables. Public link mode, OCR
                screenshot extraction, and Improvement Reports work immediately.
              </Alert>
            ) : null}

            {connectedVideos.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {connectedVideos.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold">{v.title}</div>
                      <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                        Views: {v.views ?? "N/A"} &bull; Likes: {v.likes ?? "N/A"} &bull; Comments:{" "}
                        {v.comments ?? "N/A"}
                      </div>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => applyConnectedVideoToAnalyzer(v)}
                    >
                      Analyze
                    </Button>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* PAGE 2: IMPROVEMENT REPORT */}
      {activeTab === "report" && (
        <div className="space-y-6">
          {/* Rates with Explicit Formulas */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Object.values(report.rates).map((rate) => (
              <div
                key={rate.label}
                className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 space-y-1.5"
              >
                <div className="text-xs font-semibold text-[var(--text-muted)]">
                  {rate.label}
                </div>
                <div className="text-2xl font-bold text-[var(--text-primary)]">
                  {rate.valuePct !== null ? `${rate.valuePct}%` : "Not available"}
                </div>
                <div className="text-[11px] font-mono text-[var(--text-secondary)]">
                  {rate.formula}
                </div>
                {rate.unavailableReason ? (
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {rate.unavailableReason}
                  </div>
                ) : null}
              </div>
            ))}
          </div>

          {/* Comparison vs Recent Videos */}
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 space-y-2">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              Comparison Against Your Recent Videos
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {report.comparisonVsRecent.summary}
            </p>
          </div>

          {/* Diagnostic Findings */}
          <div className="space-y-3">
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Diagnostic Breakdown &amp; Specific Fixes
            </h2>
            {report.findings.length === 0 ? (
              <Alert variant="info">
                Enter Views, Likes, Comments, and Shares in the Analyzer tab to
                generate diagnostic findings.
              </Alert>
            ) : (
              report.findings.map((f) => (
                <div
                  key={f.area}
                  className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[var(--text-primary)]">
                      {f.area}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                        f.status === "weak"
                          ? "bg-red-500/15 text-red-300"
                          : f.status === "healthy"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-slate-500/15 text-slate-300"
                      }`}
                    >
                      {f.status.replace("_", " ")}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">{f.evidence}</p>
                  <ul className="list-disc space-y-1 pl-5 text-xs text-[var(--text-primary)]">
                    {f.fixes.map((fix) => (
                      <li key={fix}>{fix}</li>
                    ))}
                  </ul>
                </div>
              ))
            )}
          </div>

          {/* Optional AI Suggestions */}
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  AI Improvement Suggestions
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Sends only your confirmed real metrics—never estimates missing data.
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={handleGetAiSuggestions}
                disabled={isAiLoading}
              >
                {isAiLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate AI Suggestions
                  </>
                )}
              </Button>
            </div>

            {aiError ? <Alert variant="error">{aiError}</Alert> : null}

            {aiSuggestions ? (
              <div className="rounded-lg border border-[#111111] bg-[var(--bg-canvas)] p-4 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                  {aiSuggestions.label}
                </div>
                <ul className="list-disc space-y-1.5 pl-5 text-xs text-[var(--text-primary)]">
                  {aiSuggestions.suggestions.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* PAGE 3: AUTO DM (INSTAGRAM FIRST) */}
      {activeTab === "autodm" && (
        <div className="space-y-6">
          <Alert variant="info">
            Uses Meta&apos;s official <strong>Instagram Private Replies API</strong>{" "}
            and verified webhooks: sends <strong>1 DM per comment</strong> within{" "}
            <strong>7 days</strong> of the comment. TikTok Auto DM is disabled
            because TikTok&apos;s official API does not permit automated DM replies
            to comments.
          </Alert>

          {/* Connection Status */}
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Instagram Professional Account (Business / Creator)
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {igConnection
                  ? `Connected as @${igConnection.account_username} (ID: ${igConnection.account_id})`
                  : "Not connected yet. Connect your Instagram Business or Creator account to configure Auto DM rules."}
              </p>
            </div>
            {igConnection ? (
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => void loadConnectedVideos("instagram")}
                  disabled={loadingVideos}
                >
                  Refresh Posts
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => void handleDisconnect(igConnection.id)}
                >
                  <Unplug className="h-4 w-4" />
                  Disconnect
                </Button>
              </div>
            ) : (
              <a
                href="/api/tools/reel-oauth/instagram/start"
                className="inline-flex h-10 items-center gap-2 rounded-md border border-white/20 bg-[#060608] px-4 text-xs font-semibold text-white hover:bg-[#1a1a20]"
              >
                Connect Instagram
              </a>
            )}
          </div>

          {/* Create Rule Form */}
          <form
            onSubmit={handleCreateAutoDmRule}
            className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 space-y-4"
          >
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Create Comment-to-DM Rule
            </h3>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-xs">
                <span className="text-[var(--text-muted)]">
                  Instagram Post / Reel Media ID
                </span>
                {connectedVideos.filter((v) => v.platform === "instagram").length > 0 ? (
                  <select
                    value={selectedMediaId}
                    onChange={(e) => setSelectedMediaId(e.target.value)}
                    className="mt-1 h-10 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-xs"
                  >
                    {connectedVideos
                      .filter((v) => v.platform === "instagram")
                      .map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.title} ({v.id})
                        </option>
                      ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={selectedMediaId}
                    onChange={(e) => setSelectedMediaId(e.target.value)}
                    placeholder="Select after connecting or paste IG Media ID"
                    className="mt-1 h-10 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-xs"
                  />
                )}
              </label>

              <label className="block text-xs">
                <span className="text-[var(--text-muted)]">
                  Trigger Keywords (comma-separated)
                </span>
                <input
                  type="text"
                  value={keywordsInput}
                  onChange={(e) => setKeywordsInput(e.target.value)}
                  placeholder="guide, link, price"
                  className="mt-1 h-10 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-xs"
                />
              </label>
            </div>

            <label className="block text-xs">
              <span className="text-[var(--text-muted)]">DM Message Text</span>
              <textarea
                rows={3}
                value={dmText}
                onChange={(e) => setDmText(e.target.value)}
                maxLength={1000}
                className="mt-1 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 text-xs"
              />
            </label>

            <label className="block text-xs">
              <span className="text-[var(--text-muted)]">
                Optional Link to Include
              </span>
              <input
                type="url"
                value={dmLink}
                onChange={(e) => setDmLink(e.target.value)}
                placeholder="https://..."
                className="mt-1 h-10 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-xs"
              />
            </label>

            {autoDmError ? <Alert variant="error">{autoDmError}</Alert> : null}
            {autoDmSuccess ? <Alert variant="success">{autoDmSuccess}</Alert> : null}

            <Button type="submit">Save Auto DM Rule</Button>
          </form>

          {/* Active Rules + Pause/Delete */}
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 space-y-3">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Configured Auto DM Rules ({rules.length})
            </h3>
            {rules.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                No Auto DM rules configured yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {rules.map((r) => (
                  <div
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3"
                  >
                    <div className="text-xs space-y-0.5">
                      <div className="font-semibold">
                        Media {r.media_id}{" "}
                        <span className="text-[var(--text-muted)]">
                          ({r.is_paused ? "Paused" : "Active"})
                        </span>
                      </div>
                      <div className="text-[var(--text-secondary)]">
                        Keywords: {r.trigger_keywords.join(", ")}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => void handleTogglePause(r)}
                      >
                        {r.is_paused ? (
                          <>
                            <Play className="h-3.5 w-3.5" /> Resume
                          </>
                        ) : (
                          <>
                            <Pause className="h-3.5 w-3.5" /> Pause
                          </>
                        )}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => void handleDeleteRule(r.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Delivery Logs */}
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 space-y-3">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Webhook Delivery Logs ({events.length})
            </h3>
            {events.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                No comment DM events logged yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-[var(--text-muted)] border-b border-[var(--border-default)]">
                    <tr>
                      <th className="py-2 pr-3">Comment</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-default)]">
                    {events.map((ev) => (
                      <tr key={ev.id}>
                        <td className="py-2 pr-3">{ev.comment_text || ev.comment_id}</td>
                        <td className="py-2 pr-3 font-semibold">{ev.status}</td>
                        <td className="py-2 text-[var(--text-muted)]">
                          {ev.error_message || ev.created_at.slice(0, 19)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
