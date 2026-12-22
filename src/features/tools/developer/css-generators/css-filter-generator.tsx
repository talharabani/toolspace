"use client";

import { useState } from "react";
import { CssGeneratorShell } from "./CssGeneratorShell";

export default function CssFilterGeneratorModule() {
  const [blur, setBlur] = useState(0);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [grayscale, setGrayscale] = useState(0);
  const [saturate, setSaturate] = useState(100);

  const filterStr = `blur(${blur}px) brightness(${brightness}%) contrast(${contrast}%) grayscale(${grayscale}%) saturate(${saturate}%)`;
  const cssCode = `.filtered-element {\n  filter: ${filterStr};\n}`;

  return (
    <CssGeneratorShell
      controls={
        <div className="space-y-3 text-xs">
          <label className="block">Blur ({blur}px)<input type="range" min={0} max={15} value={blur} onChange={(e) => setBlur(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" /></label>
          <label className="block">Brightness ({brightness}%)<input type="range" min={20} max={200} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" /></label>
          <label className="block">Contrast ({contrast}%)<input type="range" min={20} max={200} value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" /></label>
          <label className="block">Grayscale ({grayscale}%)<input type="range" min={0} max={100} value={grayscale} onChange={(e) => setGrayscale(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" /></label>
          <label className="block">Saturate ({saturate}%)<input type="range" min={0} max={250} value={saturate} onChange={(e) => setSaturate(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" /></label>
        </div>
      }
      preview={
        <div
          style={{
            filter: filterStr,
            width: "180px",
            height: "120px",
            borderRadius: "8px",
            background: "linear-gradient(135deg, #52664D, #D2691E, #355C7D)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
            fontWeight: 600,
            fontSize: "14px",
          }}
        >
          Filter Preview
        </div>
      }
      cssCode={cssCode}
    />
  );
}
