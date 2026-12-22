"use client";

import { useState } from "react";
import { CssGeneratorShell } from "./CssGeneratorShell";

export default function CssBorderGeneratorModule() {
  const [width, setWidth] = useState(2);
  const [style, setStyle] = useState("solid");
  const [color, setColor] = useState("#52664D");
  const [radius, setRadius] = useState(12);

  const cssCode = `.bordered-box {
  border: ${width}px ${style} ${color};
  border-radius: ${radius}px;
}`;

  return (
    <CssGeneratorShell
      controls={
        <div className="space-y-3 text-xs">
          <label className="block">Border Width ({width}px)<input type="range" min={1} max={16} value={width} onChange={(e) => setWidth(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" /></label>
          <div className="grid grid-cols-2 gap-3">
            <label>Style
              <select value={style} onChange={(e) => setStyle(e.target.value)} className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2">
                {["solid", "dashed", "dotted", "double", "groove", "ridge"].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>Color<input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="mt-1 h-9 w-full rounded border" /></label>
          </div>
          <label className="block">Border Radius ({radius}px)<input type="range" min={0} max={60} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" /></label>
        </div>
      }
      preview={
        <div
          style={{
            width: "160px",
            height: "120px",
            backgroundColor: "#FFFFFF",
            border: `${width}px ${style} ${color}`,
            borderRadius: `${radius}px`,
          }}
        />
      }
      cssCode={cssCode}
    />
  );
}
