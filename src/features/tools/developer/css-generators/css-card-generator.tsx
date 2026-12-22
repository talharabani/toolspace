"use client";

import { useState } from "react";
import { CssGeneratorShell } from "./CssGeneratorShell";

export default function CssCardGeneratorModule() {
  const [bg, setBg] = useState("#FFFFFF");
  const [borderColor, setBorderColor] = useState("#E0E2DC");
  const [padding, setPadding] = useState(20);
  const [radius, setRadius] = useState(10);
  const [shadowBlur, setShadowBlur] = useState(12);

  const cssCode = `.custom-card {
  background-color: ${bg};
  border: 1px solid ${borderColor};
  border-radius: ${radius}px;
  padding: ${padding}px;
  box-shadow: 0 4px ${shadowBlur}px rgba(0, 0, 0, 0.06);
}`;

  return (
    <CssGeneratorShell
      controls={
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <label>Background<input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="mt-1 h-9 w-full rounded border" /></label>
            <label>Border Color<input type="color" value={borderColor} onChange={(e) => setBorderColor(e.target.value)} className="mt-1 h-9 w-full rounded border" /></label>
          </div>
          <label className="block">Padding ({padding}px)<input type="range" min={8} max={40} value={padding} onChange={(e) => setPadding(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" /></label>
          <label className="block">Border Radius ({radius}px)<input type="range" min={0} max={28} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" /></label>
          <label className="block">Shadow Blur ({shadowBlur}px)<input type="range" min={0} max={36} value={shadowBlur} onChange={(e) => setShadowBlur(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" /></label>
        </div>
      }
      preview={
        <div
          style={{
            backgroundColor: bg,
            border: `1px solid ${borderColor}`,
            borderRadius: `${radius}px`,
            padding: `${padding}px`,
            boxShadow: `0 4px ${shadowBlur}px rgba(0, 0, 0, 0.06)`,
            maxWidth: "260px",
          }}
        >
          <p className="text-sm font-semibold text-[#242823]">Card Title</p>
          <p className="mt-1 text-xs text-[#62675F]">
            Clean, reusable card container preview with live border and shadow.
          </p>
        </div>
      }
      cssCode={cssCode}
    />
  );
}
