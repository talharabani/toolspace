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
    return NextResponse.redirect(`${baseToolUrl}?oauth_error=tiktok_denied`);
  }

  const cookieStore = await cookies();
  const expectedState = cookieStore.get("tt_oauth_state")?.value;
  const codeVerifier = cookieStore.get("tt_oauth_verifier")?.value;
  if (!expectedState || expectedState !== state || !codeVerifier) {
    return NextResponse.redirect(`${baseToolUrl}?oauth_error=invalid_state`);
  }

  const clientKey = process.env.TIKTOK_CLIENT_KEY?.trim();
  const clientSecret = process.env.TIKTOK_CLIENT_SECRET?.trim();
  if (!clientKey || !clientSecret || !isDatabaseConfigured()) {
    return NextResponse.redirect(`${baseToolUrl}?oauth_error=server_unconfigured`);
  }

  try {
    const redirectUri = `${siteConfig.url}/api/tools/reel-oauth/tiktok/callback`;
    const body = new URLSearchParams({
      client_key: clientKey,
      client_secret: clientSecret,
      code,
      grant_type: "authorization_code",
      redirect_uri: redirectUri,
      code_verifier: codeVerifier,
    });

    const tokenRes = await fetch("https://open.tiktokapis.com/v2/oauth/token/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      signal: AbortSignal.timeout(10_000),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(`${baseToolUrl}?oauth_error=tiktok_token_failed`);
    }

    const tokenJson = (await tokenRes.json()) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      open_id?: string;
      scope?: string;
    };

    if (!tokenJson.access_token || !tokenJson.open_id) {
      return NextResponse.redirect(`${baseToolUrl}?oauth_error=missing_tiktok_token`);
    }

    // Fetch user display name
    let username = tokenJson.open_id;
    const userRes = await fetch(
      "https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name,username",
      {
        headers: { Authorization: `Bearer ${tokenJson.access_token}` },
        signal: AbortSignal.timeout(8_000),
      }
    );
    if (userRes.ok) {
      const userJson = (await userRes.json()) as {
        data?: { user?: { username?: string; display_name?: string } };
      };
      username =
        userJson.data?.user?.username ||
        userJson.data?.user?.display_name ||
        tokenJson.open_id;
    }

    await ensureReelTables();
    const { sessionId, isNew } = await getOrCreateReelSessionId();
    const encAccess = encryptToken(tokenJson.access_token);
    const encRefresh = tokenJson.refresh_token
      ? encryptToken(tokenJson.refresh_token)
      : null;
    const expiresAt = new Date(Date.now() + (tokenJson.expires_in ?? 86400) * 1000);

    const pool = getPgPool();
    await pool.query(
      `INSERT INTO reel_oauth_connections
        (session_id, platform, account_id, account_username, account_type, encrypted_access_token, encrypted_refresh_token, token_expires_at, scopes, status)
       VALUES ($1, 'tiktok', $2, $3, 'creator', $4, $5, $6, $7, 'active')
       ON CONFLICT (session_id, platform, account_id)
       DO UPDATE SET
         account_username = EXCLUDED.account_username,
         encrypted_access_token = EXCLUDED.encrypted_access_token,
         encrypted_refresh_token = EXCLUDED.encrypted_refresh_token,
         token_expires_at = EXCLUDED.token_expires_at,
         status = 'active',
         updated_at = NOW()`,
      [
        sessionId,
        tokenJson.open_id,
        username,
        encAccess,
        encRefresh,
        expiresAt.toISOString(),
        tokenJson.scope || "user.info.basic,video.list",
      ]
    );

    const res = NextResponse.redirect(`${baseToolUrl}?connected=tiktok`);
    res.cookies.delete("tt_oauth_state");
    res.cookies.delete("tt_oauth_verifier");
    if (isNew) {
      attachReelSessionCookie(res.headers, sessionId);
    }
    return res;
  } catch {
    return NextResponse.redirect(`${baseToolUrl}?oauth_error=tiktok_failed`);
  }
}
