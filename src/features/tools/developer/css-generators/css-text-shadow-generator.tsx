"use client";

import { useState } from "react";
import { CssGeneratorShell } from "./CssGeneratorShell";

export default function CssTextShadowGenerator() {
  const [sampleText, setSampleText] = useState("Toolspace Typography");
  const [offsetX, setOffsetX] = useState(2);
  const [offsetY, setOffsetY] = useState(4);
  const [blur, setBlur] = useState(8);
  const [shadowColor, setShadowColor] = useState("#242823");
  const [opacity, setOpacity] = useState(30);
  const [textColor, setTextColor] = useState("#242823");

  const r = parseInt(shadowColor.slice(1, 3), 16);
  const g = parseInt(shadowColor.slice(3, 5), 16);
  const b = parseInt(shadowColor.slice(5, 7), 16);
  const rgba = `rgba(${r}, ${g}, ${b}, ${(opacity / 100).toFixed(2)})`;
  const textShadow = `${offsetX}px ${offsetY}px ${blur}px ${rgba}`;

  const cssCode = `.shadow-text {
  color: ${textColor};
  text-shadow: ${textShadow};
}`;

  return (
    <CssGeneratorShell
      controls={
        <div className="space-y-4">
          <label className="block text-xs font-medium text-[#242823]">
            Preview Text
            <input
              type="text"
              value={sampleText}
              onChange={(e) => setSampleText(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E0E2DC] bg-white px-3 py-2 text-sm text-[#242823]"
            />
          </label>
          <label className="block text-xs font-medium text-[#242823]">
            Horizontal Offset: {offsetX}px
            <input
              type="range"
              min={-25}
              max={25}
              value={offsetX}
              onChange={(e) => setOffsetX(Number(e.target.value))}
              className="mt-1 w-full accent-[#52664D]"
            />
          </label>
          <label className="block text-xs font-medium text-[#242823]">
            Vertical Offset: {offsetY}px
            <input
              type="range"
              min={-25}
              max={25}
              value={offsetY}
              onChange={(e) => setOffsetY(Number(e.target.value))}
              className="mt-1 w-full accent-[#52664D]"
            />
          </label>
          <label className="block text-xs font-medium text-[#242823]">
            Blur Radius: {blur}px
            <input
              type="range"
              min={0}
              max={40}
              value={blur}
              onChange={(e) => setBlur(Number(e.target.value))}
              className="mt-1 w-full accent-[#52664D]"
            />
          </label>
          <label className="block text-xs font-medium text-[#242823]">
            Shadow Opacity: {opacity}%
            <input
              type="range"
              min={0}
              max={100}
              value={opacity}
              onChange={(e) => setOpacity(Number(e.target.value))}
              className="mt-1 w-full accent-[#52664D]"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-medium text-[#242823]">
              Text Color
              <input
                type="color"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
                className="mt-1 block h-9 w-full cursor-pointer rounded border border-[#E0E2DC]"
              />
            </label>
            <label className="block text-xs font-medium text-[#242823]">
              Shadow Color
              <input
                type="color"
                value={shadowColor}
                onChange={(e) => setShadowColor(e.target.value)}
                className="mt-1 block h-9 w-full cursor-pointer rounded border border-[#E0E2DC]"
              />
            </label>
          </div>
        </div>
      }
      preview={
        <div
          className="text-center text-3xl font-bold tracking-tight"
          style={{ color: textColor, textShadow }}
        >
          {sampleText || "Sample Text"}
        </div>
      }
      cssCode={cssCode}
    />
  );
}
