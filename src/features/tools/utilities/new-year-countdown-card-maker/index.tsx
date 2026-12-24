"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { Button } from "@/components/ui/Primitives";
import { triggerBlobDownload } from "@/lib/utilities/file-helpers";

const TARGET_2027 = new Date("2027-01-01T00:00:00").getTime();

function getCountdown() {
  const diff = Math.max(0, TARGET_2027 - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, reached: diff === 0 };
}

const CARD_THEMES = [
  { id: "sage", label: "Sage Editorial", bg: "#52664D", card: "#FAFAF7", accent: "#52664D", text: "#242823" },
  { id: "ivory", label: "Warm Ivory", bg: "#EEF2EC", card: "#FFFFFF", accent: "#52664D", text: "#242823" },
  { id: "charcoal", label: "Midnight Slate", bg: "#242823", card: "#2F352E", accent: "#C9D6C3", text: "#FAFAF7" },
  { id: "sand", label: "Warm Gold Sand", bg: "#F4EFE6", card: "#FFFFFF", accent: "#8A6116", text: "#242823" },
] as const;

const WISH_PRESETS = [
  "Wishing you a peaceful, healthy, and successful 2027!",
  "Naya saal 2027 aap aur aap ke ghar walon ke liye khushiyan aur kamyabiyan laye!",
  "May 2027 bring fresh opportunities, clarity, and growth.",
];

export default function NewYearCountdownCardMakerModule() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [countdown, setCountdown] = useState(getCountdown);
  const [recipient, setRecipient] = useState("Dear Friend");
  const [sender, setSender] = useState("Warmly, Your Name");
  const [message, setMessage] = useState(WISH_PRESETS[0]);
  const [themeId, setThemeId] = useState<string>("sage");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(getCountdown());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const theme = CARD_THEMES.find((t) => t.id === themeId) ?? CARD_THEMES[0];

  const drawCard = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 1080;
    const h = 720;
    canvas.width = w;
    canvas.height = h;

    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, w, h);

    // Inner card frame
    ctx.fillStyle = theme.card;
    ctx.beginPath();
    ctx.roundRect(64, 64, w - 128, h - 128, 24);
    ctx.fill();

    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(84, 84, w - 168, h - 168, 18);
    ctx.stroke();

    // Header
    ctx.fillStyle = theme.accent;
    ctx.textAlign = "center";
    ctx.font = "600 24px system-ui, sans-serif";
    ctx.fillText("HAPPY NEW YEAR", w / 2, 165);

    ctx.font = "800 108px system-ui, sans-serif";
    ctx.fillText("2027", w / 2, 275);

    ctx.fillStyle = theme.text;
    ctx.font = "600 32px system-ui, sans-serif";
    ctx.fillText(recipient.trim() || "Dear Friend", w / 2, 350);

    // Wrap message
    ctx.font = "400 28px system-ui, sans-serif";
    const words = (message.trim() || WISH_PRESETS[0]).split(/\s+/);
    const lines: string[] = [];
    let curr = "";
    for (const word of words) {
      const test = curr ? `${curr} ${word}` : word;
      if (ctx.measureText(test).width > w - 260 && curr) {
        lines.push(curr);
        curr = word;
      } else {
        curr = test;
      }
    }
    if (curr) lines.push(curr);

    lines.slice(0, 4).forEach((line, i) => {
      ctx.fillText(line, w / 2, 415 + i * 40);
    });

    ctx.fillStyle = theme.accent;
    ctx.font = "600 24px system-ui, sans-serif";
    ctx.fillText(sender.trim() || "", w / 2, 600);
  }, [theme, recipient, sender, message]);

  useEffect(() => {
    drawCard();
  }, [drawCard]);

  function handleDownload() {
    canvasRef.current?.toBlob((blob) => {
      if (!blob) return;
      triggerBlobDownload(blob, "happy-new-year-2027-card.png");
    }, "image/png");
  }

  function handleCopy() {
    if (!navigator.clipboard || typeof ClipboardItem === "undefined") return;
    canvasRef.current?.toBlob(async (blob) => {
      if (!blob) return;
      try {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      } catch {
        // Ignore clipboard restriction
      }
    }, "image/png");
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-6">
      {/* Live Countdown */}
      <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 text-center space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
          {countdown.reached ? "Happy New Year 2027!" : "Countdown to January 1, 2027"}
        </p>
        <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-lg mx-auto">
          {[
            { label: "Days", val: countdown.days },
            { label: "Hours", val: countdown.hours },
            { label: "Minutes", val: countdown.minutes },
            { label: "Seconds", val: countdown.seconds },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] py-3"
            >
              <p className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                {String(item.val).padStart(2, "0")}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Card Customizer */}
      <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Card Theme
            </label>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {CARD_THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setThemeId(t.id)}
                  className={`rounded-md border px-2.5 py-2 text-xs font-medium cursor-pointer ${
                    themeId === t.id
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                      : "border-[var(--border-default)] bg-[var(--bg-canvas)]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Recipient Name
            </label>
            <input
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Wish Message
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] p-2.5 text-sm"
            />
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {WISH_PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setMessage(p)}
                  className="rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2 py-1 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Preset {idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              From / Signature
            </label>
            <input
              type="text"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <Button type="button" onClick={handleDownload}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Download Card PNG
            </Button>
            <Button type="button" variant="secondary" onClick={handleCopy}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied!" : "Copy"}
            </Button>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-2 flex items-center justify-center">
          <canvas ref={canvasRef} className="w-full h-auto max-w-full rounded" />
        </div>
      </div>
    </div>
  );
}
