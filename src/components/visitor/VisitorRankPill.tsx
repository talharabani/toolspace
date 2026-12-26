"use client";

import { Trophy } from "lucide-react";
import { useVisitor } from "@/components/visitor/VisitorProvider";

export function VisitorRankPill() {
  const { profile, loading, openLeaderboard } = useVisitor();

  return (
    <button
      type="button"
      onClick={openLeaderboard}
      aria-label="View Top 5 Leaderboard and Your Rank"
      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[#111111] transition-colors hover:border-[#111111] hover:bg-[#f5f5f3] cursor-pointer"
    >
      <Trophy className="h-3.5 w-3.5 text-[#111111]" aria-hidden="true" />
      <span>{loading || !profile ? "Rank" : `#${profile.rank}`}</span>
    </button>
  );
}
