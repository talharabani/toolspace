"use client";

import { useState } from "react";
import { CssGeneratorShell } from "./CssGeneratorShell";

export default function CssGridGenerator() {
  const [columns, setColumns] = useState(3);
  const [rows, setRows] = useState(2);
  const [colGap, setColGap] = useState(16);
  const [rowGap, setRowGap] = useState(16);
  const [alignItems, setAlignItems] = useState("stretch");

  const cssCode = `.grid-container {
  display: grid;
  grid-template-columns: repeat(${columns}, minmax(0, 1fr));
  grid-template-rows: repeat(${rows}, minmax(64px, auto));
  column-gap: ${colGap}px;
  row-gap: ${rowGap}px;
  align-items: ${alignItems};
}`;

  const totalItems = columns * rows;

  return (
    <CssGeneratorShell
      controls={
        <div className="space-y-4">
          <label className="block text-xs font-medium text-[#242823]">
            Columns: {columns}
            <input
              type="range"
              min={1}
              max={6}
              value={columns}
              onChange={(e) => setColumns(Number(e.target.value))}
              className="mt-1 w-full accent-[#52664D]"
            />
          </label>
          <label className="block text-xs font-medium text-[#242823]">
            Rows: {rows}
            <input
              type="range"
              min={1}
              max={5}
              value={rows}
              onChange={(e) => setRows(Number(e.target.value))}
              className="mt-1 w-full accent-[#52664D]"
            />
          </label>
          <label className="block text-xs font-medium text-[#242823]">
            Column Gap: {colGap}px
            <input
              type="range"
              min={0}
              max={40}
              value={colGap}
              onChange={(e) => setColGap(Number(e.target.value))}
              className="mt-1 w-full accent-[#52664D]"
            />
          </label>
          <label className="block text-xs font-medium text-[#242823]">
            Row Gap: {rowGap}px
            <input
              type="range"
              min={0}
              max={40}
              value={rowGap}
              onChange={(e) => setRowGap(Number(e.target.value))}
              className="mt-1 w-full accent-[#52664D]"
            />
          </label>
          <label className="block text-xs font-medium text-[#242823]">
            align-items
            <select
              value={alignItems}
              onChange={(e) => setAlignItems(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E0E2DC] bg-white px-3 py-2 text-sm text-[#242823]"
            >
              <option value="stretch">stretch</option>
              <option value="start">start</option>
              <option value="center">center</option>
              <option value="end">end</option>
            </select>
          </label>
        </div>
      }
      preview={
        <div
          className="w-full rounded-lg border border-dashed border-[#B9BEB3] bg-white p-4"
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${rows}, minmax(64px, auto))`,
            columnGap: `${colGap}px`,
            rowGap: `${rowGap}px`,
            alignItems,
          }}
        >
          {Array.from({ length: totalItems }, (_, i) => (
            <div
              key={i}
              className="flex min-h-[56px] items-center justify-center rounded-md border border-[#52664D]/30 bg-[#52664D]/10 text-xs font-semibold text-[#242823]"
            >
              Cell {i + 1}
            </div>
          ))}
        </div>
      }
      cssCode={cssCode}
    />
  );
}
