import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";
import {
  attachReelSessionCookie,
  ensureReelTables,
  getOrCreateReelSessionId,
  getPgPool,
  isDatabaseConfigured,
} from "@/lib/db/postgres";
import { encryptToken } from "@/lib/security/token-crypto";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const errorParam = searchParams.get("error");
  const baseToolUrl = `${siteConfig.url}/reel-analyzer-auto-dm`;

  if (errorParam || !code || !state) {
    return NextResponse.redirect(`${baseToolUrl}?oauth_error=instagram_denied`);
  }

  const cookieStore = await cookies();
  const expectedState = cookieStore.get("ig_oauth_state")?.value;
  if (!expectedState || expectedState !== state) {
    return NextResponse.redirect(`${baseToolUrl}?oauth_error=invalid_state`);
  }

  const appId = process.env.META_APP_ID?.trim();
  const appSecret = process.env.META_APP_SECRET?.trim();
  if (!appId || !appSecret || !isDatabaseConfigured()) {
    return NextResponse.redirect(`${baseToolUrl}?oauth_error=server_unconfigured`);
  }

  try {
    const redirectUri = `${siteConfig.url}/api/tools/reel-oauth/instagram/callback`;
    const tokenUrl = new URL("https://graph.facebook.com/v21.0/oauth/access_token");
    tokenUrl.searchParams.set("client_id", appId);
    tokenUrl.searchParams.set("client_secret", appSecret);
    tokenUrl.searchParams.set("redirect_uri", redirectUri);
    tokenUrl.searchParams.set("code", code);

    const tokenRes = await fetch(tokenUrl.toString(), {
      signal: AbortSignal.timeout(10_000),
    });
    if (!tokenRes.ok) {
      return NextResponse.redirect(`${baseToolUrl}?oauth_error=token_exchange_failed`);
    }
    const tokenJson = (await tokenRes.json()) as {
      access_token?: string;
      expires_in?: number;
    };
    if (!tokenJson.access_token) {
      return NextResponse.redirect(`${baseToolUrl}?oauth_error=missing_token`);
    }

    // Exchange for long-lived token (60 days)
    let finalToken = tokenJson.access_token;
    let expiresIn = tokenJson.expires_in ?? 3600;
    const longUrl = new URL("https://graph.facebook.com/v21.0/oauth/access_token");
    longUrl.searchParams.set("grant_type", "fb_exchange_token");
    longUrl.searchParams.set("client_id", appId);
    longUrl.searchParams.set("client_secret", appSecret);
    longUrl.searchParams.set("fb_exchange_token", tokenJson.access_token);
    const longRes = await fetch(longUrl.toString(), {
      signal: AbortSignal.timeout(10_000),
    });
    if (longRes.ok) {
      const longJson = (await longRes.json()) as {
        access_token?: string;
        expires_in?: number;
      };
      if (longJson.access_token) {
        finalToken = longJson.access_token;
        expiresIn = longJson.expires_in ?? 5_184_000;
      }
    }

    // Fetch linked Instagram Business/Creator accounts via Facebook Pages
    const accountsUrl = new URL("https://graph.facebook.com/v21.0/me/accounts");
    accountsUrl.searchParams.set(
      "fields",
      "id,name,instagram_business_account{id,username}"
    );
    accountsUrl.searchParams.set("access_token", finalToken);
    const accRes = await fetch(accountsUrl.toString(), {
      signal: AbortSignal.timeout(10_000),
    });
    if (!accRes.ok) {
      return NextResponse.redirect(`${baseToolUrl}?oauth_error=no_pages_access`);
    }

    const accJson = (await accRes.json()) as {
      data?: Array<{
        id: string;
        name: string;
        instagram_business_account?: { id: string; username?: string };
      }>;
    };
    const igAccount = accJson.data?.find((p) => p.instagram_business_account?.id)
      ?.instagram_business_account;
    if (!igAccount?.id) {
      return NextResponse.redirect(
        `${baseToolUrl}?oauth_error=no_instagram_business_account`
      );
    }

    await ensureReelTables();
    const { sessionId, isNew } = await getOrCreateReelSessionId();
    const encrypted = encryptToken(finalToken);
    const expiresAt = new Date(Date.now() + expiresIn * 1000);

    const pool = getPgPool();
    await pool.query(
      `INSERT INTO reel_oauth_connections
        (session_id, platform, account_id, account_username, account_type, encrypted_access_token, token_expires_at, scopes, status)
       VALUES ($1, 'instagram', $2, $3, 'business_creator', $4, $5, $6, 'active')
       ON CONFLICT (session_id, platform, account_id)
       DO UPDATE SET
         account_username = EXCLUDED.account_username,
         encrypted_access_token = EXCLUDED.encrypted_access_token,
         token_expires_at = EXCLUDED.token_expires_at,
         status = 'active',
         updated_at = NOW()`,
      [
        sessionId,
        igAccount.id,
        igAccount.username || igAccount.id,
        encrypted,
        expiresAt.toISOString(),
        "instagram_basic,instagram_manage_insights,instagram_manage_comments,instagram_manage_messages",
      ]
    );

    const res = NextResponse.redirect(`${baseToolUrl}?connected=instagram`);
    res.cookies.delete("ig_oauth_state");
    if (isNew) {
      attachReelSessionCookie(res.headers, sessionId);
    }
    return res;
  } catch {
    return NextResponse.redirect(`${baseToolUrl}?oauth_error=instagram_failed`);
  }
}
