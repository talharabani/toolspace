"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { LeaderboardEntry, VisitorTierInfo } from "@/lib/db/visitor-leaderboard";
import { VisitorLeaderboardModal } from "@/components/visitor/VisitorLeaderboardModal";

export interface PublicVisitorProfile {
  displayName: string;
  avatarColor: string;
  totalUses: number;
  uniqueTools: number;
  streakDays: number;
  lastToolSlug: string | null;
  rank: number;
  totalVisitors: number;
  tier: VisitorTierInfo;
}

interface VisitorContextValue {
  profile: PublicVisitorProfile | null;
  leaderboard: LeaderboardEntry[];
  loading: boolean;
  isOpen: boolean;
  openLeaderboard: () => void;
  closeLeaderboard: () => void;
  refreshDashboard: () => Promise<void>;
  recordToolUse: (toolSlug: string) => Promise<void>;
  updateDisplayName: (name: string) => Promise<{ ok: boolean; error?: string }>;
}

const VisitorContext = createContext<VisitorContextValue | null>(null);

export function VisitorProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<PublicVisitorProfile | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);

  const refreshDashboard = useCallback(async () => {
    try {
      const res = await fetch("/api/visitor/profile", {
        method: "GET",
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.profile) setProfile(data.profile);
      if (Array.isArray(data.leaderboard)) setLeaderboard(data.leaderboard);
    } catch {
      // Non-blocking
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshDashboard();
    const onAccepted = () => {
      void refreshDashboard();
    };
    window.addEventListener("omnitools:cookie-accepted", onAccepted);
    return () => window.removeEventListener("omnitools:cookie-accepted", onAccepted);
  }, [refreshDashboard]);

  const recordToolUse = useCallback(async (toolSlug: string) => {
    try {
      const res = await fetch("/api/visitor/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toolSlug }),
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.profile) setProfile(data.profile);
      if (Array.isArray(data.leaderboard)) setLeaderboard(data.leaderboard);
    } catch {
      // Non-blocking
    }
  }, []);

  const updateDisplayName = useCallback(async (displayName: string) => {
    try {
      const res = await fetch("/api/visitor/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || "Could not update name." };
      }
      if (data.profile) setProfile(data.profile);
      if (Array.isArray(data.leaderboard)) setLeaderboard(data.leaderboard);
      return { ok: true };
    } catch {
      return { ok: false, error: "Network error. Please try again." };
    }
  }, []);

  const openLeaderboard = useCallback(() => {
    setIsOpen(true);
    void refreshDashboard();
  }, [refreshDashboard]);

  const closeLeaderboard = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <VisitorContext.Provider
      value={{
        profile,
        leaderboard,
        loading,
        isOpen,
        openLeaderboard,
        closeLeaderboard,
        refreshDashboard,
        recordToolUse,
        updateDisplayName,
      }}
    >
      {children}
      <VisitorLeaderboardModal />
    </VisitorContext.Provider>
  );
}

export function useVisitor() {
  const ctx = useContext(VisitorContext);
  if (!ctx) {
    throw new Error("useVisitor must be used inside VisitorProvider");
  }
  return ctx;
}
