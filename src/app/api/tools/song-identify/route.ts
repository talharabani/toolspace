import { NextResponse } from "next/server";
import { callInferwayFallback } from "@/lib/ai/inferway-client";
import {
  checkRateLimit,
  getClientIp,
  rateLimitHeaders,
} from "@/lib/security/rate-limiter";

const MAX_AUDIO_BYTES = 12 * 1024 * 1024; // 12 MB

const ALLOWED_AUDIO_MIME_PREFIXES = [
  "audio/",
  "video/webm",
  "video/mp4",
  "application/ogg",
];

const ALLOWED_EXTENSIONS = new Set([
  "mp3",
  "wav",
  "m4a",
  "ogg",
  "webm",
  "aac",
  "flac",
  "mp4",
  "mpeg",
  "mpga",
]);

function isAllowedAudioFile(file: File): boolean {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const mime = (file.type || "").toLowerCase();
  if (ALLOWED_EXTENSIONS.has(ext)) return true;
  return ALLOWED_AUDIO_MIME_PREFIXES.some((prefix) => mime.startsWith(prefix));
}

function buildSearchLinks(title: string, artist: string) {
  const query = [title, artist].filter(Boolean).join(" ").trim();
  const encoded = encodeURIComponent(query);
  return {
    youtube: `https://www.youtube.com/results?search_query=${encoded}`,
    spotify: `https://open.spotify.com/search/${encoded}`,
    google: `https://www.google.com/search?q=${encodeURIComponent(`${query} song`)}`,
    genius: `https://genius.com/search?q=${encoded}`,
  };
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`song-identify:${ip}`, 12, 60_000);
  const rlHeaders = rateLimitHeaders(rate);

  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute before trying again." },
      { status: 429, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid multipart form data." },
      { status: 400, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const audioEntry = formData.get("audio");
  const hintRaw = formData.get("hint");
  const hint = typeof hintRaw === "string" ? hintRaw.trim().slice(0, 300) : "";

  if (!(audioEntry instanceof File)) {
    return NextResponse.json(
      { error: "Please upload or record an audio file." },
      { status: 400, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  if (audioEntry.size === 0) {
    return NextResponse.json(
      { error: "The uploaded audio file is empty." },
      { status: 400, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  if (audioEntry.size > MAX_AUDIO_BYTES) {
    return NextResponse.json(
      { error: "Audio file exceeds the 12 MB limit. Please upload a shorter clip." },
      { status: 413, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  if (!isAllowedAudioFile(audioEntry)) {
    return NextResponse.json(
      {
        error:
          "Unsupported audio format. Please upload MP3, WAV, M4A, OGG, WebM, AAC, or FLAC.",
      },
      { status: 400, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  // 1. Optional AudD Acoustic Fingerprinting (if AUDD_API_TOKEN is configured)
  const auddToken = process.env.AUDD_API_TOKEN?.trim();
  if (auddToken) {
    try {
      const auddForm = new FormData();
      auddForm.append("api_token", auddToken);
      auddForm.append("file", audioEntry, audioEntry.name || "clip.mp3");
      auddForm.append("return", "apple_music,spotify");

      const auddRes = await fetch("https://api.audd.io/", {
        method: "POST",
        body: auddForm,
        signal: AbortSignal.timeout(15_000),
      });

      if (auddRes.ok) {
        const auddJson = (await auddRes.json()) as {
          status?: string;
          result?: {
            title?: string;
            artist?: string;
            album?: string;
            release_date?: string;
            song_link?: string;
          } | null;
        };

        if (auddJson.status === "success" && auddJson.result?.title) {
          const title = auddJson.result.title;
          const artist = auddJson.result.artist || "Unknown Artist";
          return NextResponse.json(
            {
              status: "identified",
              method: "acoustic-fingerprint",
              match: {
                title,
                artist,
                album: auddJson.result.album || undefined,
                releaseYear: auddJson.result.release_date?.slice(0, 4) || undefined,
                confidence: "high",
                notes: "Matched via acoustic audio fingerprint.",
              },
              transcript: "",
              alternatives: [],
              searchLinks: buildSearchLinks(title, artist),
            },
            { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
          );
        }
      }
    } catch {
      // Fall through to Whisper lyrics + AI recognition
    }
  }

  // 2. Groq Whisper Transcription -> AI Song Recognition
  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (!groqKey && !process.env.INFERWAY_API_KEY?.trim()) {
    return NextResponse.json(
      {
        error:
          "Audio recognition requires GROQ_API_KEY or AUDD_API_TOKEN configured on the server.",
      },
      { status: 503, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  let transcript = "";
  if (groqKey) {
    try {
      const whisperForm = new FormData();
      whisperForm.append("file", audioEntry, audioEntry.name || "audio.webm");
      whisperForm.append("model", "whisper-large-v3-turbo");
      whisperForm.append("response_format", "json");

      const whisperRes = await fetch(
        "https://api.groq.com/openai/v1/audio/transcriptions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${groqKey}`,
          },
          body: whisperForm,
          signal: AbortSignal.timeout(25_000),
        }
      );

      if (whisperRes.ok) {
        const whisperJson = (await whisperRes.json()) as { text?: string };
        transcript = (whisperJson.text ?? "").trim();
      }
    } catch {
      // Continue to check if hint was provided
    }
  }

  if (transcript.length < 4 && hint.length < 4) {
    return NextResponse.json(
      {
        status: "no-vocals",
        method: "lyrics-ai",
        transcript,
        message:
          "No clear vocals or lyrics were detected in this audio clip (it may be purely instrumental or too noisy). Try uploading a section with singing/lyrics, or type a few words/clues in the hint box.",
      },
      { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const systemPrompt = `You are a musicologist and song identification assistant.
Given transcribed lyrics/vocals from an audio clip (and optional user hint), identify the most likely song.
Return ONLY valid JSON with this exact schema:
{
  "found": true | false,
  "title": "Song Title",
  "artist": "Artist Name",
  "album": "Album Name or empty string",
  "releaseYear": "YYYY or empty string",
  "language": "Language name",
  "confidence": "high" | "medium" | "low",
  "notes": "Brief 1-sentence explanation of why this matches the lyrics",
  "alternatives": [
    { "title": "Alt Song", "artist": "Alt Artist", "reason": "Short reason" }
  ]
}
Rules:
- Never invent fake song names. If the transcript is gibberish or too ambiguous to identify a real song, set "found": false and explain in "notes".
- Keep "alternatives" to at most 3 items.`;

  const userContent = [
    transcript ? `Transcribed vocals/lyrics:\n"${transcript.slice(0, 2000)}"` : "",
    hint ? `User hint:\n"${hint}"` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  let rawJson: string | null = null;

  if (groqKey) {
    try {
      const chatRes = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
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
            temperature: 0.15,
            max_tokens: 900,
            response_format: { type: "json_object" },
          }),
          signal: AbortSignal.timeout(15_000),
        }
      );

      if (chatRes.ok) {
        const chatData = (await chatRes.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        rawJson = chatData.choices?.[0]?.message?.content ?? null;
      }
    } catch {
      // Fall through to Inferway
    }
  }

  if (!rawJson && process.env.INFERWAY_API_KEY?.trim()) {
    const fallback = await callInferwayFallback({
      systemPrompt,
      userContent,
      temperature: 0.15,
      jsonObject: true,
    });
    if (fallback) {
      rawJson = fallback.content;
    }
  }

  if (!rawJson) {
    return NextResponse.json(
      {
        status: "unidentified",
        method: "lyrics-ai",
        transcript,
        message: "Transcribed lyrics, but song lookup service is temporarily unavailable.",
        searchLinks: transcript ? buildSearchLinks(transcript.slice(0, 80), "") : undefined,
      },
      { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  try {
    const cleaned = rawJson
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    const parsed = JSON.parse(cleaned) as {
      found?: boolean;
      title?: string;
      artist?: string;
      album?: string;
      releaseYear?: string;
      language?: string;
      confidence?: "high" | "medium" | "low";
      notes?: string;
      alternatives?: Array<{ title?: string; artist?: string; reason?: string }>;
    };

    if (!parsed.found || !parsed.title?.trim()) {
      return NextResponse.json(
        {
          status: "unidentified",
          method: "lyrics-ai",
          transcript,
          message:
            parsed.notes ||
            "Could not confidently match these lyrics to a specific song. Use the search links below to check the transcribed lyrics directly.",
          searchLinks: buildSearchLinks(transcript.slice(0, 80), ""),
        },
        { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
      );
    }

    const title = parsed.title.trim();
    const artist = (parsed.artist || "Unknown Artist").trim();
    const alternatives = Array.isArray(parsed.alternatives)
      ? parsed.alternatives
          .filter((a) => a?.title && a?.artist)
          .slice(0, 3)
          .map((a) => ({
            title: String(a.title),
            artist: String(a.artist),
            reason: String(a.reason || ""),
            searchLinks: buildSearchLinks(String(a.title), String(a.artist)),
          }))
      : [];

    return NextResponse.json(
      {
        status: "identified",
        method: "lyrics-ai",
        transcript,
        match: {
          title,
          artist,
          album: parsed.album?.trim() || undefined,
          releaseYear: parsed.releaseYear?.trim() || undefined,
          language: parsed.language?.trim() || undefined,
          confidence: parsed.confidence || "medium",
          notes: parsed.notes?.trim() || undefined,
        },
        alternatives,
        searchLinks: buildSearchLinks(title, artist),
      },
      { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      {
        status: "unidentified",
        method: "lyrics-ai",
        transcript,
        message: "Extracted lyrics, but could not parse song match response.",
        searchLinks: transcript ? buildSearchLinks(transcript.slice(0, 80), "") : undefined,
      },
      { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }
}
