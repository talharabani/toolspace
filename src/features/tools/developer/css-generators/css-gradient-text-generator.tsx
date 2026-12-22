"use client";

import { useState } from "react";
import { CssGeneratorShell } from "./CssGeneratorShell";

export default function CssGradientTextGeneratorModule() {
  const [text, setText] = useState("Gradient Text");
  const [angle, setAngle] = useState(90);
  const [c1, setC1] = useState("#52664D");
  const [c2, setC2] = useState("#355C7D");

  const bg = `linear-gradient(${angle}deg, ${c1}, ${c2})`;
  const cssCode = `.gradient-text {
  background: ${bg};
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}`;

  return (
    <CssGeneratorShell
      controls={
        <div className="space-y-3 text-xs">
          <label className="block">Sample Text<input type="text" value={text} onChange={(e) => setText(e.target.value)} className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm" /></label>
          <label className="block">Angle ({angle}°)<input type="range" min={0} max={360} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" /></label>
          <div className="grid grid-cols-2 gap-3">
            <label>Color 1<input type="color" value={c1} onChange={(e) => setC1(e.target.value)} className="mt-1 h-9 w-full rounded border" /></label>
            <label>Color 2<input type="color" value={c2} onChange={(e) => setC2(e.target.value)} className="mt-1 h-9 w-full rounded border" /></label>
          </div>
        </div>
      }
      preview={
        <p
          style={{
            background: bg,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            fontSize: "28px",
            fontWeight: 800,
          }}
        >
          {text}
        </p>
      }
      cssCode={cssCode}
    />
  );
}
