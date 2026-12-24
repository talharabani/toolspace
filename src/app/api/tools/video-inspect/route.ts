import { NextResponse } from "next/server";
import { z } from "zod";
import {
  checkRateLimit,
  getClientIp,
  rateLimitHeaders,
} from "@/lib/security/rate-limiter";
import { parseJsonBody } from "@/lib/security/request-guard";
import { validatePlatformUrl } from "@/lib/security/url-validator";
import { inspectVideoUrl } from "@/services/processing/video-inspector";

const requestSchema = z.object({
  platform: z.enum(["pinterest", "tiktok", "instagram", "youtube"]),
  url: z.string().min(1, "Please enter a video URL.").max(2048),
});

export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  const rate = checkRateLimit(`video-inspect:${clientIp}`, 20, 60_000);

  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: "Too many requests. Please wait a minute before trying again.",
      },
      {
        status: 429,
        headers: {
          ...rateLimitHeaders(rate),
          "Cache-Control": "no-store",
        },
      }
    );
  }

  const parsedBody = await parseJsonBody(request, 8_192);
  if (!parsedBody.ok) return parsedBody.response;

  const parsed = requestSchema.safeParse(parsedBody.data);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message || "Invalid request parameters.",
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const urlCheck = validatePlatformUrl(parsed.data.url, parsed.data.platform);
  if (!urlCheck.valid) {
    return NextResponse.json(
      { error: urlCheck.error },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const result = await inspectVideoUrl(parsed.data.platform, urlCheck.url);
  return NextResponse.json(result, {
    status: 200,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
