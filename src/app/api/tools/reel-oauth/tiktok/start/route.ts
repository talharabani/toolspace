import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";
import { isDatabaseConfigured } from "@/lib/db/postgres";
import { isTokenEncryptionConfigured } from "@/lib/security/token-crypto";

export async function GET() {
  const clientKey = process.env.TIKTOK_CLIENT_KEY?.trim();
  const clientSecret = process.env.TIKTOK_CLIENT_SECRET?.trim();

  if (
    !clientKey ||
    !clientSecret ||
    !isDatabaseConfigured() ||
    !isTokenEncryptionConfigured()
  ) {
    return NextResponse.json(
      {
        error:
          "TikTok OAuth is not configured on the server (requires TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET, DATABASE_URL, and TOKEN_ENCRYPTION_KEY).",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const state = crypto.randomBytes(24).toString("hex");
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");

  const redirectUri = `${siteConfig.url}/api/tools/reel-oauth/tiktok/callback`;
  const authUrl = new URL("https://www.tiktok.com/v2/auth/authorize/");
  authUrl.searchParams.set("client_key", clientKey);
  authUrl.searchParams.set("scope", "user.info.basic,video.list");
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("code_challenge", codeChallenge);
  authUrl.searchParams.set("code_challenge_method", "S256");

  const res = NextResponse.redirect(authUrl);
  const secure = process.env.NODE_ENV === "production";
  res.cookies.set("tt_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 600,
  });
  res.cookies.set("tt_oauth_verifier", codeVerifier, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 600,
  });
  return res;
}
