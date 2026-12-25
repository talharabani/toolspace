# Reel Analyzer & Auto DM — Deployment & App Review Checklist

## 1. Required Environment Variables (Vercel / Production)

Set these in **Vercel Project Settings -> Environment Variables** (never commit to `.env` or Git):

```env
# PostgreSQL (Neon / Supabase / Vercel Postgres)
DATABASE_URL=postgresql://user:password@host:5432/dbname?sslmode=require

# 32-byte AES-256-GCM key (generate with: openssl rand -hex 32)
TOKEN_ENCRYPTION_KEY=

# Meta / Instagram App Credentials
META_APP_ID=
META_APP_SECRET=
META_CLIENT_TOKEN=
META_WEBHOOK_VERIFY_TOKEN=

# TikTok Developer App Credentials
TIKTOK_CLIENT_KEY=
TIKTOK_CLIENT_SECRET=
```

## 2. Database Setup
Run `docs/sql/reel_analyzer_schema.sql` against your PostgreSQL database (or let `ensureReelTables()` auto-create tables on first connection).

## 3. Meta (Instagram) App Review Checklist
1. **App Type**: Business App in Meta for Developers.
2. **OAuth Redirect URI**: `https://your-domain.com/api/tools/reel-oauth/instagram/callback`
3. **Data Deletion Callback URL**: `https://your-domain.com/api/webhooks/meta/data-deletion`
4. **Privacy Policy URL**: `https://your-domain.com/privacy-policy`
5. **Webhook URL**: `https://your-domain.com/api/webhooks/meta` (subscribe to `instagram` -> `comments` field).
6. **Permissions to Request**:
   - `instagram_basic`
   - `instagram_manage_insights`
   - `instagram_manage_comments`
   - `instagram_manage_messages`
   - `pages_show_list`
   - `pages_read_engagement`
7. **Screencast**: Record logging in with a test Business/Creator IG account, viewing Insights, creating a keyword Auto DM rule, commenting on a test Reel, and showing the 1-per-comment Private Reply DM + Pause/Disconnect flow.

## 4. TikTok Developer App Review Checklist
1. **Products**: Login Kit + Display API.
2. **OAuth Redirect URI**: `https://your-domain.com/api/tools/reel-oauth/tiktok/callback`
3. **Scopes**: `user.info.basic`, `video.list`.
4. **Note**: Auto DM is intentionally omitted for TikTok because TikTok's official public API does not permit automated DM replies to comments.
