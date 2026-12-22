"use client";

import { useEffect, useState } from "react";
import { Download, Upload, Volume2 } from "lucide-react";
import { Alert, Button } from "@/components/ui/Primitives";

function audioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const length = buffer.length * numChannels * 2 + 44;
  const out = new ArrayBuffer(length);
  const view = new DataView(out);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, "RIFF");
  view.setUint32(4, length - 8, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, length - 44, true);

  let offset = 44;
  for (let i = 0; i < buffer.length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([out], { type: "audio/wav" });
}

export default function VideoNoiseCancellationModule() {
  const [file, setFile] = useState<File | null>(null);
  const [highPassHz, setHighPassHz] = useState(110);
  const [lowPassHz, setLowPassHz] = useState(7500);
  const [voiceBoostDb, setVoiceBoostDb] = useState(4);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    downloadUrl: string;
    filename: string;
    durationSec: number;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (result?.downloadUrl) URL.revokeObjectURL(result.downloadUrl);
    };
  }, [result]);

  async function handleProcess() {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    setResult(null);

    try {
      const arrayBuf = await file.arrayBuffer();
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const tempCtx = new AudioCtx();
      const decoded = await tempCtx.decodeAudioData(arrayBuf);
      await tempCtx.close();

      const offline = new OfflineAudioContext(
        decoded.numberOfChannels,
        decoded.length,
        decoded.sampleRate
      );

      const source = offline.createBufferSource();
      source.buffer = decoded;

      // High-pass removes low rumble/AC hum
      const highPass = offline.createBiquadFilter();
      highPass.type = "highpass";
      highPass.frequency.value = highPassHz;

      // Low-pass removes high hiss
      const lowPass = offline.createBiquadFilter();
      lowPass.type = "lowpass";
      lowPass.frequency.value = lowPassHz;

      // Voice presence EQ boost around 2.5 kHz
      const presence = offline.createBiquadFilter();
      presence.type = "peaking";
      presence.frequency.value = 2500;
      presence.Q.value = 1.2;
      presence.gain.value = voiceBoostDb;

      // Dynamics compressor evens speech levels
      const comp = offline.createDynamicsCompressor();
      comp.threshold.value = -24;
      comp.ratio.value = 4;

      source.connect(highPass);
      highPass.connect(lowPass);
      lowPass.connect(presence);
      presence.connect(comp);
      comp.connect(offline.destination);

      source.start(0);
      const rendered = await offline.startRendering();
      const wavBlob = audioBufferToWavBlob(rendered);

      setResult({
        downloadUrl: URL.createObjectURL(wavBlob),
        filename: `${file.name.replace(/\.[^.]+$/, "")}-cleaned-voice.wav`,
        durationSec: Math.round(rendered.duration),
      });
    } catch {
      setError(
        "Could not decode audio from this file. Try an MP4, WebM, MP3, or WAV file with an audio track."
      );
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6 text-center">
        <Upload className="mx-auto h-6 w-6 text-[var(--accent-primary)]" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
          {file ? file.name : "Select a Video (MP4/WebM) or Audio (MP3/WAV) file"}
        </p>
        <label className="mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)]">
          <span>Choose Media File</span>
          <input
            type="file"
            accept="video/*,audio/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setFile(f);
                setResult(null);
                setError(null);
              }
              e.target.value = "";
            }}
            className="sr-only"
          />
        </label>
      </div>

      {file && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs text-[var(--text-secondary)]">
                Rumble Cut (High-Pass: {highPassHz} Hz)
              </label>
              <input
                type="range"
                min={60}
                max={250}
                step={10}
                value={highPassHz}
                onChange={(e) => setHighPassHz(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--accent-primary)]"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)]">
                Hiss Cut (Low-Pass: {lowPassHz} Hz)
              </label>
              <input
                type="range"
                min={4000}
                max={12000}
                step={500}
                value={lowPassHz}
                onChange={(e) => setLowPassHz(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--accent-primary)]"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)]">
                Voice Clarity Boost (+{voiceBoostDb} dB)
              </label>
              <input
                type="range"
                min={0}
                max={10}
                step={1}
                value={voiceBoostDb}
                onChange={(e) => setVoiceBoostDb(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--accent-primary)]"
              />
            </div>
          </div>

          <Button type="button" onClick={handleProcess} loading={isProcessing}>
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            {isProcessing ? "Cleaning Audio..." : "Remove Background Noise & Export WAV"}
          </Button>
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}

      {result && (
        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 space-y-3">
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            Cleaned Audio Preview ({result.durationSec}s)
          </p>
          <audio controls src={result.downloadUrl} className="w-full" />
          <a
            href={result.downloadUrl}
            download={result.filename}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-[var(--accent-primary)] px-4 text-sm font-medium text-white hover:bg-[var(--accent-hover)]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download Cleaned WAV
          </a>
        </div>
      )}
    </div>
  );
}
