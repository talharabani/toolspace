import crypto from "node:crypto";
import { cookies } from "next/headers";
import { Pool } from "pg";

const globalForPg = globalThis as unknown as { __toolspacePgPool?: Pool; __toolspaceSchemaReady?: boolean };

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function getPgPool(): Pool {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error("DATABASE_URL is not configured.");
  }
  if (!globalForPg.__toolspacePgPool) {
    globalForPg.__toolspacePgPool = new Pool({
      connectionString: url,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 8_000,
      ssl:
        url.includes("localhost") || url.includes("127.0.0.1")
          ? false
          : { rejectUnauthorized: true },
    });
  }
  return globalForPg.__toolspacePgPool;
}

export async function ensureReelTables(): Promise<void> {
  if (globalForPg.__toolspaceSchemaReady) return;
  const pool = getPgPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS reel_oauth_connections (
      id BIGSERIAL PRIMARY KEY,
      session_id VARCHAR(128) NOT NULL,
      platform VARCHAR(32) NOT NULL CHECK (platform IN ('instagram', 'tiktok', 'facebook')),
      account_id VARCHAR(128) NOT NULL,
      account_username VARCHAR(128) NOT NULL,
      account_type VARCHAR(64),
      encrypted_access_token TEXT NOT NULL,
      encrypted_refresh_token TEXT,
      token_expires_at TIMESTAMPTZ,
      scopes TEXT,
      status VARCHAR(32) NOT NULL DEFAULT 'active',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (session_id, platform, account_id)
    );

    CREATE TABLE IF NOT EXISTS reel_auto_dm_rules (
      id BIGSERIAL PRIMARY KEY,
      session_id VARCHAR(128) NOT NULL,
      connection_id BIGINT NOT NULL REFERENCES reel_oauth_connections(id) ON DELETE CASCADE,
      ig_user_id VARCHAR(128) NOT NULL,
      media_id VARCHAR(128) NOT NULL,
      media_caption TEXT,
      trigger_keywords TEXT[] NOT NULL,
      dm_text TEXT NOT NULL,
      dm_link TEXT,
      is_paused BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS reel_dm_events (
      id BIGSERIAL PRIMARY KEY,
      rule_id BIGINT NOT NULL REFERENCES reel_auto_dm_rules(id) ON DELETE CASCADE,
      comment_id VARCHAR(128) NOT NULL UNIQUE,
      commenter_id VARCHAR(128),
      comment_text TEXT,
      comment_created_at TIMESTAMPTZ NOT NULL,
      status VARCHAR(32) NOT NULL CHECK (status IN ('queued', 'sent', 'failed', 'skipped_expired', 'skipped_duplicate')),
      error_message TEXT,
      sent_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS reel_video_snapshots (
      id BIGSERIAL PRIMARY KEY,
      session_id VARCHAR(128) NOT NULL,
      platform VARCHAR(32) NOT NULL CHECK (platform IN ('instagram', 'tiktok', 'facebook')),
      media_id VARCHAR(128),
      url TEXT,
      title TEXT,
      views BIGINT,
      likes BIGINT,
      comments BIGINT,
      shares BIGINT,
      reach BIGINT,
      saves BIGINT,
      avg_watch_time_ms BIGINT,
      source VARCHAR(32) NOT NULL CHECK (source IN ('oauth', 'manual', 'ocr')),
      captured_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_reel_rules_media ON reel_auto_dm_rules(media_id) WHERE is_paused = FALSE;
    CREATE INDEX IF NOT EXISTS idx_reel_snapshots_session ON reel_video_snapshots(session_id, captured_at DESC);
  `);
  globalForPg.__toolspaceSchemaReady = true;
}

const SESSION_COOKIE = "toolspace_reel_sid";

export async function getReadOnlyReelSessionId(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}

export async function getOrCreateReelSessionId(): Promise<{
  sessionId: string;
  isNew: boolean;
}> {
  const store = await cookies();
  const existing = store.get(SESSION_COOKIE)?.value;
  if (existing && /^[a-f0-9-]{20,64}$/i.test(existing)) {
    return { sessionId: existing, isNew: false };
  }
  const sessionId = crypto.randomUUID();
  return { sessionId, isNew: true };
}

export function attachReelSessionCookie(
  headers: Headers,
  sessionId: string
): void {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  headers.append(
    "Set-Cookie",
    `${SESSION_COOKIE}=${encodeURIComponent(
      sessionId
    )}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${secure}`
  );
}
