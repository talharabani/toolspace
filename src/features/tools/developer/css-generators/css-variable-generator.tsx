"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { CssGeneratorShell } from "./CssGeneratorShell";

interface CssVarRow {
  id: string;
  name: string;
  value: string;
}

const INITIAL_VARS: CssVarRow[] = [
  { id: "v1", name: "color-bg", value: "#FAFAF7" },
  { id: "v2", name: "color-surface", value: "#FFFFFF" },
  { id: "v3", name: "color-text", value: "#242823" },
  { id: "v4", name: "color-accent", value: "#52664D" },
  { id: "v5", name: "radius-md", value: "8px" },
];

export default function CssVariableGenerator() {
  const [selector, setSelector] = useState(":root");
  const [vars, setVars] = useState<CssVarRow[]>(INITIAL_VARS);

  const updateVar = (id: string, key: "name" | "value", val: string) => {
    setVars((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [key]: val } : row))
    );
  };

  const addVar = () => {
    setVars((prev) => [
      ...prev,
      {
        id: `v-${Date.now()}`,
        name: `token-${prev.length + 1}`,
        value: "#E0E2DC",
      },
    ]);
  };

  const removeVar = (id: string) => {
    setVars((prev) => prev.filter((row) => row.id !== id));
  };

  const cssCode = `${selector.trim() || ":root"} {\n${vars
    .filter((v) => v.name.trim())
    .map(
      (v) =>
        `  --${v.name
          .trim()
          .replace(/^--+/, "")
          .replace(/\s+/g, "-")}: ${v.value.trim()};`
    )
    .join("\n")}\n}`;

  return (
    <CssGeneratorShell
      controls={
        <div className="space-y-3">
          <label className="block text-xs font-medium text-[#242823]">
            Target Selector
            <input
              type="text"
              value={selector}
              onChange={(e) => setSelector(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E0E2DC] bg-white px-3 py-2 font-mono text-xs text-[#242823]"
            />
          </label>
          <div className="space-y-2">
            {vars.map((row) => (
              <div key={row.id} className="flex items-center gap-2">
                <input
                  type="text"
                  value={row.name}
                  onChange={(e) => updateVar(row.id, "name", e.target.value)}
                  placeholder="variable-name"
                  className="w-1/2 rounded-lg border border-[#E0E2DC] bg-white px-2.5 py-1.5 font-mono text-xs text-[#242823]"
                />
                <input
                  type="text"
                  value={row.value}
                  onChange={(e) => updateVar(row.id, "value", e.target.value)}
                  placeholder="value"
                  className="w-1/2 rounded-lg border border-[#E0E2DC] bg-white px-2.5 py-1.5 font-mono text-xs text-[#242823]"
                />
                <button
                  type="button"
                  onClick={() => removeVar(row.id)}
                  aria-label="Remove variable"
                  className="rounded-lg border border-[#E0E2DC] p-1.5 text-[#62675F] hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addVar}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E0E2DC] bg-white px-3 py-1.5 text-xs font-medium text-[#242823] hover:bg-[#FAFAF7]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Variable
          </button>
        </div>
      }
      preview={
        <div className="w-full space-y-2">
          <p className="text-xs font-medium text-[#62675F]">
            Token Swatches & Values
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {vars.map((v) => {
              const isColor =
                /^#([0-9a-fA-F]{3,8})$/.test(v.value.trim()) ||
                v.value.trim().startsWith("rgb") ||
                v.value.trim().startsWith("hsl");
              return (
                <div
                  key={v.id}
                  className="flex items-center justify-between rounded-lg border border-[#E0E2DC] bg-white px-3 py-2 text-xs"
                >
                  <span className="font-mono text-[#242823]">
                    --{v.name.replace(/^--+/, "")}
                  </span>
                  <span className="flex items-center gap-2 font-mono text-[#62675F]">
                    {isColor && (
                      <span
                        className="inline-block h-3.5 w-3.5 rounded border border-[#E0E2DC]"
                        style={{ backgroundColor: v.value.trim() }}
                      />
                    )}
                    {v.value}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      }
      cssCode={cssCode}
    />
  );
}
