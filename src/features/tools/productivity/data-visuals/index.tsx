"use client";

import { useMemo, useRef, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/Primitives";
import { triggerBlobDownload } from "@/lib/utilities/file-helpers";

type ChartType = "bar" | "line" | "pie";

const PALETTE = ["#52664D", "#355C7D", "#8A6116", "#6B705C", "#A5A58D", "#CB997E"];

export default function DataVisualsModule() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [title, setTitle] = useState("Monthly Revenue ($)");
  const [chartType, setChartType] = useState<ChartType>("bar");
  const [rawData, setRawData] = useState("Jan, 1200\nFeb, 1650\nMar, 1420\nApr, 2100\nMay, 2450");

  const rows = useMemo(() => {
    return rawData
      .split(/\r?\n/)
      .map((line) => line.split(/[,;\t]/).map((s) => s.trim()))
      .filter((parts) => parts.length >= 2 && Number.isFinite(Number(parts[1])))
      .map(([label, val]) => ({ label, value: Math.max(0, Number(val)) }));
  }, [rawData]);

  const maxVal = Math.max(1, ...rows.map((r) => r.value));
  const totalVal = Math.max(1, rows.reduce((s, r) => s + r.value, 0));

  function handleDownloadSvg() {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgRef.current);
    triggerBlobDownload(
      new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" }),
      "chart.svg"
    );
  }

  // Pie slice builder
  const pieSlices = useMemo(() => {
    return rows.reduce<
      Array<{ d: string; color: string; label: string; value: number; endAngle: number }>
    >((acc, r, idx) => {
      const startAngle = idx === 0 ? -Math.PI / 2 : acc[idx - 1].endAngle;
      const sliceAngle = (r.value / totalVal) * Math.PI * 2;
      const endAngle = startAngle + sliceAngle;
      const x1 = 160 + 100 * Math.cos(startAngle);
      const y1 = 140 + 100 * Math.sin(startAngle);
      const x2 = 160 + 100 * Math.cos(endAngle);
      const y2 = 140 + 100 * Math.sin(endAngle);
      const largeArc = sliceAngle > Math.PI ? 1 : 0;
      const d = `M 160 140 L ${x1} ${y1} A 100 100 0 ${largeArc} 1 ${x2} ${y2} Z`;
      acc.push({ d, color: PALETTE[idx % PALETTE.length], label: r.label, value: r.value, endAngle });
      return acc;
    }, []);
  }, [rows, totalVal]);

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">Chart Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">Chart Type</label>
          <div className="mt-1 flex gap-2">
            {(["bar", "line", "pie"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setChartType(t)}
                className={`rounded-md px-3.5 py-2 text-xs font-medium capitalize cursor-pointer ${
                  chartType === t
                    ? "bg-[var(--accent-primary)] text-white"
                    : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-[260px_1fr]">
        <div>
          <label className="block text-xs text-[var(--text-secondary)]">
            Data (Label, Value per line)
          </label>
          <textarea
            rows={9}
            value={rawData}
            onChange={(e) => setRawData(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
          />
        </div>

        <div className="rounded-lg border border-[var(--border-default)] bg-white p-4 space-y-3 overflow-x-auto">
          <svg
            ref={svgRef}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 540 280"
            className="w-full max-w-[540px] h-auto mx-auto"
          >
            <rect width="540" height="280" fill="#ffffff" />
            <text x="270" y="24" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#242823">
              {title}
            </text>

            {chartType === "bar" &&
              rows.map((r, i) => {
                const barW = Math.max(16, Math.min(48, Math.floor(420 / Math.max(1, rows.length)) - 12));
                const step = 440 / Math.max(1, rows.length);
                const x = 60 + i * step + (step - barW) / 2;
                const h = (r.value / maxVal) * 180;
                const y = 230 - h;
                return (
                  <g key={r.label + i}>
                    <rect x={x} y={y} width={barW} height={h} rx="3" fill={PALETTE[i % PALETTE.length]} />
                    <text x={x + barW / 2} y={y - 6} textAnchor="middle" fontSize="10" fill="#62675F">
                      {r.value}
                    </text>
                    <text x={x + barW / 2} y={250} textAnchor="middle" fontSize="11" fill="#242823">
                      {r.label.slice(0, 8)}
                    </text>
                  </g>
                );
              })}

            {chartType === "line" && rows.length > 0 && (
              <>
                <polyline
                  fill="none"
                  stroke="#52664D"
                  strokeWidth="3"
                  points={rows
                    .map((r, i) => {
                      const x = 60 + (i * 420) / Math.max(1, rows.length - 1);
                      const y = 230 - (r.value / maxVal) * 180;
                      return `${x},${y}`;
                    })
                    .join(" ")}
                />
                {rows.map((r, i) => {
                  const x = 60 + (i * 420) / Math.max(1, rows.length - 1);
                  const y = 230 - (r.value / maxVal) * 180;
                  return (
                    <g key={r.label + i}>
                      <circle cx={x} cy={y} r="4" fill="#52664D" />
                      <text x={x} y={y - 9} textAnchor="middle" fontSize="10" fill="#62675F">
                        {r.value}
                      </text>
                      <text x={x} y={250} textAnchor="middle" fontSize="11" fill="#242823">
                        {r.label.slice(0, 8)}
                      </text>
                    </g>
                  );
                })}
              </>
            )}

            {chartType === "pie" && (
              <>
                {pieSlices.map((s, i) => (
                  <path key={i} d={s.d} fill={s.color} stroke="#ffffff" strokeWidth="1.5" />
                ))}
                {pieSlices.map((s, i) => (
                  <g key={`leg-${i}`} transform={`translate(310, ${60 + i * 24})`}>
                    <rect width="12" height="12" rx="2" fill={s.color} />
                    <text x="18" y="10" fontSize="11" fill="#242823">
                      {s.label}: {s.value}
                    </text>
                  </g>
                ))}
              </>
            )}
          </svg>

          <div className="flex justify-end">
            <Button type="button" size="sm" onClick={handleDownloadSvg}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Download Chart SVG
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
