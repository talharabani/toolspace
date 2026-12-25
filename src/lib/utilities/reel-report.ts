export type ReelPlatform = "tiktok" | "instagram" | "facebook";

export interface ReelMetricsInput {
  id: string;
  platform: ReelPlatform;
  title?: string;
  url?: string;
  caption?: string;
  hashtagsCount?: number;
  postedHourUtc?: number;
  views: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  reach: number | null;
  saves: number | null;
  avgWatchTimeSec: number | null;
  durationSec: number | null;
  trafficSources?: Record<string, number> | null;
}

export interface ComputedRate {
  label: string;
  formula: string;
  valuePct: number | null;
  unavailableReason?: string;
}

export interface WeakAreaFinding {
  area: "Hook" | "Retention" | "Caption" | "Hashtags" | "CTA" | "Posting Time" | "Shareability";
  status: "weak" | "healthy" | "insufficient_data";
  evidence: string;
  fixes: string[];
}

export interface ReelImprovementReport {
  rates: {
    engagementRate: ComputedRate;
    shareRate: ComputedRate;
    saveRate: ComputedRate;
    commentRate: ComputedRate;
  };
  comparisonVsRecent: {
    comparedCount: number;
    viewsDeltaPct: number | null;
    engagementDeltaPct: number | null;
    summary: string;
  };
  findings: WeakAreaFinding[];
}

function roundPct(val: number): number {
  return Number(val.toFixed(2));
}

export function computeEngagementPct(m: ReelMetricsInput): number | null {
  if (m.views === null || m.views <= 0) return null;
  const totalInteractions =
    (m.likes ?? 0) + (m.comments ?? 0) + (m.shares ?? 0) + (m.saves ?? 0);
  if (
    m.likes === null &&
    m.comments === null &&
    m.shares === null &&
    m.saves === null
  ) {
    return null;
  }
  return roundPct((totalInteractions / m.views) * 100);
}

export function buildReelImprovementReport(
  current: ReelMetricsInput,
  recentVideos: ReelMetricsInput[]
): ReelImprovementReport {
  const views = current.views;

  const engagementPct = computeEngagementPct(current);
  const engagementRate: ComputedRate = {
    label: "Engagement Rate",
    formula: "((Likes + Comments + Shares + Saves) / Views) × 100",
    valuePct: engagementPct,
    unavailableReason:
      engagementPct === null
        ? "Requires Views and at least one interaction metric (Likes/Comments/Shares/Saves)."
        : undefined,
  };

  const shareRate: ComputedRate = {
    label: "Share Rate",
    formula: "(Shares / Views) × 100",
    valuePct:
      views && views > 0 && current.shares !== null
        ? roundPct((current.shares / views) * 100)
        : null,
    unavailableReason:
      views === null || current.shares === null
        ? "Requires both Views and Shares count."
        : undefined,
  };

  const saveRate: ComputedRate = {
    label: "Save Rate",
    formula: "(Saves / Views) × 100",
    valuePct:
      views && views > 0 && current.saves !== null
        ? roundPct((current.saves / views) * 100)
        : null,
    unavailableReason:
      views === null || current.saves === null
        ? "Requires both Views and Saves count (Instagram Insights / manual entry)."
        : undefined,
  };

  const commentRate: ComputedRate = {
    label: "Comment Rate",
    formula: "(Comments / Views) × 100",
    valuePct:
      views && views > 0 && current.comments !== null
        ? roundPct((current.comments / views) * 100)
        : null,
    unavailableReason:
      views === null || current.comments === null
        ? "Requires both Views and Comments count."
        : undefined,
  };

  // Comparison against user's own recent videos
  const comparable = recentVideos.filter(
    (v) => v.id !== current.id && v.views !== null && v.views > 0
  );
  let viewsDeltaPct: number | null = null;
  let engagementDeltaPct: number | null = null;
  let summary = "No recent videos saved yet for comparison.";

  if (comparable.length > 0 && views !== null && views > 0) {
    const avgViews =
      comparable.reduce((s, v) => s + (v.views ?? 0), 0) / comparable.length;
    if (avgViews > 0) {
      viewsDeltaPct = roundPct(((views - avgViews) / avgViews) * 100);
    }

    const engValues = comparable
      .map(computeEngagementPct)
      .filter((x): x is number => x !== null);
    if (engValues.length > 0 && engagementPct !== null) {
      const avgEng = engValues.reduce((s, x) => s + x, 0) / engValues.length;
      if (avgEng > 0) {
        engagementDeltaPct = roundPct(engagementPct - avgEng);
      }
    }

    summary = `Compared against ${comparable.length} of your recent video${
      comparable.length === 1 ? "" : "s"
    }: views are ${
      viewsDeltaPct !== null
        ? `${viewsDeltaPct >= 0 ? "+" : ""}${viewsDeltaPct}% vs. your average`
        : "not comparable"
    }.`;
  }

  const findings: WeakAreaFinding[] = [];

  // 1. Retention — ONLY judge when avgWatchTimeSec and durationSec actually exist
  if (
    current.avgWatchTimeSec !== null &&
    current.durationSec !== null &&
    current.durationSec > 0
  ) {
    const retentionPct = roundPct(
      (current.avgWatchTimeSec / current.durationSec) * 100
    );
    if (retentionPct < 45) {
      findings.push({
        area: "Retention",
        status: "weak",
        evidence: `Average watch time is ${current.avgWatchTimeSec}s on a ${current.durationSec}s video (${retentionPct}% retention).`,
        fixes: [
          "Cut slow intro pauses—start directly on motion or the core outcome in frame 1.",
          "Add a visual pattern change (angle cut, b-roll, or on-screen text) every 2–3 seconds.",
          "Trim filler segments in the middle where viewers typically drop off.",
        ],
      });
    } else {
      findings.push({
        area: "Retention",
        status: "healthy",
        evidence: `Average watch time is ${current.avgWatchTimeSec}s / ${current.durationSec}s (${retentionPct}% retention).`,
        fixes: ["Maintain this pacing and test a stronger payoff in the final 3 seconds."],
      });
    }
  } else {
    findings.push({
      area: "Retention",
      status: "insufficient_data",
      evidence:
        "Not evaluated: average watch time and video duration were not provided.",
      fixes: [
        "Connect Creator OAuth or enter Avg Watch Time + Duration manually to evaluate retention.",
      ],
    });
  }

  // 2. Hook & Reach vs Views
  if (current.reach !== null && views !== null && current.reach > 0) {
    const replayRatio = roundPct(views / current.reach);
    if (replayRatio < 1.05 && viewsDeltaPct !== null && viewsDeltaPct < -15) {
      findings.push({
        area: "Hook",
        status: "weak",
        evidence: `Views/Reach ratio is ${replayRatio}x and views are ${viewsDeltaPct}% below your recent average.`,
        fixes: [
          "Put a clear curiosity or value hook in on-screen text during the first 1.5 seconds.",
          "Show the end result first before explaining the steps.",
          "Keep the opening frame high-contrast with legible mobile captions.",
        ],
      });
    }
  }

  // 3. CTA & Comment Rate
  if (commentRate.valuePct !== null && commentRate.valuePct < 0.4) {
    findings.push({
      area: "CTA",
      status: "weak",
      evidence: `Comment rate is ${commentRate.valuePct}% (${current.comments} comments on ${views} views).`,
      fixes: [
        "Ask one specific, easy-to-answer question in the caption or final 2 seconds.",
        "Use a keyword comment CTA (e.g., 'Comment GUIDE') paired with Instagram Auto DM.",
        "Pin the first prompt comment right after publishing to spark replies.",
      ],
    });
  }

  // 4. Shareability
  if (shareRate.valuePct !== null && shareRate.valuePct < 0.35) {
    findings.push({
      area: "Shareability",
      status: "weak",
      evidence: `Share rate is ${shareRate.valuePct}% (${current.shares} shares on ${views} views).`,
      fixes: [
        "Frame the takeaway as a checklist, warning, or 'send this to a friend who...'",
        "Keep key steps scannable with numbered on-screen overlays.",
      ],
    });
  }

  // 5. Caption & Hashtags (only if user provided caption/hashtags info)
  if (current.caption !== undefined) {
    const capLen = current.caption.trim().length;
    if (capLen < 25) {
      findings.push({
        area: "Caption",
        status: "weak",
        evidence: `Caption is only ${capLen} characters, giving search and viewers little context.`,
        fixes: [
          "Write a 1–2 line hook summary with searchable niche keywords.",
          "Include a clear call-to-action at the end of the caption.",
        ],
      });
    }
  }

  if (current.hashtagsCount !== undefined && (current.hashtagsCount === 0 || current.hashtagsCount > 12)) {
    findings.push({
      area: "Hashtags",
      status: "weak",
      evidence: `Used ${current.hashtagsCount} hashtags (recommended: 3–6 specific niche tags).`,
      fixes: [
        "Use 3–6 tightly relevant topic hashtags instead of 0 or 15+ generic tags.",
      ],
    });
  }

  return {
    rates: {
      engagementRate,
      shareRate,
      saveRate,
      commentRate,
    },
    comparisonVsRecent: {
      comparedCount: comparable.length,
      viewsDeltaPct,
      engagementDeltaPct,
      summary,
    },
    findings,
  };
}
