"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Search } from "lucide-react";

const CSS_NAMED_COLORS: [string, string][] = [
  ["AliceBlue", "#F0F8FF"], ["AntiqueWhite", "#FAEBD7"], ["Aqua", "#00FFFF"],
  ["Aquamarine", "#7FFFD4"], ["Azure", "#F0FFFF"], ["Beige", "#F5F5DC"],
  ["Black", "#000000"], ["Blue", "#0000FF"], ["BlueViolet", "#8A2BE2"],
  ["Brown", "#A52A2A"], ["CadetBlue", "#5F9EA0"], ["Chartreuse", "#7FFF00"],
  ["Chocolate", "#D2691E"], ["Coral", "#FF7F50"], ["CornflowerBlue", "#6495ED"],
  ["Crimson", "#DC143C"], ["Cyan", "#00FFFF"], ["DarkBlue", "#00008B"],
  ["DarkCyan", "#008B8B"], ["DarkGoldenRod", "#B8860B"], ["DarkGray", "#A9A9A9"],
  ["DarkGreen", "#006400"], ["DarkKhaki", "#BDB76B"], ["DarkOliveGreen", "#556B2F"],
  ["DarkOrange", "#FF8C00"], ["DarkRed", "#8B0000"], ["DarkSeaGreen", "#8FBC8F"],
  ["DarkSlateBlue", "#483D8B"], ["DarkSlateGray", "#2F4F4F"], ["DeepPink", "#FF1493"],
  ["DeepSkyBlue", "#00BFFF"], ["DodgerBlue", "#1E90FF"], ["FireBrick", "#B22222"],
  ["ForestGreen", "#228B22"], ["Fuchsia", "#FF00FF"], ["Gold", "#FFD700"],
  ["GoldenRod", "#DAA520"], ["Gray", "#808080"], ["Green", "#008000"],
  ["HotPink", "#FF69B4"], ["IndianRed", "#CD5C5C"], ["Indigo", "#4B0082"],
  ["Ivory", "#FFFFF0"], ["Khaki", "#F0E68C"], ["Lavender", "#E6E6FA"],
  ["LightBlue", "#ADD8E6"], ["LightCoral", "#F08080"], ["LightGray", "#D3D3D3"],
  ["LightGreen", "#90EE90"], ["LightSeaGreen", "#20B2AA"], ["LightSkyBlue", "#87CEFA"],
  ["Lime", "#00FF00"], ["LimeGreen", "#32CD32"], ["Linen", "#FAF0E6"],
  ["Magenta", "#FF00FF"], ["Maroon", "#800000"], ["MediumBlue", "#0000CD"],
  ["MediumSeaGreen", "#3CB371"], ["MidnightBlue", "#191970"], ["MintCream", "#F5FFFA"],
  ["MistyRose", "#FFE4E1"], ["Navy", "#000080"], ["Olive", "#808000"],
  ["OliveDrab", "#6B8E23"], ["Orange", "#FFA500"], ["OrangeRed", "#FF4500"],
  ["Orchid", "#DA70D6"], ["PaleGreen", "#98FB98"], ["Peru", "#CD853F"],
  ["Pink", "#FFC0CB"], ["Plum", "#DDA0DD"], ["PowderBlue", "#B0E0E6"],
  ["Purple", "#800080"], ["RebeccaPurple", "#663399"], ["Red", "#FF0000"],
  ["RosyBrown", "#BC8F8F"], ["RoyalBlue", "#4169E1"], ["SaddleBrown", "#8B4513"],
  ["Salmon", "#FA8072"], ["SeaGreen", "#2E8B57"], ["Sienna", "#A0522D"],
  ["Silver", "#C0C0C0"], ["SkyBlue", "#87CEEB"], ["SlateBlue", "#6A5ACD"],
  ["SlateGray", "#708090"], ["Snow", "#FFFAFA"], ["SpringGreen", "#00FF7F"],
  ["SteelBlue", "#4682B4"], ["Tan", "#D2B48C"], ["Teal", "#008080"],
  ["Tomato", "#FF6347"], ["Turquoise", "#40E0D0"], ["Violet", "#EE82EE"],
  ["Wheat", "#F5DEB3"], ["White", "#FFFFFF"], ["WhiteSmoke", "#F5F5F5"],
  ["Yellow", "#FFFF00"], ["YellowGreen", "#9ACD32"],
];

export default function ColorReferencesModule() {
  const [query, setQuery] = useState("");
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CSS_NAMED_COLORS;
    return CSS_NAMED_COLORS.filter(
      ([name, hex]) => name.toLowerCase().includes(q) || hex.toLowerCase().includes(q)
    );
  }, [query]);

  async function copy(val: string) {
    await navigator.clipboard?.writeText(val);
    setCopiedHex(val);
    setTimeout(() => setCopiedHex(null), 1200);
  }

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search CSS color name or HEX..."
          aria-label="Search CSS named colors"
          className="h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] pl-9 pr-3 text-sm"
        />
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {filtered.map(([name, hex]) => (
          <button
            key={name}
            type="button"
            onClick={() => copy(hex)}
            className="flex items-center justify-between gap-2.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-2.5 text-left hover:border-[var(--accent-primary)] cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="h-8 w-8 shrink-0 rounded border border-[var(--border-default)]"
                style={{ backgroundColor: hex }}
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[var(--text-primary)]">{name}</p>
                <p className="font-mono text-[11px] text-[var(--text-muted)]">{hex}</p>
              </div>
            </div>
            {copiedHex === hex ? (
              <Check className="h-3.5 w-3.5 text-[var(--status-success)] shrink-0" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
