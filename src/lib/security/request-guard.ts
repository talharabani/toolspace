import { NextResponse } from "next/server";

export type JsonParseResult =
  | { ok: true; data: unknown }
  | { ok: false; response: NextResponse };

/**
 * Safely parses JSON request bodies with a strict byte-size limit to prevent
 * oversized payload memory exhaustion under high concurrency.
 */
export async function parseJsonBody(
  request: Request,
  maxBytes = 65_536
): Promise<JsonParseResult> {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declared = Number(contentLengthHeader);
    if (!Number.isNaN(declared) && declared > maxBytes) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: "Request payload exceeds size limit." },
          { status: 413, headers: { "Cache-Control": "no-store" } }
        ),
      };
    }
  }

  try {
    const rawText = await request.text();
    if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: "Request payload exceeds size limit." },
          { status: 413, headers: { "Cache-Control": "no-store" } }
        ),
      };
    }
    if (!rawText.trim()) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: "Empty request body." },
          { status: 400, headers: { "Cache-Control": "no-store" } }
        ),
      };
    }
    return { ok: true, data: JSON.parse(rawText) as unknown };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Invalid JSON body." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      ),
    };
  }
}
