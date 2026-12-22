"use client";

import { useState } from "react";
import { CssGeneratorShell } from "./CssGeneratorShell";

export default function CssTableStyler() {
  const [headerBg, setHeaderBg] = useState("#52664D");
  const [headerText, setHeaderText] = useState("#FFFFFF");
  const [stripeBg, setStripeBg] = useState("#F5F6F2");
  const [borderColor, setBorderColor] = useState("#E0E2DC");
  const [cellPadding, setCellPadding] = useState(12);
  const [radius, setRadius] = useState(8);
  const [striped, setStriped] = useState(true);
  const [hoverRow, setHoverRow] = useState(true);

  const cssCode = `.custom-table {
  width: 100%;
  border-collapse: collapse;
  border-radius: ${radius}px;
  overflow: hidden;
  border: 1px solid ${borderColor};
  font-size: 14px;
}
.custom-table th {
  background-color: ${headerBg};
  color: ${headerText};
  text-align: left;
  padding: ${cellPadding}px;
  font-weight: 600;
}
.custom-table td {
  padding: ${cellPadding}px;
  border-top: 1px solid ${borderColor};
}${
    striped
      ? `\n.custom-table tbody tr:nth-child(even) {\n  background-color: ${stripeBg};\n}`
      : ""
  }${
    hoverRow
      ? `\n.custom-table tbody tr:hover {\n  background-color: #ECEFE8;\n}`
      : ""
  }`;

  const rows = [
    ["Invoice #1042", "Paid", "\$420.00"],
    ["Invoice #1043", "Pending", "\$185.00"],
    ["Invoice #1044", "Paid", "\$960.00"],
    ["Invoice #1045", "Draft", "\$310.00"],
  ];

  return (
    <CssGeneratorShell
      controls={
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-medium text-[#242823]">
              Header Background
              <input
                type="color"
                value={headerBg}
                onChange={(e) => setHeaderBg(e.target.value)}
                className="mt-1 block h-9 w-full cursor-pointer rounded border border-[#E0E2DC]"
              />
            </label>
            <label className="block text-xs font-medium text-[#242823]">
              Header Text
              <input
                type="color"
                value={headerText}
                onChange={(e) => setHeaderText(e.target.value)}
                className="mt-1 block h-9 w-full cursor-pointer rounded border border-[#E0E2DC]"
              />
            </label>
            <label className="block text-xs font-medium text-[#242823]">
              Stripe Background
              <input
                type="color"
                value={stripeBg}
                onChange={(e) => setStripeBg(e.target.value)}
                className="mt-1 block h-9 w-full cursor-pointer rounded border border-[#E0E2DC]"
              />
            </label>
            <label className="block text-xs font-medium text-[#242823]">
              Border Color
              <input
                type="color"
                value={borderColor}
                onChange={(e) => setBorderColor(e.target.value)}
                className="mt-1 block h-9 w-full cursor-pointer rounded border border-[#E0E2DC]"
              />
            </label>
          </div>
          <label className="block text-xs font-medium text-[#242823]">
            Cell Padding: {cellPadding}px
            <input
              type="range"
              min={6}
              max={24}
              value={cellPadding}
              onChange={(e) => setCellPadding(Number(e.target.value))}
              className="mt-1 w-full accent-[#52664D]"
            />
          </label>
          <label className="block text-xs font-medium text-[#242823]">
            Border Radius: {radius}px
            <input
              type="range"
              min={0}
              max={20}
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
              className="mt-1 w-full accent-[#52664D]"
            />
          </label>
          <div className="flex flex-wrap gap-4 pt-1">
            <label className="flex items-center gap-2 text-xs font-medium text-[#242823]">
              <input
                type="checkbox"
                checked={striped}
                onChange={(e) => setStriped(e.target.checked)}
                className="accent-[#52664D]"
              />
              Zebra Stripes
            </label>
            <label className="flex items-center gap-2 text-xs font-medium text-[#242823]">
              <input
                type="checkbox"
                checked={hoverRow}
                onChange={(e) => setHoverRow(e.target.checked)}
                className="accent-[#52664D]"
              />
              Row Hover
            </label>
          </div>
        </div>
      }
      preview={
        <div className="w-full overflow-x-auto">
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              borderRadius: `${radius}px`,
              overflow: "hidden",
              border: `1px solid ${borderColor}`,
              fontSize: "14px",
              backgroundColor: "#FFFFFF",
            }}
          >
            <thead>
              <tr>
                {["Reference", "Status", "Amount"].map((col) => (
                  <th
                    key={col}
                    style={{
                      backgroundColor: headerBg,
                      color: headerText,
                      textAlign: "left",
                      padding: `${cellPadding}px`,
                      fontWeight: 600,
                    }}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr
                  key={row[0]}
                  style={{
                    backgroundColor:
                      striped && idx % 2 === 1 ? stripeBg : "#FFFFFF",
                  }}
                >
                  {row.map((cell) => (
                    <td
                      key={cell}
                      style={{
                        padding: `${cellPadding}px`,
                        borderTop: `1px solid ${borderColor}`,
                        color: "#242823",
                      }}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      }
      cssCode={cssCode}
    />
  );
}
