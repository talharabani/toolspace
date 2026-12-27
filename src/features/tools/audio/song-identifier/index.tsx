"use client";

import { useEffect, useRef, useState } from "react";
import {
  ExternalLink,
  Loader2,
  Mic,
  Music,
  Search,
  Square,
} from "lucide-react";
import { FileDropzone } from "@/components/ui/FileDropzone";
import { Alert, Button } from "@/components/ui/Primitives";
import { formatBytes } from "@/lib/utilities/file-helpers";

interface SearchLinks {
  youtube: string;
  spotify: string;
  soundcloud: string;
  genius: string;
  google: string;
}

interface SongIdentifyResponse {
  status: "identified" | "no-vocals" | "unidentified";
  method?: "acoustic-fingerprint" | "lyrics-ai";
  hasAcousticEngine?: boolean;
  transcript?: string;
  message?: string;
  match?: {
    title: string;
    artist: string;
    album?: string;
    releaseYear?: string;
    artworkUrl?: string;
    previewUrl?: string;
    language?: string;
    confidence: "high" | "medium" | "low";
    notes?: string;
  };
  alternatives?: Array<{
    title: string;
    artist: string;
    reason: string;
    searchLinks: SearchLinks;
  }>;
  searchLinks?: SearchLinks;
  error?: string;
}

const MAX_AUDIO_BYTES = 12 * 1024 * 1024;

export default function SongIdentifierModule() {
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [hint, setHint] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [isIdentifying, setIsIdentifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SongIdentifyResponse | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [previewUrl]);

  function handleSelectFile(file: File) {
    setError(null);
    setResult(null);

    if (file.size > MAX_AUDIO_BYTES) {
      setError("Audio file exceeds the 12 MB limit. Please upload a shorter clip.");
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setAudioFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function startMicRecording() {
    setError(null);
    setResult(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Microphone recording is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        const recordedFile = new File([blob], "mic-recording.webm", {
          type: blob.type,
        });
        handleSelectFile(recordedFile);
        setIsRecording(false);
        setRecordSeconds(0);
      };

      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);

      timerRef.current = window.setInterval(() => {
        setRecordSeconds((prev) => {
          if (prev >= 14) {
            recorder.stop();
            return 15;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      setError("Microphone permission denied or no microphone found.");
    }
  }

  function stopMicRecording() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
  }

  async function handleIdentify() {
    if (!audioFile) {
      setError("Please upload an audio file or record a music clip first.");
      return;
    }

    setIsIdentifying(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("audio", audioFile);
      if (hint.trim()) {
        formData.append("hint", hint.trim());
      }

      const res = await fetch("/api/tools/song-identify", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as SongIdentifyResponse;
      if (!res.ok) {
        setError(data.error || "Failed to analyze audio clip.");
        return;
      }

      setResult(data);
    } catch {
      setError("Network error while analyzing audio. Please try again.");
    } finally {
      setIsIdentifying(false);
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="space-y-3">
        <FileDropzone
          accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm,.aac,.flac"
          onFiles={(files) => {
            if (files[0]) handleSelectFile(files[0]);
          }}
          title="Drop an audio / music clip here, paste (Ctrl+V), or browse"
          subtitle="Supports MP3, WAV, M4A, OGG, WebM, AAC, FLAC up to 12 MB"
          buttonLabel="Select Audio File"
        />

        <div className="flex flex-wrap items-center gap-3">
          {!isRecording ? (
            <Button
              type="button"
              variant="secondary"
              onClick={startMicRecording}
              disabled={isIdentifying}
            >
              <Mic className="h-4 w-4" aria-hidden="true" />
              Record Music from Mic (15s max)
            </Button>
          ) : (
            <Button
              type="button"
              variant="secondary"
              onClick={stopMicRecording}
              className="border-[var(--status-error)] text-[var(--status-error)]"
            >
              <Square className="h-4 w-4 fill-current" aria-hidden="true" />
              Stop Recording ({recordSeconds}s / 15s)
            </Button>
          )}

          {audioFile ? (
            <span className="text-xs text-[var(--text-secondary)]">
              Selected: <strong>{audioFile.name}</strong> (
              {formatBytes(audioFile.size)})
            </span>
          ) : null}
        </div>
      </div>

      {previewUrl ? (
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3">
          <audio controls src={previewUrl} className="w-full" />
        </div>
      ) : null}

      <div>
        <label
          htmlFor="song-hint"
          className="block text-xs font-medium text-[var(--text-secondary)]"
        >
          Optional Hint (language, era, or a few remembered words)
        </label>
        <input
          id="song-hint"
          type="text"
          value={hint}
          onChange={(e) => setHint(e.target.value)}
          maxLength={300}
          placeholder="e.g. Urdu ghazal, 2000s Bollywood, or lyrics snippet..."
          className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
        />
      </div>

      <Button
        type="button"
        onClick={handleIdentify}
        disabled={!audioFile || isIdentifying || isRecording}
      >
        {isIdentifying ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Listening &amp; Identifying Song...
          </>
        ) : (
          <>
            <Search className="h-4 w-4" aria-hidden="true" />
            Identify Song
          </>
        )}
      </Button>

      {error ? <Alert variant="error">{error}</Alert> : null}

      {result?.status === "identified" && result.match ? (
        <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--bg-canvas)] p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3.5">
              {result.match.artworkUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={result.match.artworkUrl}
                  alt={result.match.title}
                  className="h-14 w-14 shrink-0 rounded-lg border border-[var(--border-default)] object-cover shadow-xs"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                  <Music className="h-6 w-6" aria-hidden="true" />
                </div>
              )}
              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)]">
                  {result.searchLinks?.youtube ? (
                    <a
                      href={result.searchLinks.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:underline underline-offset-4"
                      title="Click to search this song on YouTube"
                    >
                      <span>{result.match.title}</span>
                      <ExternalLink className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
                    </a>
                  ) : (
                    result.match.title
                  )}
                </h2>
                <p className="text-sm font-medium text-[var(--text-secondary)]">
                  {result.match.artist}
                  {result.match.album ? ` • ${result.match.album}` : ""}
                  {result.match.releaseYear ? ` (${result.match.releaseYear})` : ""}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 text-xs">
              <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 font-medium text-[var(--accent-primary)] capitalize">
                {result.match.confidence} confidence
              </span>
              <span className="rounded-full border border-[var(--border-default)] px-2.5 py-1 text-[var(--text-muted)]">
                {result.method === "acoustic-fingerprint"
                  ? "Acoustic Fingerprint"
                  : "Lyrics + Catalog Match"}
              </span>
            </div>
          </div>

          {result.match.previewUrl ? (
            <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-3">
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                30s Official Song Preview (Verify Match)
              </p>
              <audio controls src={result.match.previewUrl} className="w-full h-9" />
            </div>
          ) : null}

          {result.match.notes ? (
            <p className="text-sm text-[var(--text-secondary)]">
              {result.match.notes}
            </p>
          ) : null}

          {result.searchLinks ? (
            <div className="flex flex-wrap gap-2">
              <a
                href={result.searchLinks.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                Search on YouTube
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={result.searchLinks.spotify}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[#111111] hover:bg-[#111111] hover:text-white transition-colors"
              >
                Search on Spotify
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={result.searchLinks.soundcloud}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[#111111] hover:bg-[#111111] hover:text-white transition-colors"
              >
                Search on SoundCloud
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={result.searchLinks.genius}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
              >
                Lyrics on Genius
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          ) : null}

          {result.transcript ? (
            <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Heard Vocals / Lyrics
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                &ldquo;{result.transcript}&rdquo;
              </p>
            </div>
          ) : null}

          {result.alternatives && result.alternatives.length > 0 ? (
            <div className="space-y-2 pt-2 border-t border-[var(--border-default)]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Other Possible Matches
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {result.alternatives.map((alt, idx) => (
                  <a
                    key={`${alt.title}-${idx}`}
                    href={alt.searchLinks.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2 text-xs hover:border-[var(--accent-primary)]"
                  >
                    <div>
                      <div className="font-semibold text-[var(--text-primary)]">
                        {alt.title}
                      </div>
                      <div className="text-[var(--text-muted)]">{alt.artist}</div>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  </a>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {result && result.status !== "identified" ? (
        <div className="space-y-3">
          <Alert variant="warning">
            {result.message || "Could not identify this song."}
          </Alert>
          {result.transcript ? (
            <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 space-y-2">
              <p className="text-xs font-semibold text-[var(--text-muted)]">
                Heard Lyrics
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                &ldquo;{result.transcript}&rdquo;
              </p>
              {result.searchLinks ? (
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={result.searchLinks.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded border border-[var(--border-default)] px-2.5 py-1 text-xs font-medium hover:bg-[var(--bg-subtle)]"
                  >
                    Search on YouTube
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href={result.searchLinks.spotify}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded border border-[var(--border-default)] px-2.5 py-1 text-xs font-medium hover:bg-[var(--bg-subtle)]"
                  >
                    Search on Spotify
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href={result.searchLinks.soundcloud}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded border border-[var(--border-default)] px-2.5 py-1 text-xs font-medium hover:bg-[var(--bg-subtle)]"
                  >
                    Search on SoundCloud
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
