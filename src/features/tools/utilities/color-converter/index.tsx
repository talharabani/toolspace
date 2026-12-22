"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function rgbToHsl(r: number, g: number, b: number): string {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }
  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

function rgbToCmyk(r: number, g: number, b: number): string {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k === 1) return "cmyk(0%, 0%, 0%, 100%)";
  const c = ((1 - rn - k) / (1 - k)) * 100;
  const m = ((1 - gn - k) / (1 - k)) * 100;
  const y = ((1 - bn - k) / (1 - k)) * 100;
  return `cmyk(${Math.round(c)}%, ${Math.round(m)}%, ${Math.round(y)}%, ${Math.round(k * 100)}%)`;
}

export default function ColorConverterModule() {
  const [hex, setHex] = useState("#52664D");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const formats = useMemo(() => {
    const rgb = hexToRgb(hex);
    if (!rgb) return null;
    const [r, g, b] = rgb;
    return {
      hex: `#${hex.replace(/^#/, "").toUpperCase()}`,
      rgb: `rgb(${r}, ${g}, ${b})`,
      hsl: rgbToHsl(r, g, b),
      cmyk: rgbToCmyk(r, g, b),
    };
  }, [hex]);

  async function copyVal(key: string, val: string) {
    await navigator.clipboard?.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1200);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center gap-4">
        <input
          type="color"
          value={formats ? formats.hex : "#52664D"}
          onChange={(e) => setHex(e.target.value.toUpperCase())}
          aria-label="Pick color"
          className="h-14 w-20 cursor-pointer rounded-lg border border-[var(--border-default)]"
        />
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            HEX Color Code
          </label>
          <input
            type="text"
            value={hex}
            onChange={(e) => setHex(e.target.value)}
            placeholder="#52664D"
            className="mt-1 h-10 w-full max-w-xs rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 font-mono text-sm"
          />
        </div>
      </div>

      {formats && (
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { key: "hex", label: "HEX", val: formats.hex },
            { key: "rgb", label: "RGB", val: formats.rgb },
            { key: "hsl", label: "HSL", val: formats.hsl },
            { key: "cmyk", label: "CMYK", val: formats.cmyk },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => copyVal(item.key, item.val)}
              className="flex items-center justify-between rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 text-left hover:border-[var(--accent-primary)] cursor-pointer"
            >
              <div>
                <p className="text-xs text-[var(--text-muted)]">{item.label}</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-[var(--text-primary)]">
                  {item.val}
                </p>
              </div>
              {copiedKey === item.key ? (
                <Check className="h-4 w-4 text-[var(--status-success)]" />
              ) : (
                <Copy className="h-4 w-4 text-[var(--text-muted)]" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
