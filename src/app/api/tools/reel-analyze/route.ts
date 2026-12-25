import { NextResponse } from "next/server";
import { z } from "zod";
import {
  checkRateLimit,
  getClientIp,
  rateLimitHeaders,
} from "@/lib/security/rate-limiter";
import { parseJsonBody } from "@/lib/security/request-guard";
import {
  matchesAllowedDomain,
  resolveAndValidatePublicHost,
} from "@/lib/security/url-validator";

const analyzeSchema = z.object({
  url: z.string().trim().min(5).max(2048),
});

function detectReelPlatform(
  hostname: string
): "tiktok" | "instagram" | "facebook" | null {
  if (matchesAllowedDomain(hostname, ["tiktok.com", "vm.tiktok.com", "vt.tiktok.com"])) {
    return "tiktok";
  }
  if (matchesAllowedDomain(hostname, ["instagram.com", "instagr.am"])) {
    return "instagram";
  }
  if (matchesAllowedDomain(hostname, ["facebook.com", "fb.watch", "fb.com"])) {
    return "facebook";
  }
  return null;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`reel-analyze:${ip}`, 20, 60_000);
  const rlHeaders = rateLimitHeaders(rate);

  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute." },
      { status: 429, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const parsedBody = await parseJsonBody(request, 8_192);
  if (!parsedBody.ok) return parsedBody.response;

  const validated = analyzeSchema.safeParse(parsedBody.data);
  if (!validated.success) {
    return NextResponse.json(
      { error: "Please enter a valid TikTok, Instagram, or Facebook URL." },
      { status: 400, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(validated.data.url);
  } catch {
    return NextResponse.json(
      { error: "Invalid URL format. Include https:// at the beginning." },
      { status: 400, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
    return NextResponse.json(
      { error: "Only http and https URLs are supported." },
      { status: 400, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }
  if (parsedUrl.username || parsedUrl.password) {
    return NextResponse.json(
      { error: "URLs containing embedded credentials are not permitted." },
      { status: 403, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const platform = detectReelPlatform(parsedUrl.hostname);
  if (!platform) {
    return NextResponse.json(
      {
        error:
          "Please enter a valid TikTok, Instagram, or Facebook reel/video URL.",
      },
      { status: 400, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const hostCheck = await resolveAndValidatePublicHost(parsedUrl.hostname);
  if (!hostCheck.ok) {
    return NextResponse.json(
      { error: hostCheck.error },
      { status: 403, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  let title: string | null = null;
  let author: string | null = null;
  let thumbnailUrl: string | null = null;
  let oembedNote = "";

  if (platform === "tiktok") {
    try {
      const oembed = new URL("https://www.tiktok.com/oembed");
      oembed.searchParams.set("url", parsedUrl.toString());
      const res = await fetch(oembed.toString(), {
        signal: AbortSignal.timeout(8_000),
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        const data = (await res.json()) as {
          title?: string;
          author_name?: string;
          thumbnail_url?: string;
        };
        title = data.title?.trim() || null;
        author = data.author_name?.trim() || null;
        thumbnailUrl = data.thumbnail_url?.trim() || null;
        oembedNote =
          "Public metadata retrieved via TikTok's official oEmbed API.";
      } else {
        oembedNote =
          "TikTok oEmbed did not return public metadata for this link (it may be private or region-restricted).";
      }
    } catch {
      oembedNote = "TikTok oEmbed request timed out or was unavailable.";
    }
  } else {
    // Instagram & Facebook official oEmbed requires a Meta App access token (appId|clientToken)
    const metaAppId = process.env.META_APP_ID?.trim();
    const metaClientToken = process.env.META_CLIENT_TOKEN?.trim();
    if (metaAppId && metaClientToken) {
      const endpoint =
        platform === "instagram"
          ? "https://graph.facebook.com/v21.0/instagram_oembed"
          : "https://graph.facebook.com/v21.0/oembed_video";
      try {
        const oembed = new URL(endpoint);
        oembed.searchParams.set("url", parsedUrl.toString());
        oembed.searchParams.set("access_token", `${metaAppId}|${metaClientToken}`);
        const res = await fetch(oembed.toString(), {
          signal: AbortSignal.timeout(8_000),
          headers: { Accept: "application/json" },
        });
        if (res.ok) {
          const data = (await res.json()) as {
            title?: string;
            author_name?: string;
            thumbnail_url?: string;
          };
          title = data.title?.trim() || null;
          author = data.author_name?.trim() || null;
          thumbnailUrl = data.thumbnail_url?.trim() || null;
          oembedNote = `Public metadata retrieved via Meta's official ${platform} oEmbed API.`;
        } else {
          oembedNote = `Meta's official ${platform} oEmbed API did not return metadata (post may be private or requires oEmbed Read app review).`;
        }
      } catch {
        oembedNote = `Meta ${platform} oEmbed request failed.`;
      }
    } else {
      oembedNote = `Meta's official ${platform} oEmbed API requires META_APP_ID and META_CLIENT_TOKEN on the server. Enter metrics manually or upload an Insights screenshot below.`;
    }
  }

  return NextResponse.json(
    {
      platform,
      sourceUrl: parsedUrl.toString(),
      publicMetadata: {
        title,
        author,
        thumbnailUrl,
        note: oembedNote,
      },
      metrics: {
        views: { value: null, reason: "Not available in public mode — requires creator OAuth or manual/screenshot entry." },
        likes: { value: null, reason: "Not available in public mode — requires creator OAuth or manual/screenshot entry." },
        comments: { value: null, reason: "Not available in public mode — requires creator OAuth or manual/screenshot entry." },
        shares: { value: null, reason: "Not available in public mode — requires creator OAuth or manual/screenshot entry." },
        reach: { value: null, reason: "Not available in public mode — requires Instagram Creator/Business OAuth Insights." },
        saves: { value: null, reason: "Not available in public mode — requires Instagram Creator/Business OAuth Insights." },
        avgWatchTimeSec: { value: null, reason: "Not available in public mode — requires Creator OAuth Insights." },
      },
    },
    { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
  );
}
