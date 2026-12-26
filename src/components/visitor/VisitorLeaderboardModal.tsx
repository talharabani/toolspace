"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Check,
  Flame,
  Pencil,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import { useVisitor } from "@/components/visitor/VisitorProvider";

export function VisitorLeaderboardModal() {
  const {
    profile,
    leaderboard,
    isOpen,
    closeLeaderboard,
    updateDisplayName,
  } = useVisitor();

  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (profile?.displayName) {
      setDraftName(profile.displayName);
    }
  }, [profile?.displayName]);

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLeaderboard();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, closeLeaderboard]);

  if (!isOpen) return null;

  async function handleSaveName(e: React.FormEvent) {
    e.preventDefault();
    if (!draftName.trim()) return;
    setSaving(true);
    setErrorMsg(null);
    const res = await updateDisplayName(draftName.trim());
    setSaving(false);
    if (!res.ok) {
      setErrorMsg(res.error || "Could not update name.");
      return;
    }
    setEditing(false);
  }

  const nextUses = profile?.tier.nextTierUses;
  const currentMin = profile?.tier.minUses ?? 0;
  const progressPct =
    profile && nextUses
      ? Math.min(
          100,
          Math.max(
            6,
            Math.round(((profile.totalUses - currentMin) / (nextUses - currentMin)) * 100)
          )
        )
      : 100;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Your OmniTools Rank and Global Leaderboard"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeLeaderboard();
      }}
    >
      <div className="relative flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-[var(--border-default)] bg-white shadow-2xl">
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-[var(--border-default)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#111111] text-white">
              <Trophy className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-[#111111]">
                Creator Rank &amp; Leaderboard
              </h2>
              <p className="text-[11px] text-[var(--text-muted)]">
                Instant profile &middot; No login or signup required
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeLeaderboard}
            aria-label="Close leaderboard"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[#f1f1ef] hover:text-[#111111] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Personal Instant Profile Card */}
          {profile && (
            <div className="rounded-2xl border border-[#e9dfd3] bg-gradient-to-br from-[#faf6f1] via-[#f7efe6] to-[#f2e5d7] p-4 shadow-2xs">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-base font-extrabold text-white shadow-sm"
                    style={{ backgroundColor: profile.avatarColor }}
                  >
                    {profile.displayName.charAt(0).toUpperCase()}
                  </span>

                  <div className="min-w-0">
                    {editing ? (
                      <form onSubmit={handleSaveName} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={draftName}
                          onChange={(e) => setDraftName(e.target.value)}
                          maxLength={24}
                          autoFocus
                          aria-label="Nickname"
                          className="w-36 rounded-lg border border-[var(--border-strong)] bg-white px-2.5 py-1 text-xs font-semibold text-[#111111] focus:border-[#111111] focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={saving}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#111111] text-white hover:bg-[#2a2a2a] cursor-pointer"
                          aria-label="Save nickname"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(false);
                            setDraftName(profile.displayName);
                            setErrorMsg(null);
                          }}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-default)] bg-white text-[var(--text-secondary)] hover:text-[#111111] cursor-pointer"
                          aria-label="Cancel editing"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-bold text-[#111111]">
                          {profile.displayName}
                        </span>
                        <button
                          type="button"
                          onClick={() => setEditing(true)}
                          title="Customize your nickname"
                          aria-label="Customize your nickname"
                          className="rounded-md p-1 text-[var(--text-muted)] transition-colors hover:bg-white/80 hover:text-[#111111] cursor-pointer"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                      </div>
                    )}

                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[var(--text-secondary)]">
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 font-semibold text-[#111111]">
                        <Award className="h-3 w-3 text-[#C89B7B]" aria-hidden="true" />
                        {profile.tier.name}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Flame className="h-3 w-3 text-[#D98E6C]" aria-hidden="true" />
                        {profile.streakDays}d streak
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Your Rank
                  </div>
                  <div className="text-2xl font-black tracking-tight text-[#111111]">
                    #{profile.rank}
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    of {profile.totalVisitors}
                  </div>
                </div>
              </div>

              {errorMsg && (
                <p className="mt-2 text-[11px] font-medium text-[#991b1b]">
                  {errorMsg}
                </p>
              )}

              {/* Stats Row */}
              <div className="mt-4 grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-white/85 px-3 py-2 text-center">
                  <div className="text-base font-extrabold text-[#111111]">
                    {profile.totalUses}
                  </div>
                  <div className="text-[10px] font-medium text-[var(--text-muted)]">
                    Tools Used
                  </div>
                </div>
                <div className="rounded-xl bg-white/85 px-3 py-2 text-center">
                  <div className="text-base font-extrabold text-[#111111]">
                    {profile.uniqueTools}
                  </div>
                  <div className="text-[10px] font-medium text-[var(--text-muted)]">
                    Unique Tools
                  </div>
                </div>
                <div className="rounded-xl bg-white/85 px-3 py-2 text-center">
                  <div className="text-base font-extrabold text-[#111111]">
                    #{profile.rank}
                  </div>
                  <div className="text-[10px] font-medium text-[var(--text-muted)]">
                    Global Spot
                  </div>
                </div>
              </div>

              {/* Tier Progress */}
              <div className="mt-3.5 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[#111111]">
                    {profile.tier.nextTierName
                      ? `${Math.max(0, (nextUses ?? 0) - profile.totalUses)} more uses to ${profile.tier.nextTierName}`
                      : "Top Tier Unlocked!"}
                  </span>
                  <span className="text-[var(--text-muted)]">{progressPct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/90">
                  <div
                    className="h-full rounded-full bg-[#111111] transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Global Top Creators Leaderboard */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Top Creators on OmniTools
              </h3>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-muted)]">
                <Sparkles className="h-3 w-3 text-[#C89B7B]" aria-hidden="true" />
                Live rankings
              </span>
            </div>

            {leaderboard.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border-default)] bg-[#fafafa] p-6 text-center text-xs text-[var(--text-muted)]">
                Use any tool to appear on the live leaderboard!
              </div>
            ) : (
              <div className="space-y-1.5">
                {leaderboard.map((entry) => {
                  const medalBg =
                    entry.rank === 1
                      ? "bg-[#111111] text-white"
                      : entry.rank === 2
                        ? "bg-[#C89B7B] text-white"
                        : entry.rank === 3
                          ? "bg-[#E8A889] text-[#111111]"
                          : "bg-[#f1f1ef] text-[var(--text-secondary)]";

                  return (
                    <div
                      key={`${entry.rank}-${entry.displayName}`}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition-colors ${
                        entry.isCurrentUser
                          ? "border-[#111111] bg-[#faf6f1]"
                          : "border-[var(--border-default)] bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${medalBg}`}
                        >
                          {entry.rank}
                        </span>
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                          style={{ backgroundColor: entry.avatarColor }}
                        >
                          {entry.displayName.charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-xs font-bold text-[#111111]">
                              {entry.displayName}
                            </span>
                            {entry.isCurrentUser && (
                              <span className="rounded bg-[#111111] px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                                You
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-[var(--text-muted)]">
                            {entry.tierName} &middot; {entry.uniqueTools} tools
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-xs font-extrabold text-[#111111]">
                          {entry.totalUses}
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)]">
                          {entry.totalUses === 1 ? "use" : "uses"}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer CTA */}
        <div className="flex items-center justify-between border-t border-[var(--border-default)] bg-[#fafafa] px-5 py-3.5">
          <span className="text-[11px] text-[var(--text-muted)]">
            Every tool you open boosts your rank
          </span>
          <Link
            href="/tools"
            onClick={closeLeaderboard}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#111111] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2a2a2a]"
          >
            <span>Explore Tools</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
