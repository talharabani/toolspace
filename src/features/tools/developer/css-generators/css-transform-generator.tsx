"use client";

import { useState } from "react";
import { CssGeneratorShell } from "./CssGeneratorShell";

export default function CssTransformGenerator() {
  const [rotate, setRotate] = useState(12);
  const [scale, setScale] = useState(1.05);
  const [translateX, setTranslateX] = useState(0);
  const [translateY, setTranslateY] = useState(0);
  const [skewX, setSkewX] = useState(0);

  const transformValue = `translate(${translateX}px, ${translateY}px) rotate(${rotate}deg) scale(${scale}) skewX(${skewX}deg)`;
  const cssCode = `.transformed-element {
  transform: ${transformValue};
  transition: transform 0.2s ease;
}`;

  return (
    <CssGeneratorShell
      controls={
        <div className="space-y-4">
          <label className="block text-xs font-medium text-[#242823]">
            Rotate: {rotate}deg
            <input
              type="range"
              min={-180}
              max={180}
              value={rotate}
              onChange={(e) => setRotate(Number(e.target.value))}
              className="mt-1 w-full accent-[#52664D]"
            />
          </label>
          <label className="block text-xs font-medium text-[#242823]">
            Scale: {scale}
            <input
              type="range"
              min={0.5}
              max={1.6}
              step={0.05}
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="mt-1 w-full accent-[#52664D]"
            />
          </label>
          <label className="block text-xs font-medium text-[#242823]">
            Translate X: {translateX}px
            <input
              type="range"
              min={-60}
              max={60}
              value={translateX}
              onChange={(e) => setTranslateX(Number(e.target.value))}
              className="mt-1 w-full accent-[#52664D]"
            />
          </label>
          <label className="block text-xs font-medium text-[#242823]">
            Translate Y: {translateY}px
            <input
              type="range"
              min={-60}
              max={60}
              value={translateY}
              onChange={(e) => setTranslateY(Number(e.target.value))}
              className="mt-1 w-full accent-[#52664D]"
            />
          </label>
          <label className="block text-xs font-medium text-[#242823]">
            Skew X: {skewX}deg
            <input
              type="range"
              min={-35}
              max={35}
              value={skewX}
              onChange={(e) => setSkewX(Number(e.target.value))}
              className="mt-1 w-full accent-[#52664D]"
            />
          </label>
        </div>
      }
      preview={
        <div className="flex h-48 items-center justify-center overflow-hidden">
          <div
            className="flex h-28 w-28 items-center justify-center rounded-xl bg-[#52664D] text-sm font-semibold text-white shadow-sm"
            style={{ transform: transformValue }}
          >
            Preview
          </div>
        </div>
      }
      cssCode={cssCode}
    />
  );
}
