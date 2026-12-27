"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  BarChart3,
  CheckCircle2,
  Loader2,
  Mic,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import {
  pickRandomParagraph,
  type PracticeCategory,
  type PracticeParagraph,
  type PronunciationScoreResult,
  type WordPronunciationResult,
} from "@/lib/tools/pronunciation-scorer";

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

interface AnalysisResponse {
  spokenText: string;
  score: PronunciationScoreResult;
  coaching: CoachingFeedback;
  engine: string;
}

interface SpeakingDashboardStats {
  attempts: number;
  totalScore: number;
  bestScore: number;
  wordsPracticed: number;
}

const STATS_STORAGE_KEY = "omnitools_english_speaking_stats_v1";

const CATEGORY_OPTIONS: Array<{ id: PracticeCategory; label: string }> = [
  { id: "all", label: "All (Random)" },
  { id: "everyday", label: "Everyday" },
  { id: "business", label: "Business & Tech" },
  { id: "pronunciation", label: "Accent & Sounds" },
  { id: "academic", label: "IELTS / Academic" },
];

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function getScoreBadgeClasses(score: number): string {
  if (score >= 85) return "bg-emerald-500/15 text-emerald-700 border-emerald-500/30";
  if (score >= 68) return "bg-amber-500/15 text-amber-700 border-amber-500/30";
  return "bg-rose-500/15 text-rose-700 border-rose-500/30";
}

function getWordChipClasses(status: WordPronunciationResult["status"]): string {
  switch (status) {
    case "correct":
      return "bg-emerald-500/12 text-emerald-800 border-emerald-500/25 hover:bg-emerald-500/20";
    case "accent_shift":
      return "bg-amber-500/15 text-amber-900 border-amber-500/35 hover:bg-amber-500/25";
    case "mispronounced":
    case "missed":
      return "bg-rose-500/15 text-rose-800 border-rose-500/35 hover:bg-rose-500/25";
  }
}

export default function EnglishSpeakingScoreModule() {
  const [category, setCategory] = useState<PracticeCategory>("all");
  const [paragraph, setParagraph] = useState<PracticeParagraph>(() =>
    pickRandomParagraph("all")
  );
  const [accentVoice, setAccentVoice] = useState<"en-US" | "en-GB">("en-US");
  const [isSpeakingTts, setIsSpeakingTts] = useState(false);

  const [recording, setRecording] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [micLevel, setMicLevel] = useState(0);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResponse | null>(null);

  const [stats, setStats] = useState<SpeakingDashboardStats>({
    attempts: 0,
    totalScore: 0,
    bestScore: 0,
    wordsPracticed: 0,
  });

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);
  const speechRecRef = useRef<{ stop?: () => void } | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STATS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SpeakingDashboardStats>;
        setStats({
          attempts: Number(parsed.attempts) || 0,
          totalScore: Number(parsed.totalScore) || 0,
          bestScore: Number(parsed.bestScore) || 0,
          wordsPracticed: Number(parsed.wordsPracticed) || 0,
        });
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const stopCleanup = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    try {
      speechRecRef.current?.stop?.();
    } catch {
      // ignore
    }
    speechRecRef.current = null;

    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setMicLevel(0);
  }, []);

  useEffect(() => {
    return () => {
      stopCleanup();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [stopCleanup]);

  const averageScore = useMemo(
    () =>
      stats.attempts > 0 ? Math.round(stats.totalScore / stats.attempts) : 0,
    [stats]
  );

  function speakText(textToSpeak: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setError("Text-to-speech is not supported in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = accentVoice;
    utterance.rate = 0.94;
    const voices = window.speechSynthesis.getVoices();
    const matchedVoice =
      voices.find((v) => v.lang === accentVoice) ??
      voices.find((v) => v.lang.startsWith("en"));
    if (matchedVoice) utterance.voice = matchedVoice;

    utterance.onstart = () => setIsSpeakingTts(true);
    utterance.onend = () => setIsSpeakingTts(false);
    utterance.onerror = () => setIsSpeakingTts(false);
    window.speechSynthesis.speak(utterance);
  }

  function stopTts() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeakingTts(false);
  }

  function handleNewParagraph(nextCategory: PracticeCategory = category) {
    stopTts();
    setCategory(nextCategory);
    setParagraph(pickRandomParagraph(nextCategory, paragraph.id));
    setResult(null);
    setError(null);
    setLiveTranscript("");
    setElapsedSeconds(0);
  }

  async function submitAudioForScoring(blob: Blob, durationSec: number) {
    setAnalyzing(true);
    setError(null);
    try {
      const ext = blob.type.includes("mp4")
        ? "m4a"
        : blob.type.includes("ogg")
          ? "ogg"
          : "webm";
      const file = new File([blob], `speaking.${ext}`, {
        type: blob.type || "audio/webm",
      });
      const form = new FormData();
      form.append("audio", file);
      form.append("targetText", paragraph.text);
      form.append("durationSeconds", String(Math.max(1, durationSec)));

      const res = await fetch("/api/tools/english-pronunciation", {
        method: "POST",
        body: form,
      });
      const data = (await res.json()) as AnalysisResponse & { error?: string };

      if (!res.ok) {
        throw new Error(data.error || "Could not score your speaking recording.");
      }

      setResult(data);

      if (data.score.overallScore > 0) {
        setStats((prev) => {
          const next: SpeakingDashboardStats = {
            attempts: prev.attempts + 1,
            totalScore: prev.totalScore + data.score.overallScore,
            bestScore: Math.max(prev.bestScore, data.score.overallScore),
            wordsPracticed: prev.wordsPracticed + data.score.totalTargetWords,
          };
          try {
            localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(next));
          } catch {
            // ignore
          }
          return next;
        });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while scoring your audio."
      );
    } finally {
      setAnalyzing(false);
    }
  }

  async function startRecording() {
    stopTts();
    setError(null);
    setResult(null);
    setLiveTranscript("");
    setElapsedSeconds(0);

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setError("Microphone recording is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;

      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioContextCtor) {
        const ctx = new AudioContextCtor();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const updateMeter = () => {
          analyser.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i += 1) {
            sum += dataArray[i];
          }
          const avg = sum / dataArray.length;
          setMicLevel(Math.min(100, Math.round((avg / 128) * 100)));
          rafRef.current = requestAnimationFrame(updateMeter);
        };
        updateMeter();
      }

      const preferredTypes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/ogg",
      ];
      const mimeType = preferredTypes.find(
        (t) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(t)
      );

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const durationSec = (Date.now() - startTimeRef.current) / 1000;
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        stopCleanup();
        if (durationSec < 1.2 || blob.size < 1500) {
          setError(
            "Recording was too short. Please read the paragraph aloud clearly before stopping."
          );
          return;
        }
        void submitAudioForScoring(blob, durationSec);
      };

      // Optional live Web Speech preview while recording
      const SpeechRec =
        (
          window as unknown as {
            SpeechRecognition?: new () => {
              continuous: boolean;
              interimResults: boolean;
              lang: string;
              onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
              start: () => void;
              stop: () => void;
            };
            webkitSpeechRecognition?: new () => {
              continuous: boolean;
              interimResults: boolean;
              lang: string;
              onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
              start: () => void;
              stop: () => void;
            };
          }
        ).SpeechRecognition ||
        (
          window as unknown as {
            webkitSpeechRecognition?: new () => {
              continuous: boolean;
              interimResults: boolean;
              lang: string;
              onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
              start: () => void;
              stop: () => void;
            };
          }
        ).webkitSpeechRecognition;

      if (SpeechRec) {
        try {
          const rec = new SpeechRec();
          rec.continuous = true;
          rec.interimResults = true;
          rec.lang = accentVoice;
          rec.onresult = (ev) => {
            let text = "";
            for (let i = 0; i < ev.results.length; i += 1) {
              text += `${ev.results[i][0].transcript} `;
            }
            setLiveTranscript(text.trim());
          };
          rec.start();
          speechRecRef.current = rec;
        } catch {
          // ignore if browser blocks parallel speech recognition
        }
      }

      startTimeRef.current = Date.now();
      setRecording(true);
      timerRef.current = setInterval(() => {
        setElapsedSeconds(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 250);

      recorder.start(250);
    } catch {
      stopCleanup();
      setRecording(false);
      setError(
        "Microphone access was denied. Please allow microphone permissions in your browser and try again."
      );
    }
  }

  function stopRecording() {
    setRecording(false);
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    } else {
      stopCleanup();
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Practice Dashboard Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            Sessions Completed
          </p>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {stats.attempts}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            Average Score
          </p>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {stats.attempts > 0 ? `${averageScore}/100` : "—"}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            Best Score
          </p>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {stats.bestScore > 0 ? `${stats.bestScore}/100` : "—"}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            Words Practiced
          </p>
          <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {stats.wordsPracticed}
          </p>
        </div>
      </div>

      {/* Random Paragraph Practice Card */}
      <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                disabled={recording || analyzing}
                onClick={() => handleNewParagraph(opt.id)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  category === opt.id
                    ? "bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                    : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Target English Accent"
              value={accentVoice}
              onChange={(e) =>
                setAccentVoice(e.target.value as "en-US" | "en-GB")
              }
              className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] focus:outline-none"
            >
              <option value="en-US">US Accent (en-US)</option>
              <option value="en-GB">UK Accent (en-GB)</option>
            </select>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() =>
                isSpeakingTts ? stopTts() : speakText(paragraph.text)
              }
            >
              {isSpeakingTts ? (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {isSpeakingTts ? "Stop Audio" : "Listen"}
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={recording || analyzing}
              onClick={() => handleNewParagraph(category)}
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              New Paragraph
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
          <span className="rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 py-0.5 font-medium text-[var(--text-primary)]">
            {paragraph.level}
          </span>
          <span>Focus: {paragraph.focus}</span>
        </div>

        {/* Paragraph Display (plain before speaking, word-by-word interactive after scoring) */}
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 sm:p-5">
          {!result ? (
            <p className="text-base sm:text-lg leading-relaxed font-medium text-[var(--text-primary)]">
              {paragraph.text}
            </p>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5 leading-relaxed">
                {result.score.wordResults.map((w) => (
                  <button
                    key={`${w.index}-${w.target}`}
                    type="button"
                    onClick={() => speakText(w.target)}
                    title={
                      w.status === "correct"
                        ? "Pronounced clearly — click to hear"
                        : w.spoken
                          ? `Heard "${w.spoken}" (${Math.round(w.similarity * 100)}% match) — click to hear`
                          : "Missed or too quiet — click to hear"
                    }
                    className={`rounded-md border px-2 py-0.5 text-sm sm:text-base font-medium transition ${getWordChipClasses(
                      w.status
                    )}`}
                  >
                    {w.target}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[var(--border-default)] text-xs text-[var(--text-secondary)]">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  Clear ({result.score.matchedCount})
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                  Accent Shift ({result.score.accentShiftCount})
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                  Needs Practice (
                  {result.score.mispronouncedCount + result.score.missedCount})
                </span>
                <span className="ml-auto italic">
                  Click any word to hear native pronunciation
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Recording Controls & Live Level Meter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 rounded-xl border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
          <div className="flex items-center gap-3">
            {!recording ? (
              <Button
                type="button"
                onClick={() => void startRecording()}
                disabled={analyzing}
              >
                {analyzing ? (
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Mic className="h-4 w-4" aria-hidden="true" />
                )}
                {analyzing
                  ? "Scoring Pronunciation..."
                  : result
                    ? "Record Again"
                    : "Start Speaking"}
              </Button>
            ) : (
              <Button
                type="button"
                onClick={stopRecording}
                className="bg-rose-600 text-white hover:bg-rose-700"
              >
                <Square className="h-4 w-4" aria-hidden="true" />
                Stop &amp; Get Score
              </Button>
            )}

            {result && !recording && !analyzing && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => handleNewParagraph(category)}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </Button>
            )}
          </div>

          <div className="flex flex-1 items-center gap-3 sm:max-w-xs">
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--bg-surface)] border border-[var(--border-default)]">
              <div
                className={`h-full transition-all duration-75 ${
                  recording ? "bg-emerald-500" : "bg-[var(--border-default)]"
                }`}
                style={{ width: `${recording ? Math.max(8, micLevel) : 0}%` }}
              />
            </div>
            <span className="w-12 text-right font-mono text-xs font-medium text-[var(--text-secondary)]">
              {formatTimer(elapsedSeconds)}
            </span>
          </div>
        </div>

        {recording && liveTranscript && (
          <div className="rounded-lg border border-dashed border-[var(--border-default)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
            <span className="font-semibold text-[var(--text-primary)]">
              Live capture:{" "}
            </span>
            {liveTranscript}
          </div>
        )}

        {error && <Alert variant="warning">{error}</Alert>}
      </div>

      {/* Results & AI Pronunciation Coach */}
      {result && (
        <div className="space-y-5">
          {/* Score Overview Card */}
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-20 w-20 flex-col items-center justify-center rounded-2xl border ${getScoreBadgeClasses(
                    result.score.overallScore
                  )}`}
                >
                  <span className="text-2xl font-extrabold leading-none">
                    {result.score.overallScore}
                  </span>
                  <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider">
                    / 100
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-[var(--text-primary)]">
                      English Speaking Score
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text-primary)]">
                      <Award className="h-3.5 w-3.5" aria-hidden="true" />
                      CEFR {result.score.cefrLevel}
                    </span>
                    <span className="rounded-full border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
                      {result.score.wordsPerMinute} WPM
                    </span>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)]">
                    {result.score.summary}
                  </p>
                </div>
              </div>
            </div>

            {/* Sub-scores */}
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                {
                  label: "Pronunciation Accuracy",
                  value: result.score.pronunciationScore,
                },
                {
                  label: "Accent Clarity",
                  value: result.score.accentClarityScore,
                },
                {
                  label: "Fluency & Pacing",
                  value: result.score.fluencyScore,
                },
              ].map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[var(--text-secondary)]">
                      {metric.label}
                    </span>
                    <span className="text-[var(--text-primary)]">
                      {metric.value}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
                    <div
                      className="h-full rounded-full bg-[var(--text-primary)] transition-all"
                      style={{ width: `${metric.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* What Whisper Heard */}
            <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                What Our Speech Engine Heard
              </p>
              <p className="text-sm text-[var(--text-primary)]">
                {result.spokenText || "(No speech detected)"}
              </p>
            </div>
          </div>

          {/* AI Accent & Pronunciation Coach */}
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--text-primary)]" aria-hidden="true" />
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                Accent &amp; Pronunciation Feedback
              </h3>
            </div>

            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {result.coaching.accentObservation}
            </p>

            {result.coaching.tips.length > 0 && (
              <ul className="space-y-2">
                {result.coaching.tips.map((tip, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-[var(--text-primary)]"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            )}

            {result.coaching.wordsToPractice.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                  <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                  Words to Practice
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {result.coaching.wordsToPractice.map((item, idx) => (
                    <div
                      key={`${item.word}-${idx}`}
                      className="flex items-start justify-between gap-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-[var(--text-primary)]">
                            {item.word}
                          </span>
                          <span className="rounded bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                            {item.phonetic}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)]">
                          Heard: <span className="font-medium">{item.heardAs}</span>
                        </p>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {item.tip}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => speakText(item.word)}
                      >
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
