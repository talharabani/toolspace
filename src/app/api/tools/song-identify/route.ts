import crypto from "node:crypto";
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

export function buildSongSearchLinks(title: string, artist: string) {
  const query = [title, artist].filter(Boolean).join(" ").trim();
  const encoded = encodeURIComponent(query);
  return {
    youtube: `https://www.youtube.com/results?search_query=${encoded}`,
    spotify: `https://open.spotify.com/search/${encoded}`,
    soundcloud: `https://soundcloud.com/search?q=${encoded}`,
    genius: `https://genius.com/search?q=${encoded}`,
    google: `https://www.google.com/search?q=${encodeURIComponent(`${query} song`)}`,
  };
}

interface CatalogTrackInfo {
  title: string;
  artist: string;
  album?: string;
  releaseYear?: string;
  artworkUrl?: string;
  previewUrl?: string;
}

async function lookupItunesCatalog(query: string): Promise<CatalogTrackInfo | null> {
  const clean = query.trim();
  if (!clean) return null;
  try {
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(clean)}&entity=song&limit=3`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      results?: Array<{
        trackName?: string;
        artistName?: string;
        collectionName?: string;
        releaseDate?: string;
        artworkUrl100?: string;
        previewUrl?: string;
      }>;
    };
    const top = data.results?.[0];
    if (!top?.trackName || !top?.artistName) return null;
    return {
      title: top.trackName,
      artist: top.artistName,
      album: top.collectionName || undefined,
      releaseYear: top.releaseDate?.slice(0, 4) || undefined,
      artworkUrl: top.artworkUrl100?.replace("100x100", "300x300") || undefined,
      previewUrl: top.previewUrl || undefined,
    };
  } catch {
    return null;
  }
}

async function tryAcrCloudIdentify(audioFile: File): Promise<{
  title: string;
  artist: string;
  album?: string;
  releaseYear?: string;
} | null> {
  const host = process.env.ACRCLOUD_HOST?.trim();
  const accessKey = process.env.ACRCLOUD_ACCESS_KEY?.trim();
  const accessSecret = process.env.ACRCLOUD_ACCESS_SECRET?.trim();
  if (!host || !accessKey || !accessSecret) return null;

  try {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const stringToSign = [
      "POST",
      "/v1/identify",
      accessKey,
      "audio",
      "1",
      timestamp,
    ].join("\n");

    const signature = crypto
      .createHmac("sha1", accessSecret)
      .update(stringToSign)
      .digest("base64");

    const buf = Buffer.from(await audioFile.arrayBuffer());
    const form = new FormData();
    form.append("sample", new Blob([buf], { type: audioFile.type || "audio/mpeg" }), audioFile.name || "clip.mp3");
    form.append("sample_bytes", String(buf.byteLength));
    form.append("access_key", accessKey);
    form.append("data_type", "audio");
    form.append("signature_version", "1");
    form.append("signature", signature);
    form.append("timestamp", timestamp);

    const cleanHost = host.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
    const res = await fetch(`https://${cleanHost}/v1/identify`, {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(12_000),
    });
    if (!res.ok) return null;

    const json = (await res.json()) as {
      status?: { code?: number };
      metadata?: {
        music?: Array<{
          title?: string;
          artists?: Array<{ name?: string }>;
          album?: { name?: string };
          release_date?: string;
        }>;
      };
    };

    const top = json.metadata?.music?.[0];
    if (json.status?.code !== 0 || !top?.title) return null;

    return {
      title: top.title,
      artist: top.artists?.[0]?.name || "Unknown Artist",
      album: top.album?.name || undefined,
      releaseYear: top.release_date?.slice(0, 4) || undefined,
    };
  } catch {
    return null;
  }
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

  // 1. ACRCloud Acoustic Fingerprinting (AHA Music / Shazam-grade, if configured)
  const acrMatch = await tryAcrCloudIdentify(audioEntry);
  if (acrMatch) {
    const catalog = await lookupItunesCatalog(`${acrMatch.title} ${acrMatch.artist}`);
    return NextResponse.json(
      {
        status: "identified",
        method: "acoustic-fingerprint",
        match: {
          title: acrMatch.title,
          artist: acrMatch.artist,
          album: acrMatch.album || catalog?.album,
          releaseYear: acrMatch.releaseYear || catalog?.releaseYear,
          artworkUrl: catalog?.artworkUrl,
          previewUrl: catalog?.previewUrl,
          confidence: "high",
          notes: "Matched via ACRCloud acoustic audio fingerprint.",
        },
        transcript: "",
        alternatives: [],
        searchLinks: buildSongSearchLinks(acrMatch.title, acrMatch.artist),
      },
      { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  // 2. AudD Acoustic Fingerprinting (if AUDD_API_TOKEN is configured)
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
          } | null;
        };

        if (auddJson.status === "success" && auddJson.result?.title) {
          const title = auddJson.result.title;
          const artist = auddJson.result.artist || "Unknown Artist";
          const catalog = await lookupItunesCatalog(`${title} ${artist}`);
          return NextResponse.json(
            {
              status: "identified",
              method: "acoustic-fingerprint",
              match: {
                title,
                artist,
                album: auddJson.result.album || catalog?.album,
                releaseYear: auddJson.result.release_date?.slice(0, 4) || catalog?.releaseYear,
                artworkUrl: catalog?.artworkUrl,
                previewUrl: catalog?.previewUrl,
                confidence: "high",
                notes: "Matched via acoustic audio fingerprint.",
              },
              transcript: "",
              alternatives: [],
              searchLinks: buildSongSearchLinks(title, artist),
            },
            { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
          );
        }
      }
    } catch {
      // Fall through to Whisper lyrics + AI recognition
    }
  }

  // 3. Groq Whisper Transcription -> AI Song Recognition + iTunes Catalog Verification
  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (!groqKey && !process.env.INFERWAY_API_KEY?.trim()) {
    return NextResponse.json(
      {
        error:
          "Audio recognition requires ACRCLOUD_ACCESS_KEY, AUDD_API_TOKEN, or GROQ_API_KEY configured on the server.",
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
      whisperForm.append("temperature", "0");
      whisperForm.append(
        "prompt",
        "Transcribe the singing vocals and song lyrics accurately in their original language (English, Urdu, Hindi, Punjabi, Arabic, Spanish)."
      );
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
        hasAcousticEngine: Boolean(auddToken || process.env.ACRCLOUD_ACCESS_KEY?.trim()),
        message:
          "No clear singing vocals were detected in this clip (instrumental beats or noisy clips require an acoustic fingerprint engine like ACRCloud or AudD). Try a 10-20s clip with clear vocals, or type a few lyrics/clues in the hint box.",
      },
      { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }

  const systemPrompt = `You are an expert musicologist and song identification assistant covering English, Urdu, Hindi, Punjabi, Bollywood, Coke Studio, Arabic, Spanish, and global music.
Given transcribed vocals/lyrics from an audio clip (and optional user hint), identify the exact song.
Return ONLY valid JSON with this exact schema:
{
  "found": true | false,
  "title": "Exact Song Title",
  "artist": "Primary Artist Name",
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
    const groqModels = [
      "openai/gpt-oss-120b",
      "qwen/qwen3.8-27b",
      "llama-3.3-70b-versatile",
      "openai/gpt-oss-20b",
    ];
    for (const model of groqModels) {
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
              model,
              messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userContent },
              ],
              temperature: 0.1,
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
          const content = chatData.choices?.[0]?.message?.content ?? null;
          if (content) {
            rawJson = content;
            break;
          }
        }
      } catch {
        // Try next Groq model
      }
    }
  }

  if (!rawJson && process.env.INFERWAY_API_KEY?.trim()) {
    const fallback = await callInferwayFallback({
      systemPrompt,
      userContent,
      temperature: 0.1,
      jsonObject: true,
    });
    if (fallback) {
      rawJson = fallback.content;
    }
  }

  if (!rawJson) {
    const catalogQuery = [transcript, hint].filter(Boolean).join(" ").slice(0, 120);
    const catalogFallback = catalogQuery
      ? await lookupItunesCatalog(catalogQuery)
      : null;

    if (catalogFallback) {
      return NextResponse.json(
        {
          status: "identified",
          method: "lyrics-ai",
          confidence: "medium",
          title: catalogFallback.title,
          artist: catalogFallback.artist,
          album: catalogFallback.album,
          releaseYear: catalogFallback.releaseYear,
          artworkUrl: catalogFallback.artworkUrl,
          previewUrl: catalogFallback.previewUrl,
          transcript,
          notes: "Matched from transcribed lyrics via music catalog search.",
          alternatives: [],
          searchLinks: buildSongSearchLinks(
            catalogFallback.title,
            catalogFallback.artist
          ),
        },
        { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      {
        status: "unidentified",
        method: "lyrics-ai",
        transcript,
        message:
          "We transcribed the audio, but could not match an exact song title automatically. Use the search links below to check the lyrics directly.",
        searchLinks: transcript
          ? buildSongSearchLinks(transcript.slice(0, 80), "")
          : undefined,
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
      // Try direct iTunes catalog lookup using the best lyric snippet as a last-resort match
      const fallbackCatalog = await lookupItunesCatalog(
        (hint || transcript).slice(0, 70)
      );
      if (fallbackCatalog) {
        return NextResponse.json(
          {
            status: "identified",
            method: "lyrics-ai",
            transcript,
            match: {
              title: fallbackCatalog.title,
              artist: fallbackCatalog.artist,
              album: fallbackCatalog.album,
              releaseYear: fallbackCatalog.releaseYear,
              artworkUrl: fallbackCatalog.artworkUrl,
              previewUrl: fallbackCatalog.previewUrl,
              confidence: "low",
              notes: "Matched via music catalog lookup from heard lyrics.",
            },
            alternatives: [],
            searchLinks: buildSongSearchLinks(
              fallbackCatalog.title,
              fallbackCatalog.artist
            ),
          },
          { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
        );
      }

      return NextResponse.json(
        {
          status: "unidentified",
          method: "lyrics-ai",
          transcript,
          message:
            parsed.notes ||
            "Could not confidently match these lyrics to a specific song. Use the YouTube, Spotify, and SoundCloud search buttons below.",
          searchLinks: buildSongSearchLinks((hint || transcript).slice(0, 80), ""),
        },
        { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
      );
    }

    const title = parsed.title.trim();
    const artist = (parsed.artist || "Unknown Artist").trim();
    const catalog = await lookupItunesCatalog(`${title} ${artist}`);

    const alternatives = Array.isArray(parsed.alternatives)
      ? parsed.alternatives
          .filter((a) => a?.title && a?.artist)
          .slice(0, 3)
          .map((a) => ({
            title: String(a.title),
            artist: String(a.artist),
            reason: String(a.reason || ""),
            searchLinks: buildSongSearchLinks(String(a.title), String(a.artist)),
          }))
      : [];

    return NextResponse.json(
      {
        status: "identified",
        method: "lyrics-ai",
        transcript,
        match: {
          title: catalog?.title || title,
          artist: catalog?.artist || artist,
          album: catalog?.album || parsed.album?.trim() || undefined,
          releaseYear: catalog?.releaseYear || parsed.releaseYear?.trim() || undefined,
          artworkUrl: catalog?.artworkUrl,
          previewUrl: catalog?.previewUrl,
          language: parsed.language?.trim() || undefined,
          confidence: parsed.confidence || "medium",
          notes: parsed.notes?.trim() || undefined,
        },
        alternatives,
        searchLinks: buildSongSearchLinks(
          catalog?.title || title,
          catalog?.artist || artist
        ),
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
        searchLinks: transcript ? buildSearchLinksFallback(transcript) : undefined,
      },
      { status: 200, headers: { ...rlHeaders, "Cache-Control": "no-store" } }
    );
  }
}

function buildSearchLinksFallback(transcript: string) {
  return buildSongSearchLinks(transcript.slice(0, 80), "");
}
