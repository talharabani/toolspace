import { NextResponse } from "next/server";
import { z } from "zod";
import { callInferwayFallback } from "@/lib/ai/inferway-client";
import {
  checkRateLimit,
  getClientIp,
  rateLimitHeaders,
} from "@/lib/security/rate-limiter";
import { parseJsonBody } from "@/lib/security/request-guard";

const schema = z.object({
  action: z.enum(["paraphrase", "rewrite", "grammar"]),
  text: z.string().min(1, "Enter text to process.").max(12_000),
  mode: z
    .enum(["standard", "fluency", "formal", "simple", "concise"])
    .default("standard"),
});

const GROQ_MODELS = [
  "openai/gpt-oss-120b",
  "qwen/qwen3.8-27b",
  "openai/gpt-oss-20b",
];

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`groq-writing:${ip}`, 25, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many writing requests. Please wait a minute." },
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

  const groqKey = process.env.GROQ_API_KEY?.trim();

  const { action, text, mode } = parsed.data;

  const systemPrompt =
    action === "paraphrase"
      ? `You are a skilled editor. Paraphrase the user's text in a "${mode}" style while preserving the exact meaning. You MUST reword the phrasing so the output is genuinely rewritten, not identical. Output ONLY the paraphrased text with no commentary or quotes.`
      : action === "rewrite"
        ? `You are a skilled sentence rewriter. Rewrite each sentence of the user's text in a "${mode}" tone so it reads naturally and clearly with fresh phrasing. Preserve sentence count and meaning. Return ONLY valid JSON in the exact format: {"sentences": ["rewritten sentence 1", ...]}.`
        : `You are an expert English grammar and spelling checker. Analyze the user's text for all grammar, subject-verb agreement, tense, punctuation, spelling, and contraction errors (such as "I has", "dont", "he don't", etc.). Return ONLY valid JSON in the exact format: {"correctedText": "fully corrected text", "issues": [{"title": "short rule name", "original": "erroneous snippet", "suggestion": "corrected snippet", "explanation": "brief reason"}]}. If there are genuinely no errors, return {"correctedText": original, "issues": []}.`;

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
            temperature: action === "grammar" ? 0.1 : 0.4,
            ...(action !== "paraphrase"
              ? { response_format: { type: "json_object" } }
              : {}),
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
        const raw = data.choices?.[0]?.message?.content?.trim();
        if (!raw) continue;

        if (action === "paraphrase") {
          return NextResponse.json(
            { result: raw, model },
            { headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" } }
          );
        }

        const jsonParsed = JSON.parse(raw) as Record<string, unknown>;
        return NextResponse.json(
          { ...jsonParsed, model },
          { headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" } }
        );
      } catch {
        // Try fallback model
      }
    }
  }

  // Secondary fallback: Inferway API
  const inferwayRes = await callInferwayFallback({
    systemPrompt,
    userContent: text,
    temperature: action === "grammar" ? 0.1 : 0.4,
    jsonObject: action !== "paraphrase",
  });
  if (inferwayRes) {
    if (action === "paraphrase") {
      return NextResponse.json(
        { result: inferwayRes.content, model: inferwayRes.model },
        { headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" } }
      );
    }
    try {
      const jsonParsed = JSON.parse(inferwayRes.content) as Record<string, unknown>;
      return NextResponse.json(
        { ...jsonParsed, model: inferwayRes.model },
        { headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" } }
      );
    } catch {
      // Invalid JSON from fallback
    }
  }

  if (!groqKey && !process.env.INFERWAY_API_KEY?.trim()) {
    return NextResponse.json(
      { error: "AI writing service is not configured on the server." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { error: "Writing service could not process the request. Please try again." },
    { status: 502, headers: { "Cache-Control": "no-store" } }
  );
}
