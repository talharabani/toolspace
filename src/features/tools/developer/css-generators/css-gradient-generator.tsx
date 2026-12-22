"use client";

import { useState } from "react";
import { CssGeneratorShell } from "./CssGeneratorShell";

export default function CssGradientGeneratorModule() {
  const [angle, setAngle] = useState(135);
  const [c1, setC1] = useState("#52664D");
  const [c2, setC2] = useState("#8FBC8F");

  const bg = `linear-gradient(${angle}deg, ${c1}, ${c2})`;
  const cssCode = `.gradient-bg {\n  background: ${bg};\n}`;

  return (
    <CssGeneratorShell
      controls={
        <div className="space-y-3 text-xs">
          <label className="block">Angle ({angle}°)<input type="range" min={0} max={360} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" /></label>
          <div className="grid grid-cols-2 gap-3">
            <label>Color 1<input type="color" value={c1} onChange={(e) => setC1(e.target.value)} className="mt-1 h-9 w-full rounded border" /></label>
            <label>Color 2<input type="color" value={c2} onChange={(e) => setC2(e.target.value)} className="mt-1 h-9 w-full rounded border" /></label>
          </div>
        </div>
      }
      preview={<div style={{ background: bg, width: "100%", height: "140px", borderRadius: "8px" }} />}
      cssCode={cssCode}
    />
  );
}
