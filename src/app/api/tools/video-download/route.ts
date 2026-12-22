import { NextResponse } from "next/server";
import {
  checkRateLimit,
  getClientIp,
  rateLimitHeaders,
} from "@/lib/security/rate-limiter";
import {
  resolveAndValidatePublicHost,
  validateMediaCdnUrl,
} from "@/lib/security/url-validator";

const MAX_MEDIA_BYTES = 100 * 1024 * 1024; // 100 MB

export async function GET(request: Request) {
  const clientIp = getClientIp(request);
  const rate = checkRateLimit(`video-download:${clientIp}`, 15, 60_000);

  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many download requests. Please wait a minute." },
      {
        status: 429,
        headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" },
      }
    );
  }

  const { searchParams } = new URL(request.url);
  const target = searchParams.get("url");

  if (!target) {
    return NextResponse.json(
      { error: "Missing media URL parameter." },
      { status: 400 }
    );
  }

  const check = validateMediaCdnUrl(target);
  if (!check.valid) {
    return NextResponse.json(
      { error: check.error },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const hostCheck = await resolveAndValidatePublicHost(check.url.hostname);
  if (!hostCheck.ok) {
    return NextResponse.json(
      { error: hostCheck.error },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const upstream = await fetch(check.url.toString(), {
      redirect: "error",
      signal: AbortSignal.timeout(20_000),
      headers: {
        "User-Agent": "ToolspaceMediaProxy/1.0",
      },
    });

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json(
        { error: "Upstream media file could not be retrieved." },
        { status: 502 }
      );
    }

    const contentType = upstream.headers.get("content-type") || "";
    if (!contentType.startsWith("video/")) {
      return NextResponse.json(
        { error: "Upstream resource is not a supported video file." },
        { status: 415 }
      );
    }

    const contentLengthHeader = upstream.headers.get("content-length");
    if (contentLengthHeader) {
      const len = Number(contentLengthHeader);
      if (!Number.isNaN(len) && len > MAX_MEDIA_BYTES) {
        return NextResponse.json(
          { error: "Media file exceeds the 100 MB safety limit." },
          { status: 413 }
        );
      }
    }

    const headers = new Headers();
    headers.set("Content-Type", contentType);
    headers.set(
      "Content-Disposition",
      'attachment; filename="toolspace-pinterest-video.mp4"'
    );
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Cache-Control", "no-store");
    if (contentLengthHeader) {
      headers.set("Content-Length", contentLengthHeader);
    }

    return new Response(upstream.body, {
      status: 200,
      headers,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to stream media file." },
      { status: 502 }
    );
  }
}
