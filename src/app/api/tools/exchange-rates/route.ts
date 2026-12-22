import { NextResponse } from "next/server";
import {
  checkRateLimit,
  getClientIp,
  rateLimitHeaders,
} from "@/lib/security/rate-limiter";

const FALLBACK_RATES: Record<string, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  PKR: 278.5,
  INR: 84.5,
  AED: 3.6725,
  SAR: 3.75,
  CAD: 1.4,
  AUD: 1.54,
  JPY: 154.2,
  CNY: 7.24,
  CHF: 0.88,
  TRY: 34.8,
  SGD: 1.34,
  MYR: 4.46,
  BDT: 119.5,
  KWD: 0.307,
  QAR: 3.64,
};

interface CachedRatesPayload {
  rates: Record<string, number>;
  updatedAt: string;
  source: string;
  fetchedAtMs: number;
}

let cachedRates: CachedRatesPayload | null = null;
let inFlightFetch: Promise<CachedRatesPayload | null> | null = null;

async function fetchLiveRatesOnce(): Promise<CachedRatesPayload | null> {
  if (inFlightFetch) return inFlightFetch;
  inFlightFetch = (async () => {
    try {
      const res = await fetch("https://open.er-api.com/v6/latest/USD", {
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as {
        rates?: Record<string, number>;
        time_last_update_utc?: string;
      };
      if (data.rates && typeof data.rates.USD === "number") {
        const next: CachedRatesPayload = {
          rates: data.rates,
          updatedAt: data.time_last_update_utc || new Date().toUTCString(),
          source: "open.er-api.com (live)",
          fetchedAtMs: Date.now(),
        };
        cachedRates = next;
        return next;
      }
    } catch {
      // Fall back to cached or reference rates
    } finally {
      inFlightFetch = null;
    }
    return null;
  })();
  return inFlightFetch;
}

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`exchange-rates:${ip}`, 60, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute." },
      {
        status: 429,
        headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" },
      }
    );
  }

  const now = Date.now();
  if (cachedRates && now - cachedRates.fetchedAtMs < 3600_000) {
    return NextResponse.json(
      {
        base: "USD",
        rates: cachedRates.rates,
        updatedAt: cachedRates.updatedAt,
        source: cachedRates.source,
      },
      {
        headers: {
          ...rateLimitHeaders(rate),
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600",
        },
      }
    );
  }

  const live = await fetchLiveRatesOnce();
  if (live) {
    return NextResponse.json(
      {
        base: "USD",
        rates: live.rates,
        updatedAt: live.updatedAt,
        source: live.source,
      },
      {
        headers: {
          ...rateLimitHeaders(rate),
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600",
        },
      }
    );
  }

  return NextResponse.json(
    {
      base: "USD",
      rates: FALLBACK_RATES,
      updatedAt: "Reference rates (offline fallback)",
      source: "Reference table",
    },
    {
      headers: {
        ...rateLimitHeaders(rate),
        "Cache-Control": "public, s-maxage=300",
      },
    }
  );
}
