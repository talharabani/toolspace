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
  query: z.string().trim().min(2, "Enter a YouTube handle or channel URL.").max(300),
});

function parseCompactNumber(raw: string | undefined | null): number | null {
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

function normalizeChannelAboutUrl(input: string): URL | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    try {
      const parsed = new URL(trimmed);
      const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
      if (host !== "youtube.com" && host !== "m.youtube.com") return null;
      if (parsed.username || parsed.password) return null;
      const cleanPath = parsed.pathname.replace(/\/+$/, "");
      if (!cleanPath || cleanPath === "/") return null;
      const aboutPath = cleanPath.endsWith("/about")
        ? cleanPath
        : `${cleanPath}/about`;
      return new URL(`https://www.youtube.com${aboutPath}`);
    } catch {
      return null;
    }
  }

  // Handle @username or plain username or UC... channel ID
  const cleanHandle = trimmed.replace(/^@/, "").replace(/[^a-zA-Z0-9._-]/g, "");
  if (!cleanHandle) return null;

  if (/^UC[a-zA-Z0-9_-]{20,}$/.test(trimmed)) {
    return new URL(`https://www.youtube.com/channel/${trimmed}/about`);
  }

  return new URL(`https://www.youtube.com/@${cleanHandle}/about`);
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function extractRecentVideosFromRss(xml: string) {
  const entries: Array<{
    videoId: string;
    title: string;
    publishedAt: string;
    views: number;
    url: string;
  }> = [];

  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  let match: RegExpExecArray | null;
  let guard = 0;

  while ((match = entryRegex.exec(xml)) !== null && guard < 15) {
    guard++;
    const block = match[1];
    const videoId = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1]?.trim();
    const title = block.match(/<title>([^<]+)<\/title>/)?.[1]?.trim();
    const publishedAt = block.match(/<published>([^<]+)<\/published>/)?.[1]?.trim();
    const viewsRaw = block.match(/views="(\d+)"/)?.[1];

    if (videoId && title) {
      entries.push({
        videoId,
        title: decodeXmlEntities(title),
        publishedAt: publishedAt || "",
        views: viewsRaw ? Number(viewsRaw) : 0,
        url: `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`,
      });
    }
  }

  return entries;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`youtube-channel:${ip}`, 20, 60_000);
  const rlHeaders = rateLimitHeaders(rate);

  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute." },
      { status: 429, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const parsedBody = await parseJsonBody(request, 4_096);
  if (!parsedBody.ok) return parsedBody.response;

  const validated = schema.safeParse(parsedBody.data);
  if (!validated.success) {
    return NextResponse.json(
      { error: validated.error.issues[0]?.message || "Invalid channel query." },
      { status: 400, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const aboutUrl = normalizeChannelAboutUrl(validated.data.query);
  if (!aboutUrl) {
    return NextResponse.json(
      {
        error:
          "Please enter a valid YouTube channel URL (youtube.com/@handle) or @username.",
      },
      { status: 400, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  try {
    const res = await safeFetchWithRedirects(aboutUrl, ["youtube.com", "youtu.be"], {
      timeoutMs: 10_000,
      headers: {
        "Accept-Language": "en-US,en;q=0.9",
      },
    });

    if (!res.ok) {
      return NextResponse.json(
        {
          error:
            res.status === 404
              ? "YouTube channel not found. Check the handle or URL."
              : "Could not load channel page from YouTube right now.",
        },
        { status: 404, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
      );
    }

    const html = await res.text();

    const channelId =
      html.match(/"externalId":"(UC[a-zA-Z0-9_-]{20,})"/)?.[1] ??
      html.match(/channel_id=(UC[a-zA-Z0-9_-]{20,})/)?.[1] ??
      null;

    const channelName =
      html.match(/<meta property="og:title" content="([^"]+)"/)?.[1] ??
      html.match(/"channelMetadataRenderer":\{[^}]*"title":"([^"]+)"/)?.[1] ??
      null;

    if (!channelId && !channelName) {
      return NextResponse.json(
        { error: "Channel not found or temporarily unavailable from YouTube." },
        { status: 404, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
      );
    }

    const avatarUrl =
      html.match(/<meta property="og:image" content="([^"]+)"/)?.[1] ?? undefined;
    const handle =
      html.match(/"vanityChannelUrl":"https?:\/\/www\.youtube\.com\/(@[^"]+)"/)?.[1] ??
      (aboutUrl.pathname.startsWith("/@")
        ? aboutUrl.pathname.split("/")[1]
        : undefined);

    const subscriberText =
      html.match(/"subscriberCountText":"([^"]+)"/)?.[1] ??
      html.match(/([\d.,]+[KMB]?\s+subscribers)/i)?.[1] ??
      null;
    const videoCountText =
      html.match(/"videoCountText":"([^"]+)"/)?.[1] ??
      html.match(/([\d.,]+[KMB]?\s+videos?)/i)?.[1] ??
      null;
    const totalViewsText =
      html.match(/"viewCountText":"([^"]+)"/)?.[1] ??
      html.match(/([\d,]+)\s+views/)?.[0] ??
      null;
    const joinedDateText =
      html.match(/"joinedDateText":\{"content":"Joined ([^"]+)"/)?.[1] ??
      html.match(/Joined ([A-Za-z]+\s+\d+,\s+\d{4})/)?.[1] ??
      null;

    const subscriberCount = parseCompactNumber(subscriberText);
    const videoCount = parseCompactNumber(videoCountText);
    const totalViews = parseCompactNumber(totalViewsText);

    let channelAgeMonths = 12;
    if (joinedDateText) {
      const joinedMs = Date.parse(joinedDateText);
      if (!Number.isNaN(joinedMs)) {
        channelAgeMonths = Math.max(
          1,
          (Date.now() - joinedMs) / (1000 * 60 * 60 * 24 * 30.44)
        );
      }
    }

    // Fetch official public RSS feed for latest 15 videos + real view counts
    let recentVideos: ReturnType<typeof extractRecentVideosFromRss> = [];
    if (channelId) {
      try {
        const rssUrl = new URL(
          `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(
            channelId
          )}`
        );
        const rssRes = await safeFetchWithRedirects(rssUrl, ["youtube.com"], {
          timeoutMs: 8_000,
        });
        if (rssRes.ok) {
          const xml = await rssRes.text();
          recentVideos = extractRecentVideosFromRss(xml);
        }
      } catch {
        // RSS feed optional fallback
      }
    }

    const overallAvgViewsPerVideo =
      totalViews !== null && videoCount && videoCount > 0
        ? Math.round(totalViews / videoCount)
        : null;

    const recentViewsSum = recentVideos.reduce((sum, v) => sum + v.views, 0);
    const recentAvgViewsPerVideo =
      recentVideos.length > 0
        ? Math.round(recentViewsSum / recentVideos.length)
        : overallAvgViewsPerVideo;

    const historicalMonthlyViews =
      totalViews !== null ? Math.round(totalViews / channelAgeMonths) : null;
    const historicalYearlyViews =
      historicalMonthlyViews !== null ? historicalMonthlyViews * 12 : null;

    // Estimate current monthly views from recent upload cadence + recent avg views
    let estimatedMonthlyViews = historicalMonthlyViews;
    if (recentVideos.length >= 2 && recentAvgViewsPerVideo !== null) {
      const dates = recentVideos
        .map((v) => Date.parse(v.publishedAt))
        .filter((d) => !Number.isNaN(d))
        .sort((a, b) => b - a);
      if (dates.length >= 2) {
        const spanDays = Math.max(
          7,
          (dates[0] - dates[dates.length - 1]) / (1000 * 60 * 60 * 24)
        );
        const uploadsPerMonth = Math.min(60, ((dates.length - 1) / spanDays) * 30.44);
        const cadenceMonthly = Math.round(uploadsPerMonth * recentAvgViewsPerVideo);
        // Blend historical + recent cadence for realistic estimate
        estimatedMonthlyViews =
          historicalMonthlyViews !== null
            ? Math.round(cadenceMonthly * 0.65 + historicalMonthlyViews * 0.35)
            : cadenceMonthly;
      }
    }

    const estimatedYearlyViews =
      estimatedMonthlyViews !== null ? estimatedMonthlyViews * 12 : null;

    return NextResponse.json(
      {
        channel: {
          id: channelId,
          name: channelName || handle || "YouTube Channel",
          handle,
          url: channelId
            ? `https://www.youtube.com/channel/${channelId}`
            : aboutUrl.toString().replace(/\/about$/, ""),
          avatarUrl,
          subscriberText,
          subscriberCount,
          videoCountText,
          videoCount,
          totalViewsText,
          totalViews,
          joinedDateText,
          channelAgeYears: Number((channelAgeMonths / 12).toFixed(1)),
        },
        metrics: {
          overallAvgViewsPerVideo,
          recentAvgViewsPerVideo,
          historicalMonthlyViews,
          historicalYearlyViews,
          estimatedMonthlyViews,
          estimatedYearlyViews,
        },
        recentVideos,
      },
      { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch YouTube channel statistics. Please try again." },
      { status: 502, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }
}
