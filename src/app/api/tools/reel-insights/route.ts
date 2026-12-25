import { NextResponse } from "next/server";
import { z } from "zod";
import {
  attachReelSessionCookie,
  ensureReelTables,
  getOrCreateReelSessionId,
  getPgPool,
  getReadOnlyReelSessionId,
  isDatabaseConfigured,
} from "@/lib/db/postgres";
import {
  checkRateLimit,
  getClientIp,
  rateLimitHeaders,
} from "@/lib/security/rate-limiter";
import { parseJsonBody } from "@/lib/security/request-guard";
import { decryptToken } from "@/lib/security/token-crypto";

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`reel-insights:${ip}`, 20, 60_000);
  const rlHeaders = rateLimitHeaders(rate);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded." },
      { status: 429, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { videos: [], snapshots: [], dbConfigured: false },
      { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const sessionId = await getReadOnlyReelSessionId();
  if (!sessionId) {
    return NextResponse.json(
      { videos: [], snapshots: [], dbConfigured: true },
      { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  await ensureReelTables();
  const pool = getPgPool();
  const { searchParams } = new URL(request.url);
  const platform = searchParams.get("platform");

  // Always return saved snapshots for comparison
  const snapRes = await pool.query(
    `SELECT id, platform, media_id, url, title, views, likes, comments, shares, reach, saves, avg_watch_time_ms, source, captured_at
     FROM reel_video_snapshots
     WHERE session_id = $1
     ORDER BY captured_at DESC
     LIMIT 20`,
    [sessionId]
  );

  if (platform !== "instagram" && platform !== "tiktok") {
    return NextResponse.json(
      { videos: [], snapshots: snapRes.rows, dbConfigured: true },
      { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const connRes = await pool.query(
    `SELECT account_id, encrypted_access_token
     FROM reel_oauth_connections
     WHERE session_id = $1 AND platform = $2 AND status = 'active'
     ORDER BY updated_at DESC
     LIMIT 1`,
    [sessionId, platform]
  );

  if (connRes.rows.length === 0) {
    return NextResponse.json(
      { error: `No active ${platform} connection found.`, snapshots: snapRes.rows },
      { status: 404, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const accessToken = decryptToken(
    connRes.rows[0].encrypted_access_token as string
  );
  const accountId = connRes.rows[0].account_id as string;

  try {
    if (platform === "instagram") {
      const mediaUrl = new URL(
        `https://graph.facebook.com/v21.0/${encodeURIComponent(accountId)}/media`
      );
      mediaUrl.searchParams.set(
        "fields",
        "id,caption,media_type,thumbnail_url,permalink,timestamp,like_count,comments_count"
      );
      mediaUrl.searchParams.set("limit", "10");
      mediaUrl.searchParams.set("access_token", accessToken);

      const mediaRes = await fetch(mediaUrl.toString(), {
        signal: AbortSignal.timeout(10_000),
      });
      if (!mediaRes.ok) {
        return NextResponse.json(
          { error: "Failed to load Instagram media from Graph API.", snapshots: snapRes.rows },
          { status: 502, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
        );
      }

      const mediaJson = (await mediaRes.json()) as {
        data?: Array<{
          id: string;
          caption?: string;
          media_type?: string;
          thumbnail_url?: string;
          permalink?: string;
          timestamp?: string;
          like_count?: number;
          comments_count?: number;
        }>;
      };

      const videos = await Promise.all(
        (mediaJson.data ?? []).map(async (item) => {
          let plays: number | null = null;
          let reach: number | null = null;
          let saved: number | null = null;
          let shares: number | null = null;
          let avgWatchTimeSec: number | null = null;

          try {
            const insUrl = new URL(
              `https://graph.facebook.com/v21.0/${encodeURIComponent(item.id)}/insights`
            );
            insUrl.searchParams.set(
              "metric",
              "plays,reach,saved,shares,ig_reels_avg_watch_time"
            );
            insUrl.searchParams.set("access_token", accessToken);
            const insRes = await fetch(insUrl.toString(), {
              signal: AbortSignal.timeout(6_000),
            });
            if (insRes.ok) {
              const insJson = (await insRes.json()) as {
                data?: Array<{ name: string; values?: Array<{ value: number }> }>;
              };
              for (const m of insJson.data ?? []) {
                const v = m.values?.[0]?.value;
                if (typeof v !== "number") continue;
                if (m.name === "plays") plays = v;
                if (m.name === "reach") reach = v;
                if (m.name === "saved") saved = v;
                if (m.name === "shares") shares = v;
                if (m.name === "ig_reels_avg_watch_time") {
                  avgWatchTimeSec = Number((v / 1000).toFixed(1));
                }
              }
            }
          } catch {
            // Keep unavailable metrics as null
          }

          return {
            id: item.id,
            platform: "instagram" as const,
            title: item.caption?.slice(0, 80) || "Instagram Reel",
            caption: item.caption || "",
            url: item.permalink || "",
            thumbnailUrl: item.thumbnail_url || null,
            publishedAt: item.timestamp || null,
            views: plays,
            likes: typeof item.like_count === "number" ? item.like_count : null,
            comments:
              typeof item.comments_count === "number" ? item.comments_count : null,
            shares,
            reach,
            saves: saved,
            avgWatchTimeSec,
          };
        })
      );

      return NextResponse.json(
        { videos, snapshots: snapRes.rows, dbConfigured: true },
        { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
      );
    }

    // TikTok official Display API /v2/video/list/
    const ttRes = await fetch(
      "https://open.tiktokapis.com/v2/video/list/?fields=id,title,cover_image_url,share_url,create_time,duration,view_count,like_count,comment_count,share_count",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ max_count: 10 }),
        signal: AbortSignal.timeout(10_000),
      }
    );

    if (!ttRes.ok) {
      return NextResponse.json(
        { error: "Failed to load TikTok videos from Display API.", snapshots: snapRes.rows },
        { status: 502, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
      );
    }

    const ttJson = (await ttRes.json()) as {
      data?: {
        videos?: Array<{
          id: string;
          title?: string;
          cover_image_url?: string;
          share_url?: string;
          create_time?: number;
          duration?: number;
          view_count?: number;
          like_count?: number;
          comment_count?: number;
          share_count?: number;
        }>;
      };
    };

    const videos = (ttJson.data?.videos ?? []).map((v) => ({
      id: v.id,
      platform: "tiktok" as const,
      title: v.title || "TikTok Video",
      caption: v.title || "",
      url: v.share_url || "",
      thumbnailUrl: v.cover_image_url || null,
      publishedAt: v.create_time
        ? new Date(v.create_time * 1000).toISOString()
        : null,
      views: typeof v.view_count === "number" ? v.view_count : null,
      likes: typeof v.like_count === "number" ? v.like_count : null,
      comments: typeof v.comment_count === "number" ? v.comment_count : null,
      shares: typeof v.share_count === "number" ? v.share_count : null,
      reach: null,
      saves: null,
      avgWatchTimeSec: null,
      durationSec: typeof v.duration === "number" ? v.duration : null,
    }));

    return NextResponse.json(
      { videos, snapshots: snapRes.rows, dbConfigured: true },
      { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Error communicating with platform API.", snapshots: snapRes.rows },
      { status: 502, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }
}

const snapshotSchema = z.object({
  platform: z.enum(["tiktok", "instagram", "facebook"]),
  mediaId: z.string().max(128).optional(),
  url: z.string().max(2048).optional(),
  title: z.string().max(300).optional(),
  views: z.number().int().nonnegative().nullable(),
  likes: z.number().int().nonnegative().nullable(),
  comments: z.number().int().nonnegative().nullable(),
  shares: z.number().int().nonnegative().nullable(),
  reach: z.number().int().nonnegative().nullable(),
  saves: z.number().int().nonnegative().nullable(),
  avgWatchTimeSec: z.number().nonnegative().nullable(),
  source: z.enum(["oauth", "manual", "ocr"]),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`reel-snap:${ip}`, 20, 60_000);
  const rlHeaders = rateLimitHeaders(rate);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded." },
      { status: 429, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { saved: false, reason: "Database not configured; snapshot kept in browser session." },
      { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const parsedBody = await parseJsonBody(request, 8_192);
  if (!parsedBody.ok) return parsedBody.response;
  const validated = snapshotSchema.safeParse(parsedBody.data);
  if (!validated.success) {
    return NextResponse.json(
      { error: "Invalid snapshot payload." },
      { status: 400, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  await ensureReelTables();
  const { sessionId, isNew } = await getOrCreateReelSessionId();
  const d = validated.data;
  const pool = getPgPool();

  const inserted = await pool.query(
    `INSERT INTO reel_video_snapshots
      (session_id, platform, media_id, url, title, views, likes, comments, shares, reach, saves, avg_watch_time_ms, source)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
     RETURNING id, captured_at`,
    [
      sessionId,
      d.platform,
      d.mediaId ?? null,
      d.url ?? null,
      d.title ?? null,
      d.views,
      d.likes,
      d.comments,
      d.shares,
      d.reach,
      d.saves,
      d.avgWatchTimeSec !== null ? Math.round(d.avgWatchTimeSec * 1000) : null,
      d.source,
    ]
  );

  const res = NextResponse.json(
    { saved: true, snapshot: inserted.rows[0] },
    { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
  );
  if (isNew) {
    attachReelSessionCookie(res.headers, sessionId);
  }
  return res;
}
