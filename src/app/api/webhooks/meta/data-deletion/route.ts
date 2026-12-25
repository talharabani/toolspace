import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";
import { ensureReelTables, getPgPool, isDatabaseConfigured } from "@/lib/db/postgres";

function parseSignedRequest(signedRequest: string, appSecret: string): { user_id?: string } | null {
  const [encodedSig, payload] = signedRequest.split(".");
  if (!encodedSig || !payload) return null;

  const expectedSig = crypto
    .createHmac("sha256", appSecret)
    .update(payload)
    .digest("base64url");

  const a = Buffer.from(encodedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const json = Buffer.from(payload, "base64url").toString("utf8");
    return JSON.parse(json) as { user_id?: string };
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const appSecret = process.env.META_APP_SECRET?.trim();
  if (!appSecret) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const form = await request.formData();
  const signedRequest = form.get("signed_request");
  if (typeof signedRequest !== "string") {
    return NextResponse.json({ error: "Missing signed_request" }, { status: 400 });
  }

  const data = parseSignedRequest(signedRequest, appSecret);
  if (!data) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 403 });
  }

  const confirmationCode = crypto.randomBytes(8).toString("hex").toUpperCase();

  if (data.user_id && isDatabaseConfigured()) {
    await ensureReelTables();
    const pool = getPgPool();
    await pool.query(
      `DELETE FROM reel_oauth_connections WHERE account_id = $1`,
      [data.user_id]
    );
  }

  return NextResponse.json({
    url: `${siteConfig.url}/privacy-policy#data-deletion`,
    confirmation_code: confirmationCode,
  });
}
