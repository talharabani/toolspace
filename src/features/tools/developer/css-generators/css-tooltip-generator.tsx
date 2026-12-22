"use client";

import { useState } from "react";
import { CssGeneratorShell } from "./CssGeneratorShell";

type Placement = "top" | "bottom" | "left" | "right";

export default function CssTooltipGenerator() {
  const [text, setText] = useState("Helpful tooltip message");
  const [placement, setPlacement] = useState<Placement>("top");
  const [bg, setBg] = useState("#242823");
  const [fg, setFg] = useState("#FFFFFF");
  const [radius, setRadius] = useState(6);

  const posMap: Record<Placement, string> = {
    top: "bottom: calc(100% + 8px); left: 50%; transform: translateX(-50%);",
    bottom: "top: calc(100% + 8px); left: 50%; transform: translateX(-50%);",
    left: "right: calc(100% + 8px); top: 50%; transform: translateY(-50%);",
    right: "left: calc(100% + 8px); top: 50%; transform: translateY(-50%);",
  };

  const cssCode = `.tooltip-wrap {
  position: relative;
  display: inline-block;
}
.tooltip-box {
  position: absolute;
  ${posMap[placement]}
  background-color: ${bg};
  color: ${fg};
  padding: 6px 10px;
  border-radius: ${radius}px;
  font-size: 12px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease;
}
.tooltip-wrap:hover .tooltip-box {
  opacity: 1;
}`;

  const inlinePos: React.CSSProperties =
    placement === "top"
      ? { bottom: "calc(100% + 8px)", left: "50%", transform: "translateX(-50%)" }
      : placement === "bottom"
      ? { top: "calc(100% + 8px)", left: "50%", transform: "translateX(-50%)" }
      : placement === "left"
      ? { right: "calc(100% + 8px)", top: "50%", transform: "translateY(-50%)" }
      : { left: "calc(100% + 8px)", top: "50%", transform: "translateY(-50%)" };

  return (
    <CssGeneratorShell
      controls={
        <div className="space-y-4">
          <label className="block text-xs font-medium text-[#242823]">
            Tooltip Text
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E0E2DC] bg-white px-3 py-2 text-sm text-[#242823]"
            />
          </label>
          <label className="block text-xs font-medium text-[#242823]">
            Placement
            <select
              value={placement}
              onChange={(e) => setPlacement(e.target.value as Placement)}
              className="mt-1 w-full rounded-lg border border-[#E0E2DC] bg-white px-3 py-2 text-sm text-[#242823]"
            >
              <option value="top">Top</option>
              <option value="bottom">Bottom</option>
              <option value="left">Left</option>
              <option value="right">Right</option>
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-medium text-[#242823]">
              Background
              <input
                type="color"
                value={bg}
                onChange={(e) => setBg(e.target.value)}
                className="mt-1 block h-9 w-full cursor-pointer rounded border border-[#E0E2DC]"
              />
            </label>
            <label className="block text-xs font-medium text-[#242823]">
              Text Color
              <input
                type="color"
                value={fg}
                onChange={(e) => setFg(e.target.value)}
                className="mt-1 block h-9 w-full cursor-pointer rounded border border-[#E0E2DC]"
              />
            </label>
          </div>
          <label className="block text-xs font-medium text-[#242823]">
            Border Radius: {radius}px
            <input
              type="range"
              min={0}
              max={16}
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
              className="mt-1 w-full accent-[#52664D]"
            />
          </label>
        </div>
      }
      preview={
        <div className="flex h-44 items-center justify-center">
          <div className="relative inline-block">
            <button
              type="button"
              className="rounded-lg border border-[#E0E2DC] bg-white px-4 py-2 text-sm font-medium text-[#242823]"
            >
              Hover Target
            </button>
            <div
              style={{
                position: "absolute",
                ...inlinePos,
                backgroundColor: bg,
                color: fg,
                padding: "6px 10px",
                borderRadius: `${radius}px`,
                fontSize: "12px",
                whiteSpace: "nowrap",
              }}
            >
              {text || "Tooltip"}
            </div>
          </div>
        </div>
      }
      cssCode={cssCode}
    />
  );
}
