import { NextResponse } from "next/server";
import { z } from "zod";
import { callInferwayFallback } from "@/lib/ai/inferway-client";
import {
  checkRateLimit,
  getClientIp,
  rateLimitHeaders,
} from "@/lib/security/rate-limiter";
import { parseJsonBody } from "@/lib/security/request-guard";

const LANG_NAME_REGEX = /^[\p{L}\s\-()]{2,40}$/u;

const schema = z.object({
  text: z.string().min(1, "Enter text to translate.").max(12_000),
  sourceLang: z
    .string()
    .regex(LANG_NAME_REGEX, "Invalid source language.")
    .default("Auto-detect"),
  targetLang: z.string().regex(LANG_NAME_REGEX, "Invalid target language."),
});

const GROQ_MODELS = [
  "openai/gpt-oss-120b",
  "qwen/qwen3.8-27b",
  "openai/gpt-oss-20b",
];

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`groq-translate:${ip}`, 20, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many translation requests. Please wait a minute." },
      {
        status: 429,
        headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" },
      }
    );
  }

  const parsedBody = await parseJsonBody(request, 32_768);
  if (!parsedBody.ok) return parsedBody.response;

  const parsed = schema.safeParse(parsedBody.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { text, sourceLang, targetLang } = parsed.data;
  const systemPrompt = `You are a precise professional translator. Translate the user's text from ${sourceLang} into ${targetLang}. Preserve formatting, line breaks, and tone. Output ONLY the translated text without commentary or quotes.`;

  const groqKey = process.env.GROQ_API_KEY?.trim();

  if (groqKey) {
    for (const model of GROQ_MODELS) {
      try {
        const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          signal: AbortSignal.timeout(20_000),
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${groqKey}`,
          },
          body: JSON.stringify({
            model,
            temperature: 0.2,
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: text },
            ],
          }),
        });

        if (!res.ok) {
          if (res.status === 404 || res.status === 400) continue;
          break;
        }

        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const translated = data.choices?.[0]?.message?.content?.trim();
        if (translated) {
          return NextResponse.json(
            { translated, model },
            { headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" } }
          );
        }
      } catch {
        // Try next fallback model or Inferway
      }
    }
  }

  // Secondary fallback: Inferway API
  const inferwayRes = await callInferwayFallback({
    systemPrompt,
    userContent: text,
    temperature: 0.2,
  });
  if (inferwayRes) {
    return NextResponse.json(
      { translated: inferwayRes.content, model: inferwayRes.model },
      { headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" } }
    );
  }

  if (!groqKey && !process.env.INFERWAY_API_KEY?.trim()) {
    return NextResponse.json(
      {
        error:
          "Translation service is temporarily unavailable because no API key is configured.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { error: "Translation service could not complete the request. Please try again." },
    { status: 502, headers: { "Cache-Control": "no-store" } }
  );
}
