"use client";

import { useMemo, useState } from "react";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

interface Holiday {
  date: string; // YYYY-MM-DD
  name: string;
}

const COUNTRY_HOLIDAYS_2027: Record<string, { label: string; holidays: Holiday[] }> = {
  PK: {
    label: "Pakistan",
    holidays: [
      { date: "2027-02-05", name: "Kashmir Solidarity Day" },
      { date: "2027-03-10", name: "Eid-ul-Fitr (Est. Day 1)" },
      { date: "2027-03-11", name: "Eid-ul-Fitr (Est. Day 2)" },
      { date: "2027-03-23", name: "Pakistan Day" },
      { date: "2027-05-01", name: "Labour Day" },
      { date: "2027-05-17", name: "Eid-ul-Adha (Est. Day 1)" },
      { date: "2027-05-18", name: "Eid-ul-Adha (Est. Day 2)" },
      { date: "2027-06-15", name: "9th Muharram (Est.)" },
      { date: "2027-06-16", name: "Ashura / 10th Muharram (Est.)" },
      { date: "2027-08-14", name: "Independence Day" },
      { date: "2027-08-15", name: "Eid Milad-un-Nabi (Est.)" },
      { date: "2027-11-09", name: "Iqbal Day" },
      { date: "2027-12-25", name: "Quaid-e-Azam Day / Christmas" },
    ],
  },
  US: {
    label: "United States",
    holidays: [
      { date: "2027-01-01", name: "New Year's Day" },
      { date: "2027-01-18", name: "Martin Luther King Jr. Day" },
      { date: "2027-02-15", name: "Presidents' Day" },
      { date: "2027-05-31", name: "Memorial Day" },
      { date: "2027-06-19", name: "Juneteenth" },
      { date: "2027-07-04", name: "Independence Day" },
      { date: "2027-09-06", name: "Labor Day" },
      { date: "2027-10-11", name: "Columbus Day" },
      { date: "2027-11-11", name: "Veterans Day" },
      { date: "2027-11-25", name: "Thanksgiving Day" },
      { date: "2027-12-25", name: "Christmas Day" },
    ],
  },
  UK: {
    label: "United Kingdom",
    holidays: [
      { date: "2027-01-01", name: "New Year's Day" },
      { date: "2027-03-26", name: "Good Friday" },
      { date: "2027-03-29", name: "Easter Monday" },
      { date: "2027-05-03", name: "Early May Bank Holiday" },
      { date: "2027-05-31", name: "Spring Bank Holiday" },
      { date: "2027-08-30", name: "Summer Bank Holiday" },
      { date: "2027-12-25", name: "Christmas Day" },
      { date: "2027-12-27", name: "Christmas Day (Observed)" },
      { date: "2027-12-28", name: "Boxing Day (Observed)" },
    ],
  },
  AE: {
    label: "UAE",
    holidays: [
      { date: "2027-01-01", name: "New Year's Day" },
      { date: "2027-03-10", name: "Eid Al Fitr (Est.)" },
      { date: "2027-05-16", name: "Arafat Day (Est.)" },
      { date: "2027-05-17", name: "Eid Al Adha (Est.)" },
      { date: "2027-06-06", name: "Islamic New Year (Est.)" },
      { date: "2027-08-15", name: "Prophet's Birthday (Est.)" },
      { date: "2027-12-02", name: "UAE National Day" },
    ],
  },
  IN: {
    label: "India",
    holidays: [
      { date: "2027-01-26", name: "Republic Day" },
      { date: "2027-03-22", name: "Holi" },
      { date: "2027-03-26", name: "Good Friday" },
      { date: "2027-08-15", name: "Independence Day" },
      { date: "2027-10-02", name: "Gandhi Jayanti" },
      { date: "2027-10-29", name: "Diwali" },
      { date: "2027-12-25", name: "Christmas Day" },
    ],
  },
};

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default function Calendar2027HolidaysModule() {
  const [country, setCountry] = useState("PK");
  const [viewMonth, setViewMonth] = useState<number | "all">("all");

  const activeData = COUNTRY_HOLIDAYS_2027[country] ?? COUNTRY_HOLIDAYS_2027.PK;
  const holidayMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const h of activeData.holidays) map.set(h.date, h.name);
    return map;
  }, [activeData]);

  const monthsToShow =
    viewMonth === "all" ? Array.from({ length: 12 }, (_, i) => i) : [viewMonth];

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap gap-3">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Country Holidays
            </label>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="mt-1 h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            >
              {Object.entries(COUNTRY_HOLIDAYS_2027).map(([code, info]) => (
                <option key={code} value={code}>
                  {info.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              View
            </label>
            <select
              value={viewMonth}
              onChange={(e) =>
                setViewMonth(e.target.value === "all" ? "all" : Number(e.target.value))
              }
              className="mt-1 h-10 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
            >
              <option value="all">Full Year (2027)</option>
              {MONTHS.map((m, idx) => (
                <option key={m} value={idx}>
                  {m} 2027
                </option>
              ))}
            </select>
          </div>
        </div>

        <Button type="button" onClick={() => window.print()}>
          <Printer className="h-4 w-4" aria-hidden="true" />
          Print / Save PDF
        </Button>
      </div>

      {/* Calendar Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {monthsToShow.map((mIdx) => {
          const firstDay = new Date(2027, mIdx, 1).getDay();
          const daysInMonth = new Date(2027, mIdx + 1, 0).getDate();
          const cells: (number | null)[] = [
            ...Array(firstDay).fill(null),
            ...Array.from({ length: daysInMonth }, (_, d) => d + 1),
          ];

          return (
            <div
              key={mIdx}
              className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5"
            >
              <h3 className="text-sm font-bold text-[var(--text-primary)] mb-2">
                {MONTHS[mIdx]} 2027
              </h3>
              <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-[var(--text-muted)] mb-1">
                {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-xs">
                {cells.map((day, idx) => {
                  if (!day) return <span key={`e-${idx}`} />;
                  const iso = `2027-${String(mIdx + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                  const holidayName = holidayMap.get(iso);
                  return (
                    <span
                      key={iso}
                      title={holidayName || undefined}
                      className={`rounded py-1 ${
                        holidayName
                          ? "bg-[var(--accent-primary)] text-white font-semibold"
                          : "text-[var(--text-primary)]"
                      }`}
                    >
                      {day}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Holiday List */}
      <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4">
        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-2.5">
          {activeData.label} — 2027 Public Holidays
        </h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {activeData.holidays.map((h) => (
            <div
              key={`${h.date}-${h.name}`}
              className="flex items-center justify-between rounded border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
            >
              <span className="font-medium text-[var(--text-primary)]">{h.name}</span>
              <span className="font-mono text-[var(--accent-primary)]">{h.date}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
