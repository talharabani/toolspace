import { NextResponse } from "next/server";
import { z } from "zod";
import { callInferwayFallback } from "@/lib/ai/inferway-client";
import {
  checkRateLimit,
  getClientIp,
  rateLimitHeaders,
} from "@/lib/security/rate-limiter";
import { parseJsonBody } from "@/lib/security/request-guard";

const reportAiSchema = z.object({
  platform: z.enum(["tiktok", "instagram", "facebook"]),
  title: z.string().max(300).optional(),
  caption: z.string().max(1500).optional(),
  views: z.number().nonnegative().nullable(),
  likes: z.number().nonnegative().nullable(),
  comments: z.number().nonnegative().nullable(),
  shares: z.number().nonnegative().nullable(),
  reach: z.number().nonnegative().nullable(),
  saves: z.number().nonnegative().nullable(),
  avgWatchTimeSec: z.number().nonnegative().nullable(),
  durationSec: z.number().positive().nullable(),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`reel-report-ai:${ip}`, 15, 60_000);
  const rlHeaders = rateLimitHeaders(rate);

  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait a minute." },
      { status: 429, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const parsedBody = await parseJsonBody(request, 16_384);
  if (!parsedBody.ok) return parsedBody.response;

  const validated = reportAiSchema.safeParse(parsedBody.data);
  if (!validated.success) {
    return NextResponse.json(
      { error: "Invalid metrics payload." },
      { status: 400, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const d = validated.data;
  if (d.views === null && d.likes === null && d.comments === null) {
    return NextResponse.json(
      { error: "Provide at least Views or interaction metrics before requesting AI suggestions." },
      { status: 400, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const systemPrompt = `You are a short-form video strategist. Analyze ONLY the real metrics provided by the user.
Rules:
1. Never invent, assume, or hallucinate missing numbers.
2. Do NOT judge retention or traffic sources unless avgWatchTimeSec and durationSec are explicitly provided (non-null).
3. Return ONLY valid JSON: {"suggestions": ["...", "...", "..."]} with 3 to 5 specific, actionable fixes tied directly to the provided numbers.`;

  const userContent = JSON.stringify(d, null, 2);
  const groqKey = process.env.GROQ_API_KEY?.trim();

  if (groqKey) {
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userContent },
          ],
          temperature: 0.2,
          max_tokens: 800,
          response_format: { type: "json_object" },
        }),
        signal: AbortSignal.timeout(15_000),
      });

      if (res.ok) {
        const json = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const raw = json.choices?.[0]?.message?.content;
        if (raw) {
          const parsed = JSON.parse(raw) as { suggestions?: unknown };
          if (Array.isArray(parsed.suggestions)) {
            return NextResponse.json(
              {
                label: "AI Suggestions (based only on confirmed metrics)",
                suggestions: parsed.suggestions
                  .filter((s): s is string => typeof s === "string" && s.trim().length > 0)
                  .slice(0, 5),
              },
              { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
            );
          }
        }
      }
    } catch {
      // Fall through to Inferway
    }
  }

  if (process.env.INFERWAY_API_KEY?.trim()) {
    const fallback = await callInferwayFallback({
      systemPrompt,
      userContent,
      temperature: 0.2,
      jsonObject: true,
    });
    if (fallback) {
      try {
        const cleaned = fallback.content
          .replace(/^```json\s*/i, "")
          .replace(/^```\s*/i, "")
          .replace(/```$/i, "")
          .trim();
        const parsed = JSON.parse(cleaned) as { suggestions?: unknown };
        if (Array.isArray(parsed.suggestions)) {
          return NextResponse.json(
            {
              label: "AI Suggestions (based only on confirmed metrics)",
              suggestions: parsed.suggestions
                .filter((s): s is string => typeof s === "string" && s.trim().length > 0)
                .slice(0, 5),
            },
            { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
          );
        }
      } catch {
        // Ignore parse error
      }
    }
  }

  return NextResponse.json(
    { error: "AI suggestions service is temporarily unavailable." },
    { status: 503, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
  );
}
