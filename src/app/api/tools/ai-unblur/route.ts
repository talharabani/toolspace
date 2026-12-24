import { NextResponse } from "next/server";
import { z } from "zod";
import {
  checkRateLimit,
  getClientIp,
  rateLimitHeaders,
} from "@/lib/security/rate-limiter";
import { parseJsonBody } from "@/lib/security/request-guard";
import { resolveAndValidatePublicHost } from "@/lib/security/url-validator";

const MAX_OUTPUT_IMAGE_BYTES = 12 * 1024 * 1024;

const schema = z.object({
  imageDataUrl: z
    .string()
    .regex(
      /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/,
      "Invalid image format. Use PNG, JPG, or WebP."
    )
    .max(6_000_000, "Image must be under 4.5 MB for AI restoration."),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`ai-unblur:${ip}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute." },
      {
        status: 429,
        headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" },
      }
    );
  }

  const parsedBody = await parseJsonBody(request, 6_500_000);
  if (!parsedBody.ok) return parsedBody.response;

  const parsed = schema.safeParse(parsedBody.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid image input." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const replicateToken = process.env.REPLICATE_API_TOKEN?.trim();
  const hfToken = process.env.HF_TOKEN?.trim();

  if (!replicateToken && !hfToken) {
    return NextResponse.json(
      { mode: "needs-api-key" },
      { headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" } }
    );
  }

  const { imageDataUrl } = parsed.data;

  if (replicateToken) {
    try {
      const predRes = await fetch(
        "https://api.replicate.com/v1/models/tencentarc/gfpgan/predictions",
        {
          method: "POST",
          signal: AbortSignal.timeout(45_000),
          headers: {
            Authorization: `Bearer ${replicateToken}`,
            "Content-Type": "application/json",
            Prefer: "wait=40",
          },
          body: JSON.stringify({
            input: {
              img: imageDataUrl,
              version: "v1.4",
              scale: 2,
            },
          }),
        }
      );

      if (predRes.ok) {
        const predJson = (await predRes.json()) as {
          status?: string;
          output?: string;
        };
        if (predJson.status === "succeeded" && typeof predJson.output === "string") {
          let outUrl: URL | null = null;
          try {
            outUrl = new URL(predJson.output);
          } catch {
            outUrl = null;
          }
          if (
            outUrl &&
            outUrl.protocol === "https:" &&
            !outUrl.username &&
            !outUrl.password
          ) {
            const hostCheck = await resolveAndValidatePublicHost(outUrl.hostname);
            if (hostCheck.ok) {
              const outImgRes = await fetch(outUrl.toString(), {
                redirect: "error",
                signal: AbortSignal.timeout(15_000),
              });
              const contentType = outImgRes.headers.get("content-type") || "";
              const declaredLen = Number(outImgRes.headers.get("content-length") || "0");
              if (
                outImgRes.ok &&
                contentType.startsWith("image/") &&
                (Number.isNaN(declaredLen) || declaredLen <= MAX_OUTPUT_IMAGE_BYTES)
              ) {
                const buf = await outImgRes.arrayBuffer();
                if (buf.byteLength <= MAX_OUTPUT_IMAGE_BYTES) {
                  const b64 = Buffer.from(buf).toString("base64");
                  return NextResponse.json(
                    {
                      mode: "ai-restored",
                      provider: "gfpgan",
                      imageDataUrl: `data:${contentType};base64,${b64}`,
                    },
                    { headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" } }
                  );
                }
              }
            }
          }
        }
      }
    } catch {
      // Fall through to HF or local fallback
    }
  }

  if (hfToken) {
    try {
      const base64Data = imageDataUrl.split(",")[1];
      const imgBuffer = Buffer.from(base64Data, "base64");
      const hfRes = await fetch(
        "https://router.huggingface.co/hf-inference/models/caidas/swin2SR-realworld-sr-x4-64-bsrgan-psnr",
        {
          method: "POST",
          signal: AbortSignal.timeout(40_000),
          headers: {
            Authorization: `Bearer ${hfToken}`,
            "Content-Type": "application/octet-stream",
          },
          body: imgBuffer,
        }
      );
      if (hfRes.ok) {
        const outBuf = await hfRes.arrayBuffer();
        const ct = hfRes.headers.get("content-type") || "image/png";
        const outB64 = Buffer.from(outBuf).toString("base64");
        return NextResponse.json(
          {
            mode: "ai-restored",
            provider: "huggingface",
            imageDataUrl: `data:${ct};base64,${outB64}`,
          },
          { headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" } }
        );
      }
    } catch {
      // Fall through to local fallback
    }
  }

  return NextResponse.json(
    { mode: "ai-unavailable" },
    { headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" } }
  );
}
