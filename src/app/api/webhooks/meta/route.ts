import { NextResponse } from "next/server";
import { ensureReelTables, getPgPool, isDatabaseConfigured } from "@/lib/db/postgres";
import { decryptToken, verifyMetaWebhookSignature } from "@/lib/security/token-crypto";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");
  const expectedToken = process.env.META_WEBHOOK_VERIFY_TOKEN?.trim();

  if (mode === "subscribe" && expectedToken && token === expectedToken && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }
  return new NextResponse("Forbidden", { status: 403 });
}

interface MetaCommentChangeValue {
  id?: string;
  text?: string;
  timestamp?: string;
  from?: { id?: string; username?: string };
  media?: { id?: string };
}

interface MetaWebhookPayload {
  object?: string;
  entry?: Array<{
    id?: string;
    time?: number;
    changes?: Array<{
      field?: string;
      value?: MetaCommentChangeValue;
    }>;
  }>;
}

export async function POST(request: Request) {
  const appSecret = process.env.META_APP_SECRET?.trim();
  if (!appSecret || !isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Webhook handler not configured." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-hub-signature-256");
  if (!verifyMetaWebhookSignature(rawBody, signature, appSecret)) {
    return NextResponse.json(
      { error: "Invalid webhook signature." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  let payload: MetaWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as MetaWebhookPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  if (payload.object !== "instagram" || !Array.isArray(payload.entry)) {
    return NextResponse.json({ received: true });
  }

  await ensureReelTables();
  const pool = getPgPool();

  for (const entry of payload.entry) {
    for (const change of entry.changes ?? []) {
      if (change.field !== "comments" || !change.value) continue;
      const commentId = change.value.id;
      const mediaId = change.value.media?.id;
      const commentText = (change.value.text ?? "").trim();
      const commenterId = change.value.from?.id ?? null;

      if (!commentId || !mediaId || !commentText) continue;

      const commentTimeMs = change.value.timestamp
        ? Date.parse(change.value.timestamp)
        : (entry.time ? entry.time * 1000 : Date.now());
      const safeCommentDate = Number.isNaN(commentTimeMs)
        ? new Date()
        : new Date(commentTimeMs);

      const rulesRes = await pool.query(
        `SELECT r.id AS rule_id, r.ig_user_id, r.trigger_keywords, r.dm_text, r.dm_link, c.encrypted_access_token
         FROM reel_auto_dm_rules r
         INNER JOIN reel_oauth_connections c ON c.id = r.connection_id
         WHERE r.media_id = $1 AND r.is_paused = FALSE AND c.status = 'active'`,
        [mediaId]
      );

      for (const rule of rulesRes.rows) {
        const keywords = (rule.trigger_keywords as string[]) || [];
        const lowerComment = commentText.toLowerCase();
        const matched = keywords.some((kw) => lowerComment.includes(kw.toLowerCase()));
        if (!matched) continue;

        // Enforce 7-day official Private Replies window
        if (Date.now() - safeCommentDate.getTime() > SEVEN_DAYS_MS) {
          await pool.query(
            `INSERT INTO reel_dm_events (rule_id, comment_id, commenter_id, comment_text, comment_created_at, status, error_message)
             VALUES ($1, $2, $3, $4, $5, 'skipped_expired', 'Comment is older than 7-day Private Replies limit.')
             ON CONFLICT (comment_id) DO NOTHING`,
            [rule.rule_id, commentId, commenterId, commentText, safeCommentDate.toISOString()]
          );
          continue;
        }

        // Deduplicate: only 1 DM per comment_id
        const insertEvent = await pool.query(
          `INSERT INTO reel_dm_events (rule_id, comment_id, commenter_id, comment_text, comment_created_at, status)
           VALUES ($1, $2, $3, $4, $5, 'queued')
           ON CONFLICT (comment_id) DO NOTHING
           RETURNING id`,
          [rule.rule_id, commentId, commenterId, commentText, safeCommentDate.toISOString()]
        );

        if (insertEvent.rows.length === 0) {
          continue; // Already processed this comment_id
        }

        const eventId = insertEvent.rows[0].id as number;
        const messageText = [rule.dm_text as string, rule.dm_link as string | null]
          .filter(Boolean)
          .join("\n\n");

        try {
          const accessToken = decryptToken(rule.encrypted_access_token as string);
          const sendRes = await fetch(
            `https://graph.facebook.com/v21.0/${encodeURIComponent(
              rule.ig_user_id as string
            )}/messages`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
              },
              body: JSON.stringify({
                recipient: { comment_id: commentId },
                message: { text: messageText },
              }),
              signal: AbortSignal.timeout(10_000),
            }
          );

          if (sendRes.ok) {
            await pool.query(
              `UPDATE reel_dm_events SET status = 'sent', sent_at = NOW() WHERE id = $1`,
              [eventId]
            );
          } else {
            const errText = (await sendRes.text()).slice(0, 400);
            await pool.query(
              `UPDATE reel_dm_events SET status = 'failed', error_message = $1 WHERE id = $2`,
              [`Meta API ${sendRes.status}: ${errText}`, eventId]
            );
          }
        } catch (err) {
          await pool.query(
            `UPDATE reel_dm_events SET status = 'failed', error_message = $1 WHERE id = $2`,
            [err instanceof Error ? err.message.slice(0, 300) : "Send failed", eventId]
          );
        }
      }
    }
  }

  return NextResponse.json({ received: true }, { status: 200 });
}
