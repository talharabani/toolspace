"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, Copy, Download, Mic, MicOff, Trash2 } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";
import { triggerBlobDownload } from "@/lib/utilities/file-helpers";

const emptySubscribe = () => () => {};

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [alt: number]: { transcript: string };
    };
  };
}

const LANGUAGES = [
  { code: "en-US", label: "English (US)" },
  { code: "en-GB", label: "English (UK)" },
  { code: "ur-PK", label: "Urdu (Pakistan)" },
  { code: "hi-IN", label: "Hindi (India)" },
  { code: "ar-SA", label: "Arabic" },
  { code: "es-ES", label: "Spanish" },
  { code: "fr-FR", label: "French" },
  { code: "de-DE", label: "German" },
];

export default function SpeechToTextModule() {
  const recRef = useRef<SpeechRecognitionInstance | null>(null);
  const supported = useSyncExternalStore(
    emptySubscribe,
    () => {
      if (typeof window === "undefined") return false;
      const win = window as unknown as {
        SpeechRecognition?: unknown;
        webkitSpeechRecognition?: unknown;
      };
      return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
    },
    () => true
  );
  const [lang, setLang] = useState("en-US");
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    return () => {
      recRef.current?.stop();
    };
  }, []);

  function toggleListening() {
    setError(null);
    if (isListening) {
      recRef.current?.stop();
      setIsListening(false);
      setInterim("");
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) return;

    const rec = new Ctor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = lang;

    rec.onresult = (event) => {
      let finalChunk = "";
      let interimChunk = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const text = res[0]?.transcript ?? "";
        if (res.isFinal) finalChunk += text + " ";
        else interimChunk += text;
      }
      if (finalChunk) {
        setTranscript((prev) => (prev + " " + finalChunk).trim());
      }
      setInterim(interimChunk);
    };

    rec.onerror = (ev) => {
      setError(
        ev.error === "not-allowed"
          ? "Microphone permission was denied. Allow microphone access in your browser."
          : `Speech recognition error: ${ev.error || "unknown"}`
      );
      setIsListening(false);
    };

    rec.onend = () => {
      setIsListening(false);
      setInterim("");
    };

    recRef.current = rec;
    rec.start();
    setIsListening(true);
  }

  async function handleCopy() {
    if (!transcript) return;
    await navigator.clipboard?.writeText(transcript);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function handleDownloadTxt() {
    if (!transcript) return;
    const blob = new Blob([transcript], { type: "text/plain;charset=utf-8" });
    triggerBlobDownload(blob, "transcript.txt");
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      {!supported && (
        <Alert variant="warning">
          Live Speech Recognition is not supported in this browser. Try Google
          Chrome, Microsoft Edge, or Safari.
        </Alert>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <label
            htmlFor="stt-lang"
            className="text-xs font-medium text-[var(--text-secondary)]"
          >
            Language:
          </label>
          <select
            id="stt-lang"
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            disabled={isListening}
            className="h-9 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        <Button
          type="button"
          onClick={toggleListening}
          disabled={!supported}
        >
          {isListening ? (
            <>
              <MicOff className="h-4 w-4" aria-hidden="true" />
              Stop Dictation
            </>
          ) : (
            <>
              <Mic className="h-4 w-4" aria-hidden="true" />
              Start Dictation
            </>
          )}
        </Button>
      </div>

      {isListening && (
        <p className="text-xs font-medium text-[var(--accent-primary)]">
          Listening... speak into your microphone.
        </p>
      )}

      {error && <Alert variant="error">{error}</Alert>}

      <textarea
        rows={7}
        value={interim ? `${transcript} ${interim}`.trim() : transcript}
        onChange={(e) => setTranscript(e.target.value)}
        placeholder="Your spoken words will appear here..."
        aria-label="Speech transcript"
        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed"
      />

      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={handleCopy} disabled={!transcript}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy"}
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={handleDownloadTxt} disabled={!transcript}>
          <Download className="h-4 w-4" aria-hidden="true" />
          Download .txt
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            setTranscript("");
            setInterim("");
          }}
          disabled={!transcript}
        >
          <Trash2 className="h-4 w-4" />
          Clear
        </Button>
      </div>
    </div>
  );
}
