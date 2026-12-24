"use client";

import { useState } from "react";
import {
  BarChart3,
  DollarSign,
  ExternalLink,
  Eye,
  Loader2,
  Search,
  TrendingUp,
  Users,
  Video,
} from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";

interface ChannelAnalyticsResponse {
  channel: {
    id: string | null;
    name: string;
    handle?: string;
    url: string;
    avatarUrl?: string;
    subscriberText: string | null;
    subscriberCount: number | null;
    videoCountText: string | null;
    videoCount: number | null;
    totalViewsText: string | null;
    totalViews: number | null;
    joinedDateText: string | null;
    channelAgeYears: number;
  };
  metrics: {
    overallAvgViewsPerVideo: number | null;
    recentAvgViewsPerVideo: number | null;
    historicalMonthlyViews: number | null;
    historicalYearlyViews: number | null;
    estimatedMonthlyViews: number | null;
    estimatedYearlyViews: number | null;
  };
  recentVideos: Array<{
    videoId: string;
    title: string;
    publishedAt: string;
    views: number;
    url: string;
  }>;
  error?: string;
}

const RPM_PRESETS = [
  { id: "pk-in", label: "Pakistan / India General ($0.50 - $1.50)", min: 0.5, max: 1.5 },
  { id: "global", label: "Global Entertainment ($1.50 - $4.00)", min: 1.5, max: 4.0 },
  { id: "tech", label: "Tech & Education ($3.00 - $7.00)", min: 3.0, max: 7.0 },
  { id: "finance", label: "Finance & Business ($6.00 - $15.00)", min: 6.0, max: 15.0 },
];

function formatCompact(n: number | null): string {
  if (n === null) return "N/A";
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(n);
}

function formatExact(n: number | null): string {
  if (n === null) return "N/A";
  return new Intl.NumberFormat("en-US").format(n);
}

function formatUsdRange(views: number | null, minRpm: number, maxRpm: number): string {
  if (views === null) return "N/A";
  const minVal = (views / 1000) * minRpm;
  const maxVal = (views / 1000) * maxRpm;
  const fmt = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
  return `${fmt.format(minVal)} – ${fmt.format(maxVal)}`;
}

export default function YouTubeChannelAnalyzerModule() {
  const [query, setQuery] = useState("");
  const [rpmPresetId, setRpmPresetId] = useState("global");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ChannelAnalyticsResponse | null>(null);

  const activePreset =
    RPM_PRESETS.find((p) => p.id === rpmPresetId) ?? RPM_PRESETS[1];

  async function handleAnalyze(e?: React.FormEvent) {
    e?.preventDefault();
    if (!query.trim()) {
      setError("Please enter a YouTube @username or channel link.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setData(null);

    try {
      const res = await fetch("/api/tools/youtube-channel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: query.trim() }),
      });
      const json = (await res.json()) as ChannelAnalyticsResponse;
      if (!res.ok) {
        setError(json.error || "Could not analyze YouTube channel.");
        return;
      }
      setData(json);
    } catch {
      setError("Network error while fetching YouTube channel data.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <form onSubmit={handleAnalyze} className="space-y-3">
        <label
          htmlFor="yt-channel-input"
          className="block text-xs font-medium text-[var(--text-secondary)]"
        >
          YouTube Channel Username / Handle or URL
        </label>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <input
            id="yt-channel-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. @mrbeast or https://www.youtube.com/@VillageFoodSecrets"
            className="h-11 flex-1 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3.5 text-sm"
          />
          <Button type="submit" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Analyzing...
              </>
            ) : (
              <>
                <Search className="h-4 w-4" aria-hidden="true" />
                Analyze Channel
              </>
            )}
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[var(--text-muted)]">RPM Niche Preset:</span>
          {RPM_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setRpmPresetId(preset.id)}
              className={`rounded-md border px-2.5 py-1 transition-colors cursor-pointer ${
                rpmPresetId === preset.id
                  ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] font-semibold text-[var(--accent-primary)]"
                  : "border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </form>

      {error ? <Alert variant="error">{error}</Alert> : null}

      {data ? (
        <div className="space-y-5">
          {/* Channel Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
            <div className="flex items-center gap-3.5">
              {data.channel.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={data.channel.avatarUrl}
                  alt={data.channel.name}
                  className="h-14 w-14 rounded-full border border-[var(--border-default)] object-cover"
                />
              ) : null}
              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)]">
                  {data.channel.name}
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  {data.channel.handle ? `${data.channel.handle} • ` : ""}
                  {data.channel.joinedDateText
                    ? `Joined ${data.channel.joinedDateText} (${data.channel.channelAgeYears} yrs)`
                    : ""}
                </p>
              </div>
            </div>

            <a
              href={data.channel.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            >
              Open on YouTube
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          {/* Core Stats */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                <Users className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                Subscribers
              </div>
              <div className="mt-1 text-xl font-bold text-[var(--text-primary)]">
                {data.channel.subscriberText || formatCompact(data.channel.subscriberCount)}
              </div>
            </div>

            <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                <Eye className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                Total Lifetime Views
              </div>
              <div className="mt-1 text-xl font-bold text-[var(--text-primary)]">
                {formatCompact(data.channel.totalViews)}
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">
                {formatExact(data.channel.totalViews)}
              </div>
            </div>

            <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                <Video className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                Total Videos
              </div>
              <div className="mt-1 text-xl font-bold text-[var(--text-primary)]">
                {formatExact(data.channel.videoCount)}
              </div>
            </div>

            <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                <BarChart3 className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                Avg Views / Video
              </div>
              <div className="mt-1 text-xl font-bold text-[var(--text-primary)]">
                {formatCompact(data.metrics.overallAvgViewsPerVideo)}
              </div>
              {data.metrics.recentAvgViewsPerVideo !== null ? (
                <div className="text-[11px] text-[var(--text-muted)]">
                  Recent 15 avg: {formatCompact(data.metrics.recentAvgViewsPerVideo)}
                </div>
              ) : null}
            </div>
          </div>

          {/* Monthly, Yearly & Earnings Estimates */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                <TrendingUp className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                Estimated Monthly Views
              </div>
              <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                {formatCompact(data.metrics.estimatedMonthlyViews)}
              </div>
              <div className="mt-1 text-xs text-[var(--text-secondary)]">
                Historical avg: {formatCompact(data.metrics.historicalMonthlyViews)}/mo
              </div>
            </div>

            <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                <TrendingUp className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                Estimated Yearly Views
              </div>
              <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                {formatCompact(data.metrics.estimatedYearlyViews)}
              </div>
              <div className="mt-1 text-xs text-[var(--text-secondary)]">
                Historical avg: {formatCompact(data.metrics.historicalYearlyViews)}/yr
              </div>
            </div>

            <div className="rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--accent-soft)]/40 p-4 sm:col-span-2 lg:col-span-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)]">
                <DollarSign className="h-3.5 w-3.5" />
                Estimated AdSense Earnings
              </div>
              <div className="mt-1 text-lg font-bold text-[var(--text-primary)]">
                {formatUsdRange(
                  data.metrics.estimatedMonthlyViews,
                  activePreset.min,
                  activePreset.max
                )}{" "}
                <span className="text-xs font-normal text-[var(--text-secondary)]">
                  / month
                </span>
              </div>
              <div className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
                {formatUsdRange(
                  data.metrics.estimatedYearlyViews,
                  activePreset.min,
                  activePreset.max
                )}{" "}
                <span className="text-xs font-normal text-[var(--text-secondary)]">
                  / year
                </span>
              </div>
              <div className="mt-1 text-[11px] text-[var(--text-muted)]">
                Per video:{" "}
                {formatUsdRange(
                  data.metrics.recentAvgViewsPerVideo,
                  activePreset.min,
                  activePreset.max
                )}
              </div>
            </div>
          </div>

          <Alert variant="info">
            Channel subscribers, total views, video count, and recent video views are
            fetched live from YouTube. Monthly/yearly projections and USD earnings are
            estimates based on upload cadence and the selected RPM (${activePreset.min}–$
            {activePreset.max} per 1,000 views); actual creator revenue is private.
          </Alert>

          {/* Latest 15 Videos */}
          {data.recentVideos.length > 0 ? (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Recent Uploads ({data.recentVideos.length})
              </h3>
              <div className="overflow-x-auto rounded-lg border border-[var(--border-default)]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[var(--bg-subtle)] text-[var(--text-muted)]">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Video Title</th>
                      <th className="px-3 py-2 font-semibold">Published</th>
                      <th className="px-3 py-2 font-semibold text-right">Views</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-default)]">
                    {data.recentVideos.map((v) => (
                      <tr key={v.videoId} className="hover:bg-[var(--bg-canvas)]">
                        <td className="px-3 py-2">
                          <a
                            href={v.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-primary)] hover:underline"
                          >
                            {v.title}
                          </a>
                        </td>
                        <td className="px-3 py-2 text-[var(--text-muted)] whitespace-nowrap">
                          {v.publishedAt ? v.publishedAt.slice(0, 10) : "-"}
                        </td>
                        <td className="px-3 py-2 text-right font-semibold text-[var(--text-primary)] whitespace-nowrap">
                          {formatExact(v.views)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
