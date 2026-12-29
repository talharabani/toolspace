"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ExternalLink,
  Loader2,
  Maximize2,
  Minimize2,
  RefreshCw,
  Search,
  TrendingUp,
} from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";

interface LiveProfileData {
  platform: "youtube" | "instagram" | "tiktok";
  handle: string;
  displayName: string;
  avatarUrl?: string;
  primaryLabel: string;
  primaryCount: number | null;
  primaryFormatted: string;
  secondaryStats: Array<{ label: string; value: string }>;
  profileUrl: string;
  fetchedAt: string;
}

interface LiveSocialCounterSharedProps {
  platform: "youtube" | "instagram" | "tiktok";
  placeholder: string;
  examples: string[];
  accentTitle: string;
}

function OdometerDigit({ digit }: { digit: string }) {
  const numeric = Number(digit);
  if (Number.isNaN(numeric)) {
    return <span className="inline-block px-[1px]">{digit}</span>;
  }

  return (
    <span className="relative inline-block h-[1.12em] w-[0.64em] overflow-hidden align-top">
      <span
        className="flex flex-col transition-transform duration-500 ease-out"
        style={{ transform: `translateY(-${numeric * 10}%)` }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span
            key={n}
            className="flex h-[1.12em] items-center justify-center leading-none"
          >
            {n}
          </span>
        ))}
      </span>
    </span>
  );
}

function OdometerNumber({ value }: { value: string }) {
  return (
    <div
      aria-live="polite"
      className="inline-flex items-center justify-center font-mono text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight tabular-nums text-white"
    >
      {value.split("").map((ch, idx) => (
        <OdometerDigit key={`${idx}-${ch === "," ? "sep" : "num"}`} digit={ch} />
      ))}
    </div>
  );
}

export function LiveSocialCounterShared({
  platform,
  placeholder,
  examples,
  accentTitle,
}: LiveSocialCounterSharedProps) {
  const [query, setQuery] = useState(examples[0] ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<LiveProfileData | null>(null);
  const [baselineCount, setBaselineCount] = useState<number | null>(null);
  const [autoRefreshMs, setAutoRefreshMs] = useState<number>(2500);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeQueryRef = useRef<string>(examples[0] ?? "");
  const inFlightRef = useRef(false);

  const fetchLive = useCallback(
    async (
      targetQuery: string,
      options: { resetBaseline?: boolean; silent?: boolean } = {}
    ) => {
      const trimmed = targetQuery.trim();
      if (!trimmed || inFlightRef.current) return;
      inFlightRef.current = true;
      if (!options.silent) {
        setLoading(true);
        setError(null);
      }

      try {
        const res = await fetch("/api/tools/live-followers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ platform, query: trimmed }),
        });
        const data = (await res.json()) as LiveProfileData & {
          error?: string;
        };
        if (!res.ok) {
          throw new Error(data.error || "Unable to fetch live count.");
        }
        setProfile(data);
        setError(null);
        activeQueryRef.current = trimmed;
        if (options.resetBaseline || baselineCount === null) {
          setBaselineCount(data.primaryCount);
        }
      } catch (err) {
        if (!options.silent) {
          setError(
            err instanceof Error ? err.message : "Failed to fetch live count."
          );
        }
      } finally {
        inFlightRef.current = false;
        if (!options.silent) {
          setLoading(false);
        }
      }
    },
    [platform, baselineCount]
  );

  useEffect(() => {
    if (examples[0]) {
      void fetchLive(examples[0], { resetBaseline: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!autoRefreshMs || !profile) return;
    const id = setInterval(() => {
      void fetchLive(activeQueryRef.current, { silent: true });
    }, autoRefreshMs);
    return () => clearInterval(id);
  }, [autoRefreshMs, profile, fetchLive]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBaselineCount(null);
    void fetchLive(query, { resetBaseline: true });
  }

  const delta =
    profile?.primaryCount !== null &&
    profile?.primaryCount !== undefined &&
    baselineCount !== null
      ? profile.primaryCount - baselineCount
      : 0;

  return (
    <div
      ref={containerRef}
      className={`space-y-5 ${
        isFullscreen
          ? "fixed inset-0 z-50 flex flex-col justify-center overflow-y-auto bg-[#0e0e0e] p-6 sm:p-10 text-white"
          : ""
      }`}
    >
      {/* Search Bar & Examples */}
      {!isFullscreen && (
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 space-y-4">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={placeholder}
                aria-label={accentTitle}
                className="h-11 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] pl-10 pr-3.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
            <Button type="submit" disabled={loading || !query.trim()}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Search className="h-4 w-4" aria-hidden="true" />
              )}
              {loading ? "Loading..." : "Track Live"}
            </Button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[var(--text-secondary)]">Try:</span>
              {examples.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => {
                    setQuery(ex);
                    setBaselineCount(null);
                    void fetchLive(ex, { resetBaseline: true });
                  }}
                  className="rounded-full border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 py-1 font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface)] cursor-pointer"
                >
                  {ex}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-[var(--text-secondary)]">Live Stream:</span>
              <select
                aria-label="Live update speed"
                value={autoRefreshMs}
                onChange={(e) => setAutoRefreshMs(Number(e.target.value))}
                className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] focus:outline-none"
              >
                <option value={2500}>Real-time (2.5s)</option>
                <option value={5000}>Fast (5s)</option>
                <option value={15000}>Every 15s</option>
                <option value={0}>Paused</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {error && <Alert variant="warning">{error}</Alert>}

      {/* Live Counter Display Card */}
      {profile && (
        <div
          className={`rounded-2xl border p-6 sm:p-8 space-y-6 ${
            isFullscreen
              ? "mx-auto w-full max-w-3xl border-white/15 bg-[#161616] text-white"
              : "border-[#222222] bg-[#111111] text-white shadow-lg"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              {profile.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatarUrl}
                  alt={profile.displayName}
                  className="h-14 w-14 rounded-full border border-white/20 object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/20 bg-white/10 text-lg font-bold">
                  {profile.displayName.slice(0, 1).toUpperCase()}
                </div>
              )}
              <div>
                <h3 className="text-lg font-bold text-white leading-tight">
                  {profile.displayName}
                </h3>
                <p className="text-xs text-white/65">{profile.handle}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-400">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                {autoRefreshMs > 0 ? "LIVE STREAM" : "PAUSED"}
              </span>

              <button
                type="button"
                onClick={() =>
                  void fetchLive(activeQueryRef.current, { silent: false })
                }
                disabled={loading}
                aria-label="Sync count now"
                className="rounded-lg border border-white/15 bg-white/10 p-2 text-white transition-colors hover:bg-white/20 cursor-pointer"
              >
                <RefreshCw
                  className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={() => void toggleFullscreen()}
                aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen display"}
                className="rounded-lg border border-white/15 bg-white/10 p-2 text-white transition-colors hover:bg-white/20 cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Maximize2 className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div className="py-4 text-center space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
              {profile.primaryLabel}
            </p>
            <OdometerNumber value={profile.primaryFormatted} />
            {delta !== 0 && (
              <div className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-400">
                <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                {delta > 0 ? `+${delta.toLocaleString()}` : delta.toLocaleString()}{" "}
                live change
              </div>
            )}
          </div>

          {profile.secondaryStats.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-3 border-t border-white/15 pt-5">
              {profile.secondaryStats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-center"
                >
                  <p className="text-[11px] uppercase tracking-wider text-white/55">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-base font-bold text-white">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/55">
            <span>
              Last synced{" "}
              {new Date(profile.fetchedAt).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              })}
            </span>
            <a
              href={profile.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-white/80 hover:text-white underline underline-offset-2"
            >
              Open Profile
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
