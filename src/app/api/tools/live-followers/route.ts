import { NextResponse } from "next/server";
import { z } from "zod";
import {
  checkRateLimit,
  getClientIp,
  rateLimitHeaders,
} from "@/lib/security/rate-limiter";
import { parseJsonBody } from "@/lib/security/request-guard";
import { safeFetchWithRedirects } from "@/lib/security/url-validator";

const schema = z.object({
  platform: z.enum(["youtube", "instagram", "tiktok"]),
  query: z.string().trim().min(2, "Enter a username or profile URL.").max(300),
});

interface LiveFollowerProfile {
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

function parseCompactCount(raw: string | undefined | null): number | null {
  if (!raw) return null;
  const cleaned = raw.replace(/,/g, "").trim();
  const match = cleaned.match(/([\d.]+)\s*([KMB])?/i);
  if (!match) return null;
  const num = Number(match[1]);
  if (Number.isNaN(num)) return null;
  const suffix = (match[2] || "").toUpperCase();
  if (suffix === "K") return Math.round(num * 1_000);
  if (suffix === "M") return Math.round(num * 1_000_000);
  if (suffix === "B") return Math.round(num * 1_000_000_000);
  return Math.round(num);
}

function formatNumber(n: number | null): string {
  if (n === null || !Number.isFinite(n)) return "Unavailable";
  return n.toLocaleString("en-US");
}

function extractHandle(
  input: string,
  platform: "youtube" | "instagram" | "tiktok"
): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    try {
      const parsed = new URL(trimmed);
      const segments = parsed.pathname
        .split("/")
        .map((s) => s.trim())
        .filter(Boolean);
      if (segments.length === 0) return null;
      if (platform === "youtube") {
        if (segments[0].startsWith("@")) return segments[0];
        if (segments[0] === "channel" && segments[1]) return segments[1];
        return `@${segments[0].replace(/^@/, "")}`;
      }
      return segments[0].replace(/^@/, "");
    } catch {
      return null;
    }
  }

  const cleaned = trimmed.replace(/^@/, "").replace(/[^a-zA-Z0-9._-]/g, "");
  if (!cleaned) return null;
  if (platform === "youtube") {
    return /^UC[a-zA-Z0-9_-]{20,}$/.test(cleaned) ? cleaned : `@${cleaned}`;
  }
  return cleaned;
}

async function fetchYouTubeLive(query: string): Promise<LiveFollowerProfile> {
  const handle = extractHandle(query, "youtube");
  if (!handle) {
    throw new Error("Please enter a valid YouTube @handle or channel URL.");
  }

  const path = handle.startsWith("UC")
    ? `/channel/${handle}/about`
    : `/${handle}/about`;
  const targetUrl = new URL(`https://www.youtube.com${path}`);

  const res = await safeFetchWithRedirects(
    targetUrl,
    ["youtube.com", "youtu.be"],
    {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
      },
      timeoutMs: 12_000,
    }
  );

  if (!res.ok) {
    throw new Error(
      `Could not find YouTube channel (${res.status}). Check the @handle and try again.`
    );
  }

  const html = await res.text();
  const title =
    html.match(/<meta property="og:title" content="([^"]+)"/)?.[1]?.trim() ??
    handle;
  const avatarUrl = html.match(
    /<meta property="og:image" content="([^"]+)"/
  )?.[1];
  const channelId =
    (handle.startsWith("UC") ? handle : null) ??
    html.match(/"externalId":"(UC[a-zA-Z0-9_-]{20,})"/)?.[1] ??
    html.match(/"channelId":"(UC[a-zA-Z0-9_-]{20,})"/)?.[1] ??
    html.match(/itemprop="identifier" content="(UC[a-zA-Z0-9_-]{20,})"/)?.[1] ??
    null;

  // Try exact live-ticking YouTube subscriber count from SocialCounts API
  let liveSubCount: number | null = null;
  let liveViewCount: number | null = null;
  let liveVideoCount: number | null = null;

  if (channelId) {
    try {
      const scRes = await safeFetchWithRedirects(
        new URL(
          `https://api.socialcounts.org/youtube-live-subscriber-count/${encodeURIComponent(
            channelId
          )}`
        ),
        ["api.socialcounts.org"],
        {
          headers: { Accept: "application/json" },
          timeoutMs: 6_000,
        }
      );
      if (scRes.ok) {
        const scData = (await scRes.json()) as {
          counters?: {
            estimation?: {
              subscriberCount?: number;
              viewCount?: number;
              videoCount?: number;
            };
            api?: {
              subscriberCount?: number;
              viewCount?: number;
              videoCount?: number;
            };
          };
        };
        const est = scData.counters?.estimation;
        const api = scData.counters?.api;
        if (typeof est?.subscriberCount === "number" && est.subscriberCount > 0) {
          liveSubCount = Math.round(est.subscriberCount);
        } else if (
          typeof api?.subscriberCount === "number" &&
          api.subscriberCount > 0
        ) {
          liveSubCount = Math.round(api.subscriberCount);
        }
        if (typeof est?.viewCount === "number" && est.viewCount > 0) {
          liveViewCount = Math.round(est.viewCount);
        }
        if (typeof est?.videoCount === "number" && est.videoCount >= 0) {
          liveVideoCount = Math.round(est.videoCount);
        }
      }
    } catch {
      // Fall back to YouTube HTML /about count below
    }
  }

  const subText =
    html.match(/"subscriberCountText":\{"simpleText":"([^"]+)"\}/)?.[1] ??
    html.match(/"subscriberCountText":"([^"]+)"/)?.[1] ??
    html.match(/([\d.,]+\s*[KMB]?\s*subscribers)/i)?.[1];
  const viewText =
    html.match(/"viewCountText":"([\d,]+\s*views)"/i)?.[1] ??
    html.match(/([\d,]+\s*views)/i)?.[1];
  const videoText =
    html.match(/"videoCountText":"([\d.,]+\s*[KMB]?\s*videos?)"/i)?.[1] ??
    html.match(/([\d,]+\s*videos?)/i)?.[1];

  const count = liveSubCount ?? parseCompactCount(subText);
  if (count === null) {
    throw new Error(
      "Could not read public subscriber count for this YouTube channel."
    );
  }

  return {
    platform: "youtube",
    handle,
    displayName: title,
    avatarUrl,
    primaryLabel: "Subscribers",
    primaryCount: count,
    primaryFormatted: formatNumber(count),
    secondaryStats: [
      ...(liveVideoCount !== null
        ? [{ label: "Videos", value: formatNumber(liveVideoCount) }]
        : videoText
          ? [{ label: "Videos", value: videoText }]
          : []),
      ...(liveViewCount !== null
        ? [{ label: "Total Views", value: formatNumber(liveViewCount) }]
        : viewText
          ? [{ label: "Total Views", value: viewText }]
          : []),
    ],
    profileUrl: `https://www.youtube.com/${handle.startsWith("UC") ? `channel/${handle}` : handle}`,
    fetchedAt: new Date().toISOString(),
  };
}

async function fetchTikTokLive(query: string): Promise<LiveFollowerProfile> {
  const handle = extractHandle(query, "tiktok");
  if (!handle) {
    throw new Error("Please enter a valid TikTok @username or profile URL.");
  }

  const targetUrl = new URL(`https://www.tiktok.com/@${handle}`);
  const res = await safeFetchWithRedirects(targetUrl, ["tiktok.com"], {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9",
    },
    timeoutMs: 12_000,
  });

  if (!res.ok) {
    throw new Error(
      `TikTok returned status ${res.status}. Verify the @username is public.`
    );
  }

  const html = await res.text();
  const rehydrationMatch = html.match(
    /<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/
  );

  if (rehydrationMatch?.[1]) {
    try {
      const json = JSON.parse(rehydrationMatch[1]) as {
        __DEFAULT_SCOPE__?: {
          "webapp.user-detail"?: {
            userInfo?: {
              user?: {
                uniqueId?: string;
                nickname?: string;
                avatarLarger?: string;
              };
              stats?: {
                followerCount?: number;
                followingCount?: number;
                heartCount?: number;
                videoCount?: number;
              };
            };
          };
        };
      };

      const userInfo =
        json.__DEFAULT_SCOPE__?.["webapp.user-detail"]?.userInfo;
      const stats = userInfo?.stats;
      const user = userInfo?.user;

      if (typeof stats?.followerCount === "number") {
        return {
          platform: "tiktok",
          handle: `@${user?.uniqueId || handle}`,
          displayName: user?.nickname || `@${handle}`,
          avatarUrl: user?.avatarLarger,
          primaryLabel: "Followers",
          primaryCount: stats.followerCount,
          primaryFormatted: formatNumber(stats.followerCount),
          secondaryStats: [
            ...(typeof stats.heartCount === "number"
              ? [{ label: "Likes", value: formatNumber(stats.heartCount) }]
              : []),
            ...(typeof stats.followingCount === "number"
              ? [
                  {
                    label: "Following",
                    value: formatNumber(stats.followingCount),
                  },
                ]
              : []),
            ...(typeof stats.videoCount === "number"
              ? [{ label: "Videos", value: formatNumber(stats.videoCount) }]
              : []),
          ],
          profileUrl: `https://www.tiktok.com/@${user?.uniqueId || handle}`,
          fetchedAt: new Date().toISOString(),
        };
      }
    } catch {
      // fall through to regex check
    }
  }

  const followerMatch = html.match(/"followerCount":(\d+)/);
  if (followerMatch?.[1]) {
    const count = Number(followerMatch[1]);
    return {
      platform: "tiktok",
      handle: `@${handle}`,
      displayName: `@${handle}`,
      primaryLabel: "Followers",
      primaryCount: count,
      primaryFormatted: formatNumber(count),
      secondaryStats: [],
      profileUrl: `https://www.tiktok.com/@${handle}`,
      fetchedAt: new Date().toISOString(),
    };
  }

  throw new Error(
    "TikTok did not expose public follower stats for this request (profile may be private or rate-limited)."
  );
}

async function fetchInstagramLive(query: string): Promise<LiveFollowerProfile> {
  const handle = extractHandle(query, "instagram");
  if (!handle) {
    throw new Error("Please enter a valid Instagram @username or profile URL.");
  }

  // Try Instagram public web profile info endpoint first
  const apiUrl = new URL(
    `https://www.instagram.com/api/v1/users/web_profile_info/?username=${encodeURIComponent(
      handle
    )}`
  );
  try {
    const res = await safeFetchWithRedirects(apiUrl, ["instagram.com"], {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "X-IG-App-ID": "936619743392459",
        Accept: "application/json",
      },
      timeoutMs: 10_000,
    });

    if (res.ok) {
      const json = (await res.json()) as {
        data?: {
          user?: {
            username?: string;
            full_name?: string;
            profile_pic_url_hd?: string;
            profile_pic_url?: string;
            edge_followed_by?: { count?: number };
            edge_follow?: { count?: number };
            edge_owner_to_timeline_media?: { count?: number };
          };
        };
      };
      const user = json.data?.user;
      if (typeof user?.edge_followed_by?.count === "number") {
        return {
          platform: "instagram",
          handle: `@${user.username || handle}`,
          displayName: user.full_name || `@${handle}`,
          avatarUrl: user.profile_pic_url_hd || user.profile_pic_url,
          primaryLabel: "Followers",
          primaryCount: user.edge_followed_by.count,
          primaryFormatted: formatNumber(user.edge_followed_by.count),
          secondaryStats: [
            ...(typeof user.edge_follow?.count === "number"
              ? [
                  {
                    label: "Following",
                    value: formatNumber(user.edge_follow.count),
                  },
                ]
              : []),
            ...(typeof user.edge_owner_to_timeline_media?.count === "number"
              ? [
                  {
                    label: "Posts",
                    value: formatNumber(user.edge_owner_to_timeline_media.count),
                  },
                ]
              : []),
          ],
          profileUrl: `https://www.instagram.com/${user.username || handle}/`,
          fetchedAt: new Date().toISOString(),
        };
      }
    }
  } catch {
    // Fall back to public HTML meta tags
  }

  const pageUrl = new URL(`https://www.instagram.com/${handle}/`);
  const htmlRes = await safeFetchWithRedirects(pageUrl, ["instagram.com"], {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9",
    },
    timeoutMs: 10_000,
  });

  if (htmlRes.ok) {
    const html = await htmlRes.text();
    const ogDesc = html.match(
      /<meta property="og:description" content="([^"]+)"/
    )?.[1];
    const ogTitle = html.match(
      /<meta property="og:title" content="([^"]+)"/
    )?.[1];
    const ogImage = html.match(
      /<meta property="og:image" content="([^"]+)"/
    )?.[1];

    if (ogDesc) {
      const followersRaw = ogDesc.match(/([\d.,]+\s*[KMB]?)\s+Followers/i)?.[1];
      const followingRaw = ogDesc.match(/([\d.,]+\s*[KMB]?)\s+Following/i)?.[1];
      const postsRaw = ogDesc.match(/([\d.,]+\s*[KMB]?)\s+Posts/i)?.[1];
      const count = parseCompactCount(followersRaw);
      if (count !== null) {
        return {
          platform: "instagram",
          handle: `@${handle}`,
          displayName: ogTitle?.split("(")[0]?.trim() || `@${handle}`,
          avatarUrl: ogImage,
          primaryLabel: "Followers",
          primaryCount: count,
          primaryFormatted: formatNumber(count),
          secondaryStats: [
            ...(followingRaw
              ? [{ label: "Following", value: followingRaw }]
              : []),
            ...(postsRaw ? [{ label: "Posts", value: postsRaw }] : []),
          ],
          profileUrl: `https://www.instagram.com/${handle}/`,
          fetchedAt: new Date().toISOString(),
        };
      }
    }
  }

  throw new Error(
    "Instagram blocked automated public lookup for this profile. Please try again shortly or verify the username is public."
  );
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`live-followers:${ip}`, 120, 60_000);
  const rlHeaders = rateLimitHeaders(rate);

  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many live counter requests. Please wait a minute." },
      { status: 429, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const parsedBody = await parseJsonBody(request, 4_096);
  if (!parsedBody.ok) return parsedBody.response;

  const validated = schema.safeParse(parsedBody.data);
  if (!validated.success) {
    return NextResponse.json(
      { error: validated.error.issues[0]?.message || "Invalid input." },
      { status: 400, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  try {
    const { platform, query } = validated.data;
    const data =
      platform === "youtube"
        ? await fetchYouTubeLive(query)
        : platform === "tiktok"
          ? await fetchTikTokLive(query)
          : await fetchInstagramLive(query);

    return NextResponse.json(data, {
      headers: { ...rlHeaders, "Cache-Control": "no-store" },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not fetch live follower count.",
      },
      { status: 400, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }
}
