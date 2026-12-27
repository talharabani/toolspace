import { NextResponse } from "next/server";
import { callInferwayFallback } from "@/lib/ai/inferway-client";
import {
  scorePronunciation,
  type PronunciationScoreResult,
  type WhisperWordTiming,
} from "@/lib/tools/pronunciation-scorer";
import {
  checkRateLimit,
  getClientIp,
  rateLimitHeaders,
} from "@/lib/security/rate-limiter";
import { parseJsonBody } from "@/lib/security/request-guard";

const MAX_AUDIO_BYTES = 12 * 1024 * 1024; // 12 MB
const GROQ_CHAT_MODELS = [
  "openai/gpt-oss-120b",
  "qwen/qwen3.8-27b",
  "openai/gpt-oss-20b",
];

interface WhisperSegment {
  avg_logprob?: number;
  no_speech_prob?: number;
}

interface WhisperVerboseResponse {
  text?: string;
  duration?: number;
  words?: WhisperWordTiming[];
  segments?: WhisperSegment[];
}

interface CoachingFeedback {
  accentObservation: string;
  tips: string[];
  wordsToPractice: Array<{
    word: string;
    heardAs: string;
    phonetic: string;
    tip: string;
  }>;
}

function parseJsonObject<T>(raw: string): T | null {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function transcribeWithGroqWhisper(
  audioFile: File,
  groqKey: string
): Promise<WhisperVerboseResponse> {
  const models = ["whisper-large-v3-turbo", "whisper-large-v3"];
  let lastError = "Audio transcription failed.";

  for (const model of models) {
    const form = new FormData();
    form.append("file", audioFile, audioFile.name || "recording.webm");
    form.append("model", model);
    form.append("language", "en");
    form.append("temperature", "0");
    form.append("response_format", "verbose_json");
    form.append("timestamp_granularities[]", "word");
    form.append("timestamp_granularities[]", "segment");

    const res = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${groqKey}`,
      },
      body: form,
      signal: AbortSignal.timeout(25_000),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      lastError = `Whisper ${model} failed (${res.status}): ${errText.slice(0, 160)}`;
      continue;
    }

    return (await res.json()) as WhisperVerboseResponse;
  }

  throw new Error(lastError);
}

function buildFallbackCoaching(
  score: PronunciationScoreResult
): CoachingFeedback {
  const tricky = score.wordResults
    .filter((w) => w.status !== "correct")
    .slice(0, 5);

  const tips: string[] = [];
  if (score.wordsPerMinute > 170) {
    tips.push(
      `Your pace was ${score.wordsPerMinute} WPM, which is a bit fast. Slowing down slightly helps consonant endings stay crisp.`
    );
  } else if (score.wordsPerMinute > 0 && score.wordsPerMinute < 105) {
    tips.push(
      `Your pace was ${score.wordsPerMinute} WPM. Try linking short phrases smoothly together for a more natural rhythm.`
    );
  } else {
    tips.push(
      `Your speaking pace (${score.wordsPerMinute} WPM) is right in the clear, natural range.`
    );
  }

  if (score.accentShiftCount > 0) {
    tips.push(
      `${score.accentShiftCount} word(s) had slight accent shifts—listen to the native audio for those words and mimic the stressed syllable.`
    );
  }
  if (score.missedCount > 0) {
    tips.push(
      `${score.missedCount} word(s) were skipped or too quiet to detect. Keep a steady volume through the end of each sentence.`
    );
  }
  if (tips.length < 3) {
    tips.push(
      "Practice reading one new random paragraph daily and compare your stressed vowels with the native Listen button."
    );
  }

  return {
    accentObservation:
      score.accentClarityScore >= 85
        ? "Your English accent is clear and easily intelligible, with strong vowel and consonant separation."
        : "Your message is understandable, with a few consonant clusters or vowel sounds that can be sharpened.",
    tips: tips.slice(0, 3),
    wordsToPractice: tricky.map((w) => ({
      word: w.target,
      heardAs: w.spoken ?? "(skipped)",
      phonetic: w.target.toLowerCase(),
      tip:
        w.status === "missed"
          ? "Pronounce this word clearly at full volume without dropping it."
          : "Slow down on this word and emphasize its primary stressed syllable.",
    })),
  };
}

async function generateAiCoaching(
  targetText: string,
  spokenText: string,
  score: PronunciationScoreResult,
  groqKey?: string
): Promise<CoachingFeedback> {
  const tricky = score.wordResults
    .filter((w) => w.status !== "correct")
    .slice(0, 8)
    .map((w) => `${w.target} -> ${w.spoken ?? "(missed)"} [${w.status}]`);

  const systemPrompt = `You are a certified English pronunciation and accent coach.
Analyze the learner's spoken transcript against the target paragraph and return ONLY valid JSON:
{
  "accentObservation": "1-2 concise sentences about their accent clarity, vowel/consonant precision, and pacing.",
  "tips": ["3 specific, practical pronunciation or accent tips based on their actual speech"],
  "wordsToPractice": [
    {
      "word": "target word",
      "heardAs": "what ASR heard or (skipped)",
      "phonetic": "simple syllable-stress guide like ek-spek-TAY-shuhn",
      "tip": "brief mouth/tongue placement tip"
    }
  ]
}
Keep wordsToPractice to at most 5 items (focus on the actual mismatched/missed words, or 2 challenging words from the text if everything was perfect).`;

  const userPrompt = `Target paragraph:
"${targetText}"

Unbiased speech transcript:
"${spokenText}"

Scores: Overall ${score.overallScore}/100, Pronunciation ${score.pronunciationScore}/100, Accent Clarity ${score.accentClarityScore}/100, Fluency ${score.fluencyScore}/100, Pace ${score.wordsPerMinute} WPM.
Mismatches: ${tricky.length > 0 ? tricky.join("; ") : "None — all target words matched."}`;

  if (groqKey) {
    for (const model of GROQ_CHAT_MODELS) {
      try {
        const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${groqKey}`,
          },
          body: JSON.stringify({
            model,
            temperature: 0.25,
            max_tokens: 700,
            response_format: { type: "json_object" },
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt },
            ],
          }),
          signal: AbortSignal.timeout(12_000),
        });
        if (!res.ok) continue;
        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const content = data.choices?.[0]?.message?.content;
        if (content) {
          const parsed = parseJsonObject<CoachingFeedback>(content);
          if (parsed && parsed.accentObservation && Array.isArray(parsed.tips)) {
            return {
              accentObservation: parsed.accentObservation,
              tips: parsed.tips.slice(0, 4),
              wordsToPractice: Array.isArray(parsed.wordsToPractice)
                ? parsed.wordsToPractice.slice(0, 5)
                : [],
            };
          }
        }
      } catch {
        // try next model
      }
    }
  }

  try {
    const fallback = await callInferwayFallback({
      systemPrompt,
      userContent: userPrompt,
      temperature: 0.25,
      jsonObject: true,
    });
    if (fallback?.content) {
      const parsed = parseJsonObject<CoachingFeedback>(fallback.content);
      if (parsed && parsed.accentObservation && Array.isArray(parsed.tips)) {
        return {
          accentObservation: parsed.accentObservation,
          tips: parsed.tips.slice(0, 4),
          wordsToPractice: Array.isArray(parsed.wordsToPractice)
            ? parsed.wordsToPractice.slice(0, 5)
            : [],
        };
      }
    }
  } catch {
    // use deterministic coaching fallback
  }

  return buildFallbackCoaching(score);
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`english-pronunciation:${ip}`, 15, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many speaking checks. Please wait a minute and try again." },
      {
        status: 429,
        headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" },
      }
    );
  }

  const groqKey = process.env.GROQ_API_KEY?.trim();
  const contentType = request.headers.get("content-type") ?? "";

  try {
    let targetText = "";
    let spokenText = "";
    let durationSeconds: number | undefined;
    let whisperWords: WhisperWordTiming[] | undefined;
    let avgLogProb: number | undefined;
    let noSpeechProb: number | undefined;
    let engine = "groq-whisper-large-v3-turbo";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const audio = formData.get("audio");
      const rawTarget = formData.get("targetText");
      const rawDuration = formData.get("durationSeconds");

      targetText = typeof rawTarget === "string" ? rawTarget.trim() : "";
      if (typeof rawDuration === "string" && Number.isFinite(Number(rawDuration))) {
        durationSeconds = Number(rawDuration);
      }

      if (targetText.length < 10 || targetText.length > 2500) {
        return NextResponse.json(
          { error: "Target paragraph must be between 10 and 2,500 characters." },
          { status: 400, headers: { "Cache-Control": "no-store" } }
        );
      }

      if (!(audio instanceof File) || audio.size === 0) {
        return NextResponse.json(
          { error: "Please record your voice before submitting." },
          { status: 400, headers: { "Cache-Control": "no-store" } }
        );
      }

      if (audio.size > MAX_AUDIO_BYTES) {
        return NextResponse.json(
          { error: "Audio recording exceeds the 12 MB limit." },
          { status: 413, headers: { "Cache-Control": "no-store" } }
        );
      }

      if (!groqKey) {
        return NextResponse.json(
          { error: "Speech analysis API key is not configured on this server." },
          { status: 503, headers: { "Cache-Control": "no-store" } }
        );
      }

      const whisper = await transcribeWithGroqWhisper(audio, groqKey);
      spokenText = (whisper.text ?? "").trim();
      whisperWords = whisper.words;
      if (typeof whisper.duration === "number" && whisper.duration > 0) {
        durationSeconds = whisper.duration;
      }

      if (whisper.segments && whisper.segments.length > 0) {
        const logProbs = whisper.segments
          .map((s) => s.avg_logprob)
          .filter((v): v is number => typeof v === "number");
        const noSpeech = whisper.segments
          .map((s) => s.no_speech_prob)
          .filter((v): v is number => typeof v === "number");
        if (logProbs.length > 0) {
          avgLogProb = logProbs.reduce((a, b) => a + b, 0) / logProbs.length;
        }
        if (noSpeech.length > 0) {
          noSpeechProb = noSpeech.reduce((a, b) => a + b, 0) / noSpeech.length;
        }
      }
    } else {
      const parsedBody = await parseJsonBody(request, 32_768);
      if (!parsedBody.ok) return parsedBody.response;
      const body = parsedBody.data as {
        targetText?: string;
        spokenText?: string;
        durationSeconds?: number;
      };
      targetText = typeof body.targetText === "string" ? body.targetText.trim() : "";
      spokenText = typeof body.spokenText === "string" ? body.spokenText.trim() : "";
      durationSeconds =
        typeof body.durationSeconds === "number" ? body.durationSeconds : undefined;
      engine = "browser-speech-transcript";

      if (targetText.length < 10 || !spokenText) {
        return NextResponse.json(
          { error: "Both target paragraph and spoken transcript are required." },
          { status: 400, headers: { "Cache-Control": "no-store" } }
        );
      }
    }

    const score = scorePronunciation({
      targetText,
      spokenText,
      durationSeconds,
      whisperWords,
      avgLogProb,
      noSpeechProb,
    });

    const coaching =
      score.overallScore === 0
        ? buildFallbackCoaching(score)
        : await generateAiCoaching(targetText, spokenText, score, groqKey);

    return NextResponse.json(
      {
        spokenText,
        score,
        coaching,
        engine,
      },
      { headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not analyze your English speaking recording.",
      },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
