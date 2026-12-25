import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ensureReelTables,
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
import { isTokenEncryptionConfigured } from "@/lib/security/token-crypto";

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`reel-conn:${ip}`, 30, 60_000);
  const rlHeaders = rateLimitHeaders(rate);

  const capabilities = {
    dbConfigured: isDatabaseConfigured(),
    encryptionConfigured: isTokenEncryptionConfigured(),
    instagramConfigured: Boolean(
      process.env.META_APP_ID?.trim() && process.env.META_APP_SECRET?.trim()
    ),
    tiktokConfigured: Boolean(
      process.env.TIKTOK_CLIENT_KEY?.trim() && process.env.TIKTOK_CLIENT_SECRET?.trim()
    ),
  };

  if (!capabilities.dbConfigured) {
    return NextResponse.json(
      { ...capabilities, connections: [] },
      { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const sessionId = await getReadOnlyReelSessionId();
  if (!sessionId) {
    return NextResponse.json(
      { ...capabilities, connections: [] },
      { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  try {
    await ensureReelTables();
    const pool = getPgPool();
    const result = await pool.query(
      `SELECT id, platform, account_id, account_username, account_type, token_expires_at, scopes, status, updated_at
       FROM reel_oauth_connections
       WHERE session_id = $1
       ORDER BY updated_at DESC`,
      [sessionId]
    );
    return NextResponse.json(
      { ...capabilities, connections: result.rows },
      { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { ...capabilities, connections: [], error: "Database query failed." },
      { status: 500, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }
}

const deleteSchema = z.object({
  connectionId: z.number().int().positive(),
});

export async function DELETE(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`reel-conn-del:${ip}`, 15, 60_000);
  const rlHeaders = rateLimitHeaders(rate);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded." },
      { status: 429, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database not configured." },
      { status: 503, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const sessionId = await getReadOnlyReelSessionId();
  if (!sessionId) {
    return NextResponse.json(
      { error: "No active session." },
      { status: 401, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const parsedBody = await parseJsonBody(request, 2_048);
  if (!parsedBody.ok) return parsedBody.response;
  const validated = deleteSchema.safeParse(parsedBody.data);
  if (!validated.success) {
    return NextResponse.json(
      { error: "Invalid connectionId." },
      { status: 400, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  await ensureReelTables();
  const pool = getPgPool();
  await pool.query(
    `DELETE FROM reel_oauth_connections WHERE id = $1 AND session_id = $2`,
    [validated.data.connectionId, sessionId]
  );

  return NextResponse.json(
    { ok: true },
    { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
  );
}
