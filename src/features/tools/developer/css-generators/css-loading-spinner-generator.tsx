"use client";

import { useState } from "react";
import { CssGeneratorShell } from "./CssGeneratorShell";

type SpinnerStyle = "ring" | "dual-ring" | "pulse";

export default function CssLoadingSpinnerGenerator() {
  const [style, setStyle] = useState<SpinnerStyle>("ring");
  const [size, setSize] = useState(44);
  const [thickness, setThickness] = useState(4);
  const [color, setColor] = useState("#52664D");
  const [trackColor, setTrackColor] = useState("#E0E2DC");
  const [speed, setSpeed] = useState(0.9);

  let cssCode = "";
  if (style === "ring") {
    cssCode = `.spinner {
  width: ${size}px;
  height: ${size}px;
  border: ${thickness}px solid ${trackColor};
  border-top-color: ${color};
  border-radius: 50%;
  animation: spin ${speed}s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}`;
  } else if (style === "dual-ring") {
    cssCode = `.spinner {
  width: ${size}px;
  height: ${size}px;
  border: ${thickness}px solid transparent;
  border-top-color: ${color};
  border-bottom-color: ${color};
  border-radius: 50%;
  animation: spin ${speed}s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}`;
  } else {
    cssCode = `.spinner {
  width: ${size}px;
  height: ${size}px;
  background-color: ${color};
  border-radius: 50%;
  animation: pulse ${speed}s ease-in-out infinite;
}
@keyframes pulse {
  0%, 100% { transform: scale(0.8); opacity: 0.4; }
  50% { transform: scale(1); opacity: 1; }
}`;
  }

  return (
    <CssGeneratorShell
      controls={
        <div className="space-y-4">
          <label className="block text-xs font-medium text-[#242823]">
            Spinner Variant
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value as SpinnerStyle)}
              className="mt-1 w-full rounded-lg border border-[#E0E2DC] bg-white px-3 py-2 text-sm text-[#242823]"
            >
              <option value="ring">Classic Ring</option>
              <option value="dual-ring">Dual Arc Ring</option>
              <option value="pulse">Pulse Circle</option>
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-medium text-[#242823]">
              Accent Color
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="mt-1 block h-9 w-full cursor-pointer rounded border border-[#E0E2DC]"
              />
            </label>
            <label className="block text-xs font-medium text-[#242823]">
              Track Color
              <input
                type="color"
                value={trackColor}
                onChange={(e) => setTrackColor(e.target.value)}
                className="mt-1 block h-9 w-full cursor-pointer rounded border border-[#E0E2DC]"
              />
            </label>
          </div>
          <label className="block text-xs font-medium text-[#242823]">
            Size: {size}px
            <input
              type="range"
              min={20}
              max={96}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="mt-1 w-full accent-[#52664D]"
            />
          </label>
          {style !== "pulse" && (
            <label className="block text-xs font-medium text-[#242823]">
              Stroke Width: {thickness}px
              <input
                type="range"
                min={2}
                max={12}
                value={thickness}
                onChange={(e) => setThickness(Number(e.target.value))}
                className="mt-1 w-full accent-[#52664D]"
              />
            </label>
          )}
          <label className="block text-xs font-medium text-[#242823]">
            Duration: {speed}s
            <input
              type="range"
              min={0.3}
              max={2.5}
              step={0.1}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="mt-1 w-full accent-[#52664D]"
            />
          </label>
        </div>
      }
      preview={
        <div className="flex h-40 items-center justify-center">
          <style>{cssCode}</style>
          <div className="spinner" aria-label="Loading spinner preview" />
        </div>
      }
      cssCode={cssCode}
    />
  );
}
