import { NextResponse } from "next/server";
import { z } from "zod";
import {
  checkRateLimit,
  getClientIp,
  rateLimitHeaders,
} from "@/lib/security/rate-limiter";
import { parseJsonBody } from "@/lib/security/request-guard";
import { resolveAndValidatePublicHost } from "@/lib/security/url-validator";

const schema = z.object({
  url: z.string().min(1).max(2048),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`redirect-check:${ip}`, 15, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait a minute." },
      {
        status: 429,
        headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" },
      }
    );
  }

  const parsedBody = await parseJsonBody(request, 8_192);
  if (!parsedBody.ok) return parsedBody.response;

  const parsed = schema.safeParse(parsedBody.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid URL." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  let currentUrl: URL;
  try {
    currentUrl = new URL(parsed.data.url.trim());
  } catch {
    return NextResponse.json(
      { error: "Invalid URL format. Include https:// or http://." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (currentUrl.protocol !== "https:" && currentUrl.protocol !== "http:") {
    return NextResponse.json(
      { error: "Only http and https URLs are supported." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (currentUrl.username || currentUrl.password) {
    return NextResponse.json(
      { error: "Credentialed URLs are not permitted." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const hops: { hop: number; url: string; status: number; location?: string }[] = [];
  const maxHops = 10;

  try {
    for (let i = 1; i <= maxHops; i++) {
      const hostCheck = await resolveAndValidatePublicHost(currentUrl.hostname);
      if (!hostCheck.ok) {
        return NextResponse.json(
          { error: hostCheck.error, hops },
          { status: 403, headers: { "Cache-Control": "no-store" } }
        );
      }

      const res = await fetch(currentUrl.toString(), {
        method: "GET",
        redirect: "manual",
        signal: AbortSignal.timeout(6000),
        headers: { "User-Agent": "ToolspaceRedirectChecker/1.0" },
      });

      const location = res.headers.get("location") ?? undefined;
      hops.push({
        hop: i,
        url: currentUrl.toString(),
        status: res.status,
        location,
      });

      if (res.status >= 300 && res.status < 400 && location) {
        const nextUrl = new URL(location, currentUrl);
        if (
          (nextUrl.protocol !== "https:" && nextUrl.protocol !== "http:") ||
          nextUrl.username ||
          nextUrl.password
        ) {
          break;
        }
        currentUrl = nextUrl;
        continue;
      }

      break;
    }

    return NextResponse.json(
      {
        finalUrl: hops[hops.length - 1]?.url ?? currentUrl.toString(),
        totalRedirects: Math.max(0, hops.length - 1),
        hops,
      },
      { headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to inspect the target URL.", hops },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
