import { NextResponse } from "next/server";
import { z } from "zod";
import { callInferwayFallback } from "@/lib/ai/inferway-client";
import {
  checkRateLimit,
  getClientIp,
  rateLimitHeaders,
} from "@/lib/security/rate-limiter";
import { parseJsonBody } from "@/lib/security/request-guard";
import {
  buildFallbackPrompt,
  checkPromptSafety,
  detectPromptCategory,
  type PromptCategoryId,
} from "@/lib/utilities/promptcraft";

const promptSchema = z.object({
  request: z.string().trim().min(2, "Please describe what you want to create.").max(600),
  category: z
    .enum(["photo", "outfit-role", "social", "design", "scenes", "video", "custom"])
    .optional(),
  usesOwnPhoto: z.boolean().default(false),
  aspectRatio: z.string().max(20).default("3:4"),
  style: z.string().max(80).default("photorealistic"),
  background: z.string().max(150).default(""),
  lighting: z.string().max(120).default(""),
  colors: z.string().max(120).default(""),
  textOnImage: z.string().max(200).default(""),
  textLanguage: z.string().max(40).default("English"),
  variation: z.number().int().min(1).max(20).default(1),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`promptcraft:${ip}`, 25, 60_000);
  const rlHeaders = rateLimitHeaders(rate);

  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute." },
      { status: 429, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const parsedBody = await parseJsonBody(request, 8_192);
  if (!parsedBody.ok) return parsedBody.response;

  const validated = promptSchema.safeParse(parsedBody.data);
  if (!validated.success) {
    return NextResponse.json(
      { error: validated.error.issues[0]?.message || "Invalid request." },
      { status: 400, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const d = validated.data;

  // Safety check on user request and optional textOnImage
  const safety = checkPromptSafety(`${d.request} ${d.textOnImage}`);
  if (!safety.safe) {
    return NextResponse.json(
      { error: safety.reason },
      { status: 400, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const category: PromptCategoryId = d.category || detectPromptCategory(d.request);
  const fallback = buildFallbackPrompt(d.request, {
    category,
    usesOwnPhoto: d.usesOwnPhoto,
    aspectRatio: d.aspectRatio,
    style: d.style,
    background: d.background,
    lighting: d.lighting,
    colors: d.colors,
    textOnImage: d.textOnImage,
    textLanguage: d.textLanguage,
    variation: d.variation,
  });

  const systemPrompt = `You are PromptCraft, an expert AI image and video prompt engineer.
The user may write in English, Urdu, Roman Urdu, or Hindi. Understand their intent and write a detailed, production-ready ENGLISH prompt for image/video AI generators.

Return ONLY valid JSON:
{
  "prompt": "Detailed structured prompt text",
  "negativePrompt": "Comma-separated things to avoid"
}

STRICT RULES:
1. Structure the prompt clearly covering: Subject, Action, Clothing, Setting, Lighting, Camera, Style, Aspect Ratio (${d.aspectRatio}), and Things to Avoid.
2. ${
    d.usesOwnPhoto
      ? 'Because the user is attaching their own photo, you MUST explicitly state: "Keep the exact same face, facial features, skin tone, and age from the attached photo; do not beautify unless asked."'
      : "No reference photo is attached."
  }
3. ${
    category === "video"
      ? "Because this is a VIDEO prompt, also include Duration, Shot List, Camera Movement, and Audio."
      : "This is a still IMAGE prompt."
  }
4. ${
    d.textOnImage.trim()
      ? `Include exact text "${d.textOnImage.trim()}" in ${d.textLanguage} with exact spelling.`
      : "Avoid random unwanted text or watermarks."
  }
5. Variation #${d.variation}: ${
    d.variation > 1
      ? "Offer a fresh creative angle, framing, or lighting variation compared to a standard first version."
      : "Deliver the cleanest primary composition."
  }`;

  const userContent = JSON.stringify({
    userRequest: d.request,
    detectedCategory: category,
    style: d.style,
    background: d.background || "auto",
    lighting: d.lighting || "auto",
    colors: d.colors || "auto",
    aspectRatio: d.aspectRatio,
  });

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
          temperature: d.variation > 1 ? 0.65 : 0.35,
          max_tokens: 900,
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
          const parsed = JSON.parse(raw) as {
            prompt?: string;
            negativePrompt?: string;
          };
          if (parsed.prompt?.trim()) {
            return NextResponse.json(
              {
                mode: "ai",
                category,
                prompt: parsed.prompt.trim(),
                negativePrompt:
                  parsed.negativePrompt?.trim() || fallback.negativePrompt,
              },
              { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
            );
          }
        }
      }
    } catch {
      // Fall through to Inferway or built-in template fallback
    }
  }

  if (process.env.INFERWAY_API_KEY?.trim()) {
    const infer = await callInferwayFallback({
      systemPrompt,
      userContent,
      temperature: 0.4,
      jsonObject: true,
    });
    if (infer) {
      try {
        const cleaned = infer.content
          .replace(/^```json\s*/i, "")
          .replace(/^```\s*/i, "")
          .replace(/```$/i, "")
          .trim();
        const parsed = JSON.parse(cleaned) as {
          prompt?: string;
          negativePrompt?: string;
        };
        if (parsed.prompt?.trim()) {
          return NextResponse.json(
            {
              mode: "ai",
              category,
              prompt: parsed.prompt.trim(),
              negativePrompt:
                parsed.negativePrompt?.trim() || fallback.negativePrompt,
            },
            { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
          );
        }
      } catch {
        // Use deterministic fallback below
      }
    }
  }

  return NextResponse.json(
    {
      mode: "fallback",
      category,
      prompt: fallback.prompt,
      negativePrompt: fallback.negativePrompt,
    },
    { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
  );
}
