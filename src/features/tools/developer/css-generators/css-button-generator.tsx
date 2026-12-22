"use client";

import { useState } from "react";
import { CssGeneratorShell } from "./CssGeneratorShell";

export default function CssButtonGeneratorModule() {
  const [label, setLabel] = useState("Get Started");
  const [bg, setBg] = useState("#52664D");
  const [textColor, setTextColor] = useState("#FFFFFF");
  const [px, setPx] = useState(20);
  const [py, setPy] = useState(10);
  const [radius, setRadius] = useState(6);
  const [fontSize, setFontSize] = useState(15);

  const cssCode = `.custom-btn {
  background-color: ${bg};
  color: ${textColor};
  padding: ${py}px ${px}px;
  border-radius: ${radius}px;
  font-size: ${fontSize}px;
  font-weight: 600;
  border: none;
  cursor: pointer;
}`;

  return (
    <CssGeneratorShell
      controls={
        <>
          <div>
            <label className="block text-xs text-[var(--text-secondary)]">Button Label</label>
            <input type="text" value={label} onChange={(e) => setLabel(e.target.value)} className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[var(--text-secondary)]">Background</label>
              <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="mt-1 h-9 w-full rounded border border-[var(--border-default)]" />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)]">Text Color</label>
              <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="mt-1 h-9 w-full rounded border border-[var(--border-default)]" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <label>Padding X ({px}px)<input type="range" min={8} max={48} value={px} onChange={(e) => setPx(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" /></label>
            <label>Padding Y ({py}px)<input type="range" min={4} max={24} value={py} onChange={(e) => setPy(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" /></label>
            <label>Radius ({radius}px)<input type="range" min={0} max={32} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" /></label>
            <label>Font Size ({fontSize}px)<input type="range" min={12} max={24} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" /></label>
          </div>
        </>
      }
      preview={
        <button
          type="button"
          style={{
            backgroundColor: bg,
            color: textColor,
            padding: `${py}px ${px}px`,
            borderRadius: `${radius}px`,
            fontSize: `${fontSize}px`,
            fontWeight: 600,
            border: "none",
            cursor: "pointer",
          }}
        >
          {label}
        </button>
      }
      cssCode={cssCode}
    />
  );
}
