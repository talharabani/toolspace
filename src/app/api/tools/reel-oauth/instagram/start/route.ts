import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";
import { isDatabaseConfigured } from "@/lib/db/postgres";
import { isTokenEncryptionConfigured } from "@/lib/security/token-crypto";

export async function GET() {
  const appId = process.env.META_APP_ID?.trim();
  const appSecret = process.env.META_APP_SECRET?.trim();

  if (!appId || !appSecret || !isDatabaseConfigured() || !isTokenEncryptionConfigured()) {
    return NextResponse.json(
      {
        error:
          "Instagram OAuth is not configured on the server (requires META_APP_ID, META_APP_SECRET, DATABASE_URL, and TOKEN_ENCRYPTION_KEY).",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const state = crypto.randomBytes(24).toString("hex");
  const redirectUri = `${siteConfig.url}/api/tools/reel-oauth/instagram/callback`;
  const scopes = [
    "instagram_basic",
    "instagram_manage_insights",
    "instagram_manage_comments",
    "instagram_manage_messages",
    "pages_show_list",
    "pages_read_engagement",
  ].join(",");

  const authUrl = new URL("https://www.facebook.com/v21.0/dialog/oauth");
  authUrl.searchParams.set("client_id", appId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("scope", scopes);
  authUrl.searchParams.set("response_type", "code");

  const res = NextResponse.redirect(authUrl);
  const secure = process.env.NODE_ENV === "production";
  res.cookies.set("ig_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 600,
  });
  return res;
}
