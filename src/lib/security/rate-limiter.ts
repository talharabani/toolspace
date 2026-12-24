interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const MAX_RATE_LIMIT_ENTRIES = 10_000;
const store = new Map<string, RateLimitEntry>();
let lastCleanup = Date.now();

function cleanupExpired(now: number) {
  if (now - lastCleanup < 60_000 && store.size < MAX_RATE_LIMIT_ENTRIES) return;
  lastCleanup = now;
  for (const [key, entry] of store.entries()) {
    if (entry.resetAt <= now) {
      store.delete(key);
    }
  }
  // Evict oldest entries if still at capacity under high-cardinality traffic
  while (store.size >= MAX_RATE_LIMIT_ENTRIES) {
    const oldestKey = store.keys().next().value;
    if (oldestKey === undefined) break;
    store.delete(oldestKey);
  }
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

export function checkRateLimit(
  identifier: string,
  limit = 20,
  windowMs = 60_000
): RateLimitResult {
  const now = Date.now();
  cleanupExpired(now);

  const existing = store.get(identifier);
  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowMs;
    store.set(identifier, { count: 1, resetAt });
    return { allowed: true, remaining: limit - 1, resetAt };
  }

  if (existing.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    resetAt: existing.resetAt,
  };
}

export function rateLimitHeaders(rate: RateLimitResult): Record<string, string> {
  const retryAfter = Math.max(1, Math.ceil((rate.resetAt - Date.now()) / 1000));
  return {
    "X-RateLimit-Remaining": String(rate.remaining),
    "X-RateLimit-Reset": String(Math.ceil(rate.resetAt / 1000)),
    ...(rate.allowed ? {} : { "Retry-After": String(retryAfter) }),
  };
}

function sanitizeIp(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().slice(0, 64);
  return /^[0-9a-fA-F:.]+$/.test(trimmed) ? trimmed : null;
}

export function getClientIp(request: Request): string {
  const vercelIp = sanitizeIp(
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0]
  );
  if (vercelIp) return vercelIp;

  const cfIp = sanitizeIp(request.headers.get("cf-connecting-ip"));
  if (cfIp) return cfIp;

  const realIp = sanitizeIp(request.headers.get("x-real-ip"));
  if (realIp) return realIp;

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = sanitizeIp(forwarded.split(",")[0]);
    if (first) return first;
  }

  return "127.0.0.1";
}
