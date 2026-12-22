"use client";

import { useState } from "react";
import { CssGeneratorShell } from "./CssGeneratorShell";

export default function CssFlexboxGeneratorModule() {
  const [direction, setDirection] = useState<"row" | "column">("row");
  const [justify, setJustify] = useState("center");
  const [align, setAlign] = useState("center");
  const [gap, setGap] = useState(12);

  const cssCode = `.flex-container {
  display: flex;
  flex-direction: ${direction};
  justify-content: ${justify};
  align-items: ${align};
  gap: ${gap}px;
}`;

  return (
    <CssGeneratorShell
      controls={
        <div className="space-y-3 text-xs">
          <label className="block">flex-direction
            <select value={direction} onChange={(e) => setDirection(e.target.value as "row" | "column")} className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2">
              <option value="row">row</option>
              <option value="column">column</option>
            </select>
          </label>
          <label className="block">justify-content
            <select value={justify} onChange={(e) => setJustify(e.target.value)} className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2">
              {["flex-start", "center", "flex-end", "space-between", "space-around"].map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </label>
          <label className="block">align-items
            <select value={align} onChange={(e) => setAlign(e.target.value)} className="mt-1 h-9 w-full rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2">
              {["flex-start", "center", "flex-end", "stretch"].map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </label>
          <label className="block">gap ({gap}px)<input type="range" min={0} max={32} value={gap} onChange={(e) => setGap(Number(e.target.value))} className="w-full accent-[var(--accent-primary)]" /></label>
        </div>
      }
      preview={
        <div
          style={{
            display: "flex",
            flexDirection: direction,
            justifyContent: justify,
            alignItems: align,
            gap: `${gap}px`,
            width: "100%",
            minHeight: "140px",
          }}
        >
          {[1, 2, 3].map((n) => (
            <div key={n} className="rounded bg-[#52664D] px-3.5 py-2 text-xs font-semibold text-white">
              Item {n}
            </div>
          ))}
        </div>
      }
      cssCode={cssCode}
    />
  );
}
