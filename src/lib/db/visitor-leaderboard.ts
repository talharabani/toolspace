import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getPgPool, isDatabaseConfigured } from "@/lib/db/postgres";

export interface VisitorTierInfo {
  name: string;
  minUses: number;
  nextTierName: string | null;
  nextTierUses: number | null;
}

export interface VisitorProfile {
  visitorId: string;
  displayName: string;
  avatarColor: string;
  totalUses: number;
  uniqueTools: number;
  streakDays: number;
  lastToolSlug: string | null;
  rank: number;
  totalVisitors: number;
  tier: VisitorTierInfo;
}

export interface LeaderboardEntry {
  rank: number;
  displayName: string;
  avatarColor: string;
  totalUses: number;
  uniqueTools: number;
  streakDays: number;
  tierName: string;
  isCurrentUser: boolean;
}

const VISITOR_COOKIE_NAME = "omnitools_vid";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year
const TOOL_COOLDOWN_MS = 15_000; // 15s cooldown per tool slug to prevent refresh spam

const AVATAR_PALETTE = [
  "#E8A889", // warm terracotta-peach
  "#C89B7B", // caramel brown
  "#D98E6C", // coral-peach
  "#B59072", // warm tan
  "#C2A488", // mocha sand
  "#E3A79F", // dusty rose-peach
  "#8C9A84", // sage olive
  "#111111", // editorial charcoal
];

const ADJECTIVES = [
  "Swift",
  "Bright",
  "Calm",
  "Sharp",
  "Clever",
  "Nimble",
  "Warm",
  "Bold",
  "Solar",
  "Pixel",
];

const NOUNS = [
  "Creator",
  "Builder",
  "Maker",
  "Studio",
  "Craft",
  "Spark",
  "Scout",
  "Pilot",
  "Editor",
  "Coder",
];

export function computeVisitorTier(totalUses: number): VisitorTierInfo {
  if (totalUses >= 75) {
    return { name: "Omni Master", minUses: 75, nextTierName: null, nextTierUses: null };
  }
  if (totalUses >= 35) {
    return { name: "Pro Creator", minUses: 35, nextTierName: "Omni Master", nextTierUses: 75 };
  }
  if (totalUses >= 15) {
    return { name: "Creator", minUses: 15, nextTierName: "Pro Creator", nextTierUses: 35 };
  }
  if (totalUses >= 5) {
    return { name: "Builder", minUses: 5, nextTierName: "Creator", nextTierUses: 15 };
  }
  return { name: "Explorer", minUses: 0, nextTierName: "Builder", nextTierUses: 5 };
}

export function sanitizeDisplayName(raw: string): string {
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 24);
  return cleaned;
}

function getSigningSecret(): string {
  return (
    process.env.SESSION_SECRET?.trim() ||
    process.env.APP_ENCRYPTION_KEY?.trim() ||
    "omnitools-local-visitor-signing-key"
  );
}

function signVisitorId(id: string): string {
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(id)
    .digest("base64url");
  return `${id}.${sig}`;
}

function verifySignedVisitorId(token: string): string | null {
  const dotIdx = token.lastIndexOf(".");
  if (dotIdx <= 0) return null;
  const id = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!/^[a-f0-9]{24,36}$/.test(id)) return null;
  const expected = crypto
    .createHmac("sha256", getSigningSecret())
    .update(id)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  return id;
}

function generateFriendlyHandle(seedHex: string): { displayName: string; avatarColor: string } {
  const n1 = parseInt(seedHex.slice(0, 4), 16);
  const n2 = parseInt(seedHex.slice(4, 8), 16);
  const n3 = parseInt(seedHex.slice(8, 12), 16);
  const adj = ADJECTIVES[n1 % ADJECTIVES.length];
  const noun = NOUNS[n2 % NOUNS.length];
  const num = (n3 % 899) + 100;
  const avatarColor = AVATAR_PALETTE[(n1 + n2) % AVATAR_PALETTE.length];
  return {
    displayName: `${adj} ${noun} #${num}`,
    avatarColor,
  };
}

export async function getOrCreateVisitorId(): Promise<{
  visitorId: string;
  signedCookie: string | null;
}> {
  const store = await cookies();
  const existing = store.get(VISITOR_COOKIE_NAME)?.value;
  if (existing) {
    const verified = verifySignedVisitorId(existing);
    if (verified) {
      return { visitorId: verified, signedCookie: null };
    }
  }
  const newId = crypto.randomBytes(16).toString("hex");
  return { visitorId: newId, signedCookie: signVisitorId(newId) };
}

export function getVisitorCookieConfig(signedValue: string) {
  return {
    name: VISITOR_COOKIE_NAME,
    value: signedValue,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  };
}

// ---------- In-memory fallback for environments without DATABASE_URL ----------
interface MemProfile {
  visitorId: string;
  displayName: string;
  avatarColor: string;
  totalUses: number;
  uniqueTools: Set<string>;
  lastToolAt: Map<string, number>;
  lastToolSlug: string | null;
  lastActiveDate: string;
  streakDays: number;
  updatedAt: number;
}

const globalForVisitor = globalThis as unknown as {
  __toolspaceVisitorMem?: Map<string, MemProfile>;
  __toolspaceVisitorSchemaReady?: boolean;
};

function getMemStore(): Map<string, MemProfile> {
  if (!globalForVisitor.__toolspaceVisitorMem) {
    globalForVisitor.__toolspaceVisitorMem = new Map<string, MemProfile>();
  }
  return globalForVisitor.__toolspaceVisitorMem;
}

function todayDateStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayDateStr(): string {
  return new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
}

async function ensureVisitorTables(): Promise<void> {
  if (globalForVisitor.__toolspaceVisitorSchemaReady) return;
  const pool = getPgPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS visitor_profiles (
      visitor_id VARCHAR(64) PRIMARY KEY,
      display_name VARCHAR(32) NOT NULL,
      avatar_color VARCHAR(16) NOT NULL DEFAULT '#E8A889',
      total_uses INTEGER NOT NULL DEFAULT 0,
      unique_tools INTEGER NOT NULL DEFAULT 0,
      last_tool_slug VARCHAR(96),
      last_active_date DATE NOT NULL DEFAULT CURRENT_DATE,
      streak_days INTEGER NOT NULL DEFAULT 1,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS visitor_tool_history (
      visitor_id VARCHAR(64) NOT NULL REFERENCES visitor_profiles(visitor_id) ON DELETE CASCADE,
      tool_slug VARCHAR(96) NOT NULL,
      use_count INTEGER NOT NULL DEFAULT 1,
      last_used_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (visitor_id, tool_slug)
    );

    CREATE INDEX IF NOT EXISTS idx_visitor_profiles_rank
      ON visitor_profiles (total_uses DESC, unique_tools DESC, updated_at ASC);
  `);
  globalForVisitor.__toolspaceVisitorSchemaReady = true;
}

async function ensureVisitorRow(visitorId: string): Promise<void> {
  const { displayName, avatarColor } = generateFriendlyHandle(visitorId);

  if (!isDatabaseConfigured()) {
    const store = getMemStore();
    if (!store.has(visitorId)) {
      store.set(visitorId, {
        visitorId,
        displayName,
        avatarColor,
        totalUses: 0,
        uniqueTools: new Set(),
        lastToolAt: new Map(),
        lastToolSlug: null,
        lastActiveDate: todayDateStr(),
        streakDays: 1,
        updatedAt: Date.now(),
      });
    }
    return;
  }

  await ensureVisitorTables();
  const pool = getPgPool();
  await pool.query(
    `INSERT INTO visitor_profiles (visitor_id, display_name, avatar_color)
     VALUES ($1, $2, $3)
     ON CONFLICT (visitor_id) DO NOTHING`,
    [visitorId, displayName, avatarColor]
  );
}

export async function getVisitorDashboard(
  visitorId: string,
  limit = 20
): Promise<{ profile: VisitorProfile; leaderboard: LeaderboardEntry[] }> {
  await ensureVisitorRow(visitorId);

  if (!isDatabaseConfigured()) {
    const store = getMemStore();
    const sorted = Array.from(store.values()).sort((a, b) => {
      if (b.totalUses !== a.totalUses) return b.totalUses - a.totalUses;
      if (b.uniqueTools.size !== a.uniqueTools.size) {
        return b.uniqueTools.size - a.uniqueTools.size;
      }
      return a.updatedAt - b.updatedAt;
    });

    const rankIdx = sorted.findIndex((p) => p.visitorId === visitorId);
    const me = sorted[rankIdx]!;
    const leaderboard: LeaderboardEntry[] = sorted.slice(0, limit).map((p, idx) => ({
      rank: idx + 1,
      displayName: p.displayName,
      avatarColor: p.avatarColor,
      totalUses: p.totalUses,
      uniqueTools: p.uniqueTools.size,
      streakDays: p.streakDays,
      tierName: computeVisitorTier(p.totalUses).name,
      isCurrentUser: p.visitorId === visitorId,
    }));

    return {
      profile: {
        visitorId: me.visitorId,
        displayName: me.displayName,
        avatarColor: me.avatarColor,
        totalUses: me.totalUses,
        uniqueTools: me.uniqueTools.size,
        streakDays: me.streakDays,
        lastToolSlug: me.lastToolSlug,
        rank: rankIdx + 1,
        totalVisitors: sorted.length,
        tier: computeVisitorTier(me.totalUses),
      },
      leaderboard,
    };
  }

  const pool = getPgPool();

  const [meRes, countRes, topRes] = await Promise.all([
    pool.query<{
      visitor_id: string;
      display_name: string;
      avatar_color: string;
      total_uses: number;
      unique_tools: number;
      streak_days: number;
      last_tool_slug: string | null;
      rank: string;
    }>(
      `WITH ranked AS (
         SELECT
           visitor_id,
           display_name,
           avatar_color,
           total_uses,
           unique_tools,
           streak_days,
           last_tool_slug,
           ROW_NUMBER() OVER (
             ORDER BY total_uses DESC, unique_tools DESC, updated_at ASC
           ) AS rank
         FROM visitor_profiles
       )
       SELECT * FROM ranked WHERE visitor_id = $1`,
      [visitorId]
    ),
    pool.query<{ total: string }>(`SELECT COUNT(*)::text AS total FROM visitor_profiles`),
    pool.query<{
      visitor_id: string;
      display_name: string;
      avatar_color: string;
      total_uses: number;
      unique_tools: number;
      streak_days: number;
      rank: string;
    }>(
      `SELECT
         visitor_id,
         display_name,
         avatar_color,
         total_uses,
         unique_tools,
         streak_days,
         ROW_NUMBER() OVER (
           ORDER BY total_uses DESC, unique_tools DESC, updated_at ASC
         ) AS rank
       FROM visitor_profiles
       ORDER BY total_uses DESC, unique_tools DESC, updated_at ASC
       LIMIT $1`,
      [limit]
    ),
  ]);

  const me = meRes.rows[0]!;
  const totalVisitors = Number(countRes.rows[0]?.total ?? 1);

  const leaderboard: LeaderboardEntry[] = topRes.rows.map((row) => ({
    rank: Number(row.rank),
    displayName: row.display_name,
    avatarColor: row.avatar_color,
    totalUses: row.total_uses,
    uniqueTools: row.unique_tools,
    streakDays: row.streak_days,
    tierName: computeVisitorTier(row.total_uses).name,
    isCurrentUser: row.visitor_id === visitorId,
  }));

  return {
    profile: {
      visitorId: me.visitor_id,
      displayName: me.display_name,
      avatarColor: me.avatar_color,
      totalUses: me.total_uses,
      uniqueTools: me.unique_tools,
      streakDays: me.streak_days,
      lastToolSlug: me.last_tool_slug,
      rank: Number(me.rank),
      totalVisitors,
      tier: computeVisitorTier(me.total_uses),
    },
    leaderboard,
  };
}

export async function recordVisitorToolUse(
  visitorId: string,
  toolSlug: string
): Promise<{ incremented: boolean; profile: VisitorProfile; leaderboard: LeaderboardEntry[] }> {
  await ensureVisitorRow(visitorId);
  const cleanSlug = toolSlug.trim().toLowerCase().slice(0, 96);

  if (!isDatabaseConfigured()) {
    const store = getMemStore();
    const me = store.get(visitorId)!;
    const now = Date.now();
    const lastAt = me.lastToolAt.get(cleanSlug) ?? 0;

    if (now - lastAt < TOOL_COOLDOWN_MS) {
      const dash = await getVisitorDashboard(visitorId);
      return { incremented: false, ...dash };
    }

    const today = todayDateStr();
    if (me.lastActiveDate !== today) {
      me.streakDays = me.lastActiveDate === yesterdayDateStr() ? me.streakDays + 1 : 1;
      me.lastActiveDate = today;
    }

    me.totalUses += 1;
    me.uniqueTools.add(cleanSlug);
    me.lastToolAt.set(cleanSlug, now);
    me.lastToolSlug = cleanSlug;
    me.updatedAt = now;

    const dash = await getVisitorDashboard(visitorId);
    return { incremented: true, ...dash };
  }

  const pool = getPgPool();
  const recentRes = await pool.query<{ last_used_at: Date }>(
    `SELECT last_used_at FROM visitor_tool_history
     WHERE visitor_id = $1 AND tool_slug = $2`,
    [visitorId, cleanSlug]
  );

  const lastUsed = recentRes.rows[0]?.last_used_at;
  if (lastUsed && Date.now() - new Date(lastUsed).getTime() < TOOL_COOLDOWN_MS) {
    const dash = await getVisitorDashboard(visitorId);
    return { incremented: false, ...dash };
  }

  await pool.query(
    `INSERT INTO visitor_tool_history (visitor_id, tool_slug, use_count, last_used_at)
     VALUES ($1, $2, 1, NOW())
     ON CONFLICT (visitor_id, tool_slug)
     DO UPDATE SET use_count = visitor_tool_history.use_count + 1, last_used_at = NOW()`,
    [visitorId, cleanSlug]
  );

  await pool.query(
    `UPDATE visitor_profiles
     SET
       total_uses = total_uses + 1,
       unique_tools = (
         SELECT COUNT(*)::int FROM visitor_tool_history WHERE visitor_id = $1
       ),
       last_tool_slug = $2,
       streak_days = CASE
         WHEN last_active_date = CURRENT_DATE THEN streak_days
         WHEN last_active_date = CURRENT_DATE - INTERVAL '1 day' THEN streak_days + 1
         ELSE 1
       END,
       last_active_date = CURRENT_DATE,
       updated_at = NOW()
     WHERE visitor_id = $1`,
    [visitorId, cleanSlug]
  );

  const dash = await getVisitorDashboard(visitorId);
  return { incremented: true, ...dash };
}

export async function updateVisitorDisplayName(
  visitorId: string,
  rawName: string
): Promise<{ profile: VisitorProfile; leaderboard: LeaderboardEntry[] }> {
  await ensureVisitorRow(visitorId);
  const cleanName = sanitizeDisplayName(rawName);
  if (!cleanName || cleanName.length < 2) {
    throw new Error("Display name must be at least 2 characters.");
  }

  if (!isDatabaseConfigured()) {
    const store = getMemStore();
    const me = store.get(visitorId)!;
    me.displayName = cleanName;
    me.updatedAt = Date.now();
    return getVisitorDashboard(visitorId);
  }

  const pool = getPgPool();
  await pool.query(
    `UPDATE visitor_profiles
     SET display_name = $2, updated_at = NOW()
     WHERE visitor_id = $1`,
    [visitorId, cleanName]
  );

  return getVisitorDashboard(visitorId);
}
