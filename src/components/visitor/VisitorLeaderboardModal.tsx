"use client";

import { useEffect, useState } from "react";
import { Check, Pencil, Trophy, X } from "lucide-react";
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

  const topFive = leaderboard.slice(0, 5);
  const isUserInTopFive = topFive.some((entry) => entry.isCurrentUser);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Top 5 Leaderboard"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeLeaderboard();
      }}
    >
      <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-[var(--border-default)] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-default)] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-[#111111]" aria-hidden="true" />
            <h2 className="text-sm font-bold text-[#111111]">Top 5 Leaderboard</h2>
          </div>
          <button
            type="button"
            onClick={closeLeaderboard}
            aria-label="Close leaderboard"
            className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[#f1f1ef] hover:text-[#111111] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-2">
          {/* Top 5 Rows */}
          {topFive.length === 0 ? (
            <p className="py-6 text-center text-xs text-[var(--text-muted)]">
              Loading rankings...
            </p>
          ) : (
            <div className="space-y-1.5">
              {topFive.map((entry) => (
                <div
                  key={`${entry.rank}-${entry.displayName}`}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                    entry.isCurrentUser
                      ? "border-[#111111] bg-[#fafafa]"
                      : "border-[var(--border-default)] bg-white"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                        entry.rank === 1
                          ? "bg-[#111111] text-white"
                          : "bg-[#f1f1ef] text-[#111111]"
                      }`}
                    >
                      {entry.rank}
                    </span>
                    <span className="truncate text-sm font-semibold text-[#111111]">
                      {entry.displayName}
                    </span>
                  </div>

                  {entry.isCurrentUser && (
                    <span className="shrink-0 rounded-md bg-[#111111] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                      You
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* If Current User is Outside Top 5, Show Their Exact Rank */}
          {profile && !isUserInTopFive && (
            <>
              <div className="py-0.5 text-center text-xs tracking-widest text-[var(--text-muted)]">
                &bull;&bull;&bull;
              </div>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#111111] bg-[#fafafa] px-3.5 py-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-md bg-[#111111] px-1.5 text-xs font-bold text-white">
                    {profile.rank}
                  </span>
                  <span className="truncate text-sm font-semibold text-[#111111]">
                    {profile.displayName}
                  </span>
                </div>
                <span className="shrink-0 rounded-md bg-[#111111] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                  You
                </span>
              </div>
            </>
          )}

          {/* Clean 1-Click Name Edit Bar */}
          {profile && (
            <div className="mt-3 border-t border-[var(--border-default)] pt-3">
              {editing ? (
                <form onSubmit={handleSaveName} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    maxLength={24}
                    autoFocus
                    placeholder="Enter your name"
                    aria-label="Your display name"
                    className="flex-1 rounded-lg border border-[var(--border-strong)] bg-white px-3 py-1.5 text-xs font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={saving}
                    aria-label="Save name"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#111111] text-white hover:bg-[#2a2a2a] cursor-pointer"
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
                    aria-label="Cancel"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-default)] bg-white text-[var(--text-secondary)] hover:text-[#111111] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </form>
              ) : (
                <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                  <span>
                    Your Rank:{" "}
                    <strong className="text-[#111111]">#{profile.rank}</strong> &middot;{" "}
                    <span className="text-[#111111] font-medium">
                      {profile.displayName}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-[#111111] hover:bg-[#f1f1ef] cursor-pointer"
                  >
                    <Pencil className="h-3 w-3" aria-hidden="true" />
                    <span>Edit name</span>
                  </button>
                </div>
              )}
              {errorMsg && (
                <p className="mt-1.5 text-[11px] font-medium text-[#991b1b]">
                  {errorMsg}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
