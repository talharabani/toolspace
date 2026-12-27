"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Pause, Play, Square, Volume2 } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";

const emptySubscribe = () => () => {};

export default function TextToSpeechModule() {
  const [text, setText] = useState(
    "Welcome to OmniTools. Paste or type any text here and click Speak to listen."
  );
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState("");
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const supported = useSyncExternalStore(
    emptySubscribe,
    () => typeof window !== "undefined" && "speechSynthesis" in window,
    () => true
  );

  useEffect(() => {
    if (!supported) return;

    function loadVoices() {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
      if (list.length > 0) {
        setSelectedVoiceUri((prev) => {
          if (prev && list.some((v) => v.voiceURI === prev)) return prev;
          const english = list.find((v) => v.lang.startsWith("en")) ?? list[0];
          return english.voiceURI;
        });
      }
    }

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  function handleSpeak() {
    if (!supported || !text.trim()) return;
    setSpeechError(null);
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const availableVoices =
      voices.length > 0 ? voices : window.speechSynthesis.getVoices();
    const chosen = availableVoices.find((v) => v.voiceURI === selectedVoiceUri);
    if (chosen) {
      utterance.voice = chosen;
      utterance.lang = chosen.lang;
    }
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = 1;

    utterance.onstart = () => {
      setIsSpeaking(true);
      setIsPaused(false);
    };
    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };
    utterance.onerror = (event) => {
      setIsSpeaking(false);
      setIsPaused(false);
      if (event.error !== "interrupted" && event.error !== "canceled") {
        setSpeechError(
          `Speech playback error (${event.error || "unavailable"}). Check your device volume or try a different voice.`
        );
      }
    };

    // Short delay after cancel() prevents Chrome/Edge from silently dropping speak()
    window.setTimeout(() => {
      window.speechSynthesis.resume();
      window.speechSynthesis.speak(utterance);
    }, 60);
  }

  function handlePauseResume() {
    if (!supported) return;
    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    } else {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  }

  function handleStop() {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      {!supported && (
        <Alert variant="warning">
          Text-to-Speech (Web Speech Synthesis) is not supported in this browser.
        </Alert>
      )}

      {speechError && <Alert variant="error">{speechError}</Alert>}

      <textarea
        rows={6}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type or paste text to read aloud..."
        aria-label="Text to speak"
        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed"
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Voice
          </label>
          <select
            value={selectedVoiceUri}
            onChange={(e) => setSelectedVoiceUri(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            {voices.length === 0 ? (
              <option value="">Default System Voice</option>
            ) : (
              voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))
            )}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Speed ({rate.toFixed(1)}x)
          </label>
          <input
            type="range"
            min={0.5}
            max={2}
            step={0.1}
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="mt-3 w-full accent-[var(--accent-primary)]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Pitch ({pitch.toFixed(1)})
          </label>
          <input
            type="range"
            min={0.5}
            max={2}
            step={0.1}
            value={pitch}
            onChange={(e) => setPitch(Number(e.target.value))}
            className="mt-3 w-full accent-[var(--accent-primary)]"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <Button type="button" onClick={handleSpeak} disabled={!supported || !text.trim()}>
          <Volume2 className="h-4 w-4" aria-hidden="true" />
          {isSpeaking ? "Restart" : "Speak"}
        </Button>

        {isSpeaking && (
          <>
            <Button type="button" variant="secondary" onClick={handlePauseResume}>
              {isPaused ? (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  Resume
                </>
              ) : (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  Pause
                </>
              )}
            </Button>
            <Button type="button" variant="ghost" onClick={handleStop}>
              <Square className="h-4 w-4" aria-hidden="true" />
              Stop
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
