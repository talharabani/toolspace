import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { detectLocaleFromHeaders, GEO_COOKIE_NAME } from "@/config/i18n";

export function proxy(request: NextRequest) {
  // Block diagnostic/trace HTTP methods that can be abused in XST attacks
  if (request.method === "TRACE" || request.method === "TRACK") {
    return new NextResponse("Method Not Allowed", { status: 405 });
  }

  const response = NextResponse.next();

  // Set geo/browser-detected language hint cookie when user hasn't picked one manually
  const hasExplicitPref = request.cookies.has("toolspace_lang");
  if (!hasExplicitPref) {
    const country =
      request.headers.get("x-vercel-ip-country") ??
      request.headers.get("cf-ipcountry") ??
      null;
    const acceptLang = request.headers.get("accept-language");
    const detected = detectLocaleFromHeaders(country, acceptLang);

    if (request.cookies.get(GEO_COOKIE_NAME)?.value !== detected) {
      response.cookies.set(GEO_COOKIE_NAME, detected, {
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
      });
    }
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except static assets and Next.js internals.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)",
  ],
};
