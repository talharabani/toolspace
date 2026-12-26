"use client";

import { Trophy } from "lucide-react";
import { useVisitor } from "@/components/visitor/VisitorProvider";

export function VisitorRankPill() {
  const { profile, loading, openLeaderboard } = useVisitor();

  const initial = profile?.displayName?.trim().charAt(0).toUpperCase() || "C";
  const avatarBg = profile?.avatarColor || "#E8A889";

  return (
    <button
      type="button"
      onClick={openLeaderboard}
      aria-label="Open your OmniTools rank and leaderboard"
      className="group inline-flex h-9 items-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] pl-1.5 pr-2.5 text-xs font-semibold text-[var(--text-primary)] shadow-2xs transition-all hover:border-[#111111] hover:bg-[#faf7f3] cursor-pointer"
    >
      <span
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white shadow-2xs"
        style={{ backgroundColor: avatarBg }}
      >
        {initial}
      </span>

      {loading || !profile ? (
        <span className="inline-flex items-center gap-1 text-[var(--text-secondary)]">
          <Trophy className="h-3 w-3 text-[#C89B7B]" aria-hidden="true" />
          <span>Rank</span>
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5">
          <span className="font-bold text-[#111111]">#{profile.rank}</span>
          <span className="hidden xl:inline text-[var(--text-muted)] font-normal">
            &middot; {profile.totalUses} {profile.totalUses === 1 ? "use" : "uses"}
          </span>
        </span>
      )}
    </button>
  );
}
