import { NextResponse } from "next/server";
import { z } from "zod";
import { isSupportedLocale, LOCALE_MAP } from "@/config/i18n";
import { callInferwayFallback } from "@/lib/ai/inferway-client";
import { checkRateLimit, getClientIp, rateLimitHeaders } from "@/lib/security/rate-limiter";
import { parseJsonBody } from "@/lib/security/request-guard";

const requestSchema = z.object({
  targetLocale: z.string().min(2).max(5),
  texts: z.array(z.string().min(1).max(600)).min(1).max(60),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`ui-translate:${ip}`, 45, 60_000);
  const rlHeaders = rateLimitHeaders(rate);

  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded." },
      { status: 429, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const parsedBody = await parseJsonBody(request, 32_768);
  if (!parsedBody.ok) return parsedBody.response;

  const validated = requestSchema.safeParse(parsedBody.data);
  if (!validated.success) {
    return NextResponse.json(
      { error: "Invalid translation payload." },
      { status: 400, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const { targetLocale, texts } = validated.data;
  if (!isSupportedLocale(targetLocale) || targetLocale === "en") {
    return NextResponse.json(
      { translations: texts },
      { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const targetMeta = LOCALE_MAP[targetLocale];
  const systemPrompt = `You are a professional UI/UX translator. Translate the given JSON array of English UI strings into ${targetMeta.name} (${targetMeta.nativeName}).
Rules:
1. Return ONLY a valid JSON object: {"translations": ["...", "..."]} with the EXACT same array length (${texts.length}) and order.
2. Keep brand names ("Toolspace", "PDF", "CSV", "PNG", "JPG", "WebP", "HEIC", "SVG", "QR", "URL", "JSON", "HTML", "CSS", "Groq", "DNS", "MX", "LESCO") natural or untranslated where standard in ${targetMeta.name}.
3. Keep translations concise, natural, and idiomatic for a web utility interface. Do not add extra explanations.`;

  const userPrompt = JSON.stringify(texts);
  const groqKey = process.env.GROQ_API_KEY?.trim();

  if (groqKey) {
    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.1,
          max_tokens: 4000,
          response_format: { type: "json_object" },
        }),
        signal: AbortSignal.timeout(12_000),
      });

      if (response.ok) {
        const payload = (await response.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const raw = payload.choices?.[0]?.message?.content;
        if (raw) {
          const parsed = JSON.parse(raw) as { translations?: unknown };
          if (
            Array.isArray(parsed.translations) &&
            parsed.translations.length === texts.length
          ) {
            return NextResponse.json(
              {
                translations: parsed.translations.map((item, idx) =>
                  typeof item === "string" && item.trim() ? item : texts[idx]
                ),
              },
              { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
            );
          }
        }
      }
    } catch {
      // Fall through to Inferway fallback
    }
  }

  // Secondary fallback: Inferway
  if (process.env.INFERWAY_API_KEY?.trim()) {
    const inferway = await callInferwayFallback({
      systemPrompt,
      userContent: userPrompt,
      temperature: 0.1,
      jsonObject: true,
    });

    if (inferway) {
      try {
        const cleaned = inferway.content
          .replace(/^```json\s*/i, "")
          .replace(/^```\s*/i, "")
          .replace(/```$/i, "")
          .trim();
        const parsed = JSON.parse(cleaned) as { translations?: unknown };
        if (
          Array.isArray(parsed.translations) &&
          parsed.translations.length === texts.length
        ) {
          return NextResponse.json(
            {
              translations: parsed.translations.map((item, idx) =>
                typeof item === "string" && item.trim() ? item : texts[idx]
              ),
            },
            { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
          );
        }
      } catch {
        // Fallback to original texts below
      }
    }
  }

  return NextResponse.json(
    { translations: texts },
    { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
  );
}
