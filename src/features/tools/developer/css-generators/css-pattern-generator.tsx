"use client";

import { useState } from "react";
import { CssGeneratorShell } from "./CssGeneratorShell";

type PatternType = "dots" | "grid" | "stripes" | "checker";

export default function CssPatternGenerator() {
  const [pattern, setPattern] = useState<PatternType>("dots");
  const [fg, setFg] = useState("#52664D");
  const [bg, setBg] = useState("#FAFAF7");
  const [size, setSize] = useState(24);
  const [opacity, setOpacity] = useState(25);

  const alphaHex = Math.round((opacity / 100) * 255)
    .toString(16)
    .padStart(2, "0");
  const fgWithAlpha = `${fg}${alphaHex}`;

  let backgroundImage = "";
  let backgroundSize = `${size}px ${size}px`;
  let backgroundPosition = "0 0";

  if (pattern === "dots") {
    backgroundImage = `radial-gradient(${fgWithAlpha} 1.5px, transparent 1.5px)`;
  } else if (pattern === "grid") {
    backgroundImage = `linear-gradient(to right, ${fgWithAlpha} 1px, transparent 1px), linear-gradient(to bottom, ${fgWithAlpha} 1px, transparent 1px)`;
  } else if (pattern === "stripes") {
    backgroundImage = `repeating-linear-gradient(45deg, ${fgWithAlpha}, ${fgWithAlpha} 2px, transparent 2px, transparent ${size / 2}px)`;
    backgroundSize = "auto";
  } else {
    const half = Math.round(size / 2);
    backgroundImage = `linear-gradient(45deg, ${fgWithAlpha} 25%, transparent 25%), linear-gradient(-45deg, ${fgWithAlpha} 25%, transparent 25%), linear-gradient(45deg, transparent 75%, ${fgWithAlpha} 75%), linear-gradient(-45deg, transparent 75%, ${fgWithAlpha} 75%)`;
    backgroundSize = `${size}px ${size}px`;
    backgroundPosition = `0 0, 0 ${half}px, ${half}px -${half}px, -${half}px 0`;
  }

  const cssCode = `.pattern-bg {
  background-color: ${bg};
  background-image: ${backgroundImage};${
    backgroundSize !== "auto" ? `\n  background-size: ${backgroundSize};` : ""
  }${
    backgroundPosition !== "0 0"
      ? `\n  background-position: ${backgroundPosition};`
      : ""
  }
}`;

  return (
    <CssGeneratorShell
      controls={
        <div className="space-y-4">
          <label className="block text-xs font-medium text-[#242823]">
            Pattern Style
            <select
              value={pattern}
              onChange={(e) => setPattern(e.target.value as PatternType)}
              className="mt-1 w-full rounded-lg border border-[#E0E2DC] bg-white px-3 py-2 text-sm text-[#242823]"
            >
              <option value="dots">Polka Dots</option>
              <option value="grid">Graph Grid</option>
              <option value="stripes">Diagonal Stripes</option>
              <option value="checker">Checkerboard</option>
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-medium text-[#242823]">
              Pattern Color
              <input
                type="color"
                value={fg}
                onChange={(e) => setFg(e.target.value)}
                className="mt-1 block h-9 w-full cursor-pointer rounded border border-[#E0E2DC]"
              />
            </label>
            <label className="block text-xs font-medium text-[#242823]">
              Background Color
              <input
                type="color"
                value={bg}
                onChange={(e) => setBg(e.target.value)}
                className="mt-1 block h-9 w-full cursor-pointer rounded border border-[#E0E2DC]"
              />
            </label>
          </div>
          <label className="block text-xs font-medium text-[#242823]">
            Pattern Spacing: {size}px
            <input
              type="range"
              min={10}
              max={64}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="mt-1 w-full accent-[#52664D]"
            />
          </label>
          <label className="block text-xs font-medium text-[#242823]">
            Pattern Opacity: {opacity}%
            <input
              type="range"
              min={5}
              max={100}
              value={opacity}
              onChange={(e) => setOpacity(Number(e.target.value))}
              className="mt-1 w-full accent-[#52664D]"
            />
          </label>
        </div>
      }
      preview={
        <div
          className="h-56 w-full rounded-xl border border-[#E0E2DC]"
          style={{
            backgroundColor: bg,
            backgroundImage,
            backgroundSize,
            backgroundPosition,
          }}
        />
      }
      cssCode={cssCode}
    />
  );
}
