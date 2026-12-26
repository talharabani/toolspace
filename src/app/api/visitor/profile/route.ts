import { NextResponse } from "next/server";
import { z } from "zod";
import { getToolBySlug } from "@/config/tools.registry";
import {
  getOrCreateVisitorId,
  getVisitorCookieConfig,
  getVisitorDashboard,
  recordVisitorToolUse,
  updateVisitorDisplayName,
} from "@/lib/db/visitor-leaderboard";
import {
  checkRateLimit,
  getClientIp,
  rateLimitHeaders,
} from "@/lib/security/rate-limiter";
import { parseJsonBody } from "@/lib/security/request-guard";

const recordUseSchema = z.object({
  toolSlug: z.string().trim().min(1).max(96),
});

const updateNameSchema = z.object({
  displayName: z.string().trim().min(2).max(24),
});

function sanitizePublicProfile(profile: Awaited<ReturnType<typeof getVisitorDashboard>>["profile"]) {
  return {
    displayName: profile.displayName,
    avatarColor: profile.avatarColor,
    totalUses: profile.totalUses,
    uniqueTools: profile.uniqueTools,
    streakDays: profile.streakDays,
    lastToolSlug: profile.lastToolSlug,
    rank: profile.rank,
    totalVisitors: profile.totalVisitors,
    tier: profile.tier,
  };
}

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`visitor-get:${ip}`, 60, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please slow down." },
      { status: 429, headers: rateLimitHeaders(rate) }
    );
  }

  try {
    const { visitorId, signedCookie } = await getOrCreateVisitorId();
    const { profile, leaderboard } = await getVisitorDashboard(visitorId, 20);
    const res = NextResponse.json(
      {
        profile: sanitizePublicProfile(profile),
        leaderboard,
      },
      { headers: { "Cache-Control": "no-store", ...rateLimitHeaders(rate) } }
    );
    if (signedCookie) {
      res.cookies.set(getVisitorCookieConfig(signedCookie));
    }
    return res;
  } catch {
    return NextResponse.json(
      { error: "Could not load visitor profile." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`visitor-use:${ip}`, 40, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please slow down." },
      { status: 429, headers: rateLimitHeaders(rate) }
    );
  }

  const parsed = await parseJsonBody(request, 4096);
  if (!parsed.ok) {
    return parsed.response;
  }

  const body = recordUseSchema.safeParse(parsed.data);
  if (!body.success) {
    return NextResponse.json(
      { error: "Invalid tool slug." },
      { status: 400 }
    );
  }

  const registeredTool = getToolBySlug(body.data.toolSlug);
  if (!registeredTool) {
    return NextResponse.json(
      { error: "Unknown tool slug." },
      { status: 400 }
    );
  }

  try {
    const { visitorId, signedCookie } = await getOrCreateVisitorId();
    const { incremented, profile, leaderboard } = await recordVisitorToolUse(
      visitorId,
      registeredTool.slug
    );
    const res = NextResponse.json(
      {
        incremented,
        profile: sanitizePublicProfile(profile),
        leaderboard,
      },
      { headers: { "Cache-Control": "no-store", ...rateLimitHeaders(rate) } }
    );
    if (signedCookie) {
      res.cookies.set(getVisitorCookieConfig(signedCookie));
    }
    return res;
  } catch {
    return NextResponse.json(
      { error: "Could not record tool usage." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`visitor-name:${ip}`, 20, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please slow down." },
      { status: 429, headers: rateLimitHeaders(rate) }
    );
  }

  const parsed = await parseJsonBody(request, 4096);
  if (!parsed.ok) {
    return parsed.response;
  }

  const body = updateNameSchema.safeParse(parsed.data);
  if (!body.success) {
    return NextResponse.json(
      { error: "Name must be between 2 and 24 characters." },
      { status: 400 }
    );
  }

  try {
    const { visitorId, signedCookie } = await getOrCreateVisitorId();
    const { profile, leaderboard } = await updateVisitorDisplayName(
      visitorId,
      body.data.displayName
    );
    const res = NextResponse.json(
      {
        profile: sanitizePublicProfile(profile),
        leaderboard,
      },
      { headers: { "Cache-Control": "no-store", ...rateLimitHeaders(rate) } }
    );
    if (signedCookie) {
      res.cookies.set(getVisitorCookieConfig(signedCookie));
    }
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not update name." },
      { status: 400 }
    );
  }
}
