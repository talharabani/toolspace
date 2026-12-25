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

const createRuleSchema = z.object({
  connectionId: z.number().int().positive(),
  mediaId: z.string().trim().min(1).max(128),
  mediaCaption: z.string().max(500).optional(),
  triggerKeywords: z.array(z.string().trim().min(1).max(60)).min(1).max(15),
  dmText: z.string().trim().min(1).max(1000),
  dmLink: z
    .string()
    .trim()
    .url()
    .max(1000)
    .optional()
    .or(z.literal("")),
});

const patchRuleSchema = z.object({
  ruleId: z.number().int().positive(),
  isPaused: z.boolean(),
});

const deleteRuleSchema = z.object({
  ruleId: z.number().int().positive(),
});

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`reel-autodm-get:${ip}`, 30, 60_000);
  const rlHeaders = rateLimitHeaders(rate);

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { rules: [], events: [], dbConfigured: false },
      { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const sessionId = await getReadOnlyReelSessionId();
  if (!sessionId) {
    return NextResponse.json(
      { rules: [], events: [], dbConfigured: true },
      { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  await ensureReelTables();
  const pool = getPgPool();

  const rulesRes = await pool.query(
    `SELECT id, connection_id, ig_user_id, media_id, media_caption, trigger_keywords, dm_text, dm_link, is_paused, created_at
     FROM reel_auto_dm_rules
     WHERE session_id = $1
     ORDER BY created_at DESC`,
    [sessionId]
  );

  const eventsRes = await pool.query(
    `SELECT e.id, e.rule_id, e.comment_id, e.comment_text, e.status, e.error_message, e.sent_at, e.created_at
     FROM reel_dm_events e
     INNER JOIN reel_auto_dm_rules r ON r.id = e.rule_id
     WHERE r.session_id = $1
     ORDER BY e.created_at DESC
     LIMIT 50`,
    [sessionId]
  );

  return NextResponse.json(
    { rules: rulesRes.rows, events: eventsRes.rows, dbConfigured: true },
    { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`reel-autodm-post:${ip}`, 15, 60_000);
  const rlHeaders = rateLimitHeaders(rate);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded." },
      { status: 429, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "DATABASE_URL must be configured to save Auto DM rules." },
      { status: 503, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const sessionId = await getReadOnlyReelSessionId();
  if (!sessionId) {
    return NextResponse.json(
      { error: "Connect an Instagram Business/Creator account first." },
      { status: 401, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const parsedBody = await parseJsonBody(request, 8_192);
  if (!parsedBody.ok) return parsedBody.response;
  const validated = createRuleSchema.safeParse(parsedBody.data);
  if (!validated.success) {
    return NextResponse.json(
      { error: validated.error.issues[0]?.message || "Invalid rule parameters." },
      { status: 400, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  await ensureReelTables();
  const pool = getPgPool();
  const d = validated.data;

  // Verify ownership of the Instagram connection
  const connRes = await pool.query(
    `SELECT id, account_id FROM reel_oauth_connections
     WHERE id = $1 AND session_id = $2 AND platform = 'instagram' AND status = 'active'`,
    [d.connectionId, sessionId]
  );
  if (connRes.rows.length === 0) {
    return NextResponse.json(
      { error: "Active Instagram connection not found for this session." },
      { status: 403, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const igUserId = connRes.rows[0].account_id as string;
  const inserted = await pool.query(
    `INSERT INTO reel_auto_dm_rules
      (session_id, connection_id, ig_user_id, media_id, media_caption, trigger_keywords, dm_text, dm_link)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id, connection_id, ig_user_id, media_id, media_caption, trigger_keywords, dm_text, dm_link, is_paused, created_at`,
    [
      sessionId,
      d.connectionId,
      igUserId,
      d.mediaId,
      d.mediaCaption ?? null,
      d.triggerKeywords.map((k) => k.toLowerCase()),
      d.dmText,
      d.dmLink || null,
    ]
  );

  return NextResponse.json(
    { rule: inserted.rows[0] },
    { status: 201, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request: Request) {
  const sessionId = await getReadOnlyReelSessionId();
  if (!sessionId || !isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Unauthorized or database unconfigured." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsedBody = await parseJsonBody(request, 2_048);
  if (!parsedBody.ok) return parsedBody.response;
  const validated = patchRuleSchema.safeParse(parsedBody.data);
  if (!validated.success) {
    return NextResponse.json(
      { error: "Invalid rule update payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  await ensureReelTables();
  const pool = getPgPool();
  await pool.query(
    `UPDATE reel_auto_dm_rules SET is_paused = $1, updated_at = NOW()
     WHERE id = $2 AND session_id = $3`,
    [validated.data.isPaused, validated.data.ruleId, sessionId]
  );

  return NextResponse.json(
    { ok: true },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function DELETE(request: Request) {
  const sessionId = await getReadOnlyReelSessionId();
  if (!sessionId || !isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Unauthorized or database unconfigured." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsedBody = await parseJsonBody(request, 2_048);
  if (!parsedBody.ok) return parsedBody.response;
  const validated = deleteRuleSchema.safeParse(parsedBody.data);
  if (!validated.success) {
    return NextResponse.json(
      { error: "Invalid ruleId." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  await ensureReelTables();
  const pool = getPgPool();
  await pool.query(
    `DELETE FROM reel_auto_dm_rules WHERE id = $1 AND session_id = $2`,
    [validated.data.ruleId, sessionId]
  );

  return NextResponse.json(
    { ok: true },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
