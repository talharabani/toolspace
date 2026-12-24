"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Alert } from "@/components/ui/Primitives";

// Expected Ramadan 1448 AH start date (~Feb 8, 2027, subject to moon sighting)
const RAMADAN_2027_START = new Date("2027-02-08T00:00:00").getTime();

interface CityInfo {
  name: string;
  lat: number;
  lon: number;
  tzOffset: number; // hours from UTC
}

const CITIES: CityInfo[] = [
  { name: "Lahore, Pakistan", lat: 31.5204, lon: 74.3587, tzOffset: 5 },
  { name: "Karachi, Pakistan", lat: 24.8607, lon: 67.0011, tzOffset: 5 },
  { name: "Islamabad, Pakistan", lat: 33.6844, lon: 73.0479, tzOffset: 5 },
  { name: "Peshawar, Pakistan", lat: 34.0151, lon: 71.5249, tzOffset: 5 },
  { name: "Multan, Pakistan", lat: 30.1575, lon: 71.5249, tzOffset: 5 },
  { name: "Quetta, Pakistan", lat: 30.1798, lon: 66.975, tzOffset: 5 },
  { name: "Dubai, UAE", lat: 25.2048, lon: 55.2708, tzOffset: 4 },
  { name: "Riyadh, Saudi Arabia", lat: 24.7136, lon: 46.6753, tzOffset: 3 },
  { name: "London, UK", lat: 51.5072, lon: -0.1276, tzOffset: 0 },
  { name: "New York, USA", lat: 40.7128, lon: -74.006, tzOffset: -5 },
];

/**
 * Astronomical solar calculation for Fajr/Sehri (18 deg sun depression)
 * and Maghrib/Iftar (sunset at -0.833 deg) for any date and city.
 */
function calcSehriIftar(date: Date, city: CityInfo): { sehri: string; iftar: string } {
  const start = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date.getTime() - start.getTime()) / 86400000);
  const rad = Math.PI / 180;
  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1);

  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const hourAngle = (zenithDeg: number) => {
    const cosH =
      (Math.cos(zenithDeg * rad) - Math.sin(city.lat * rad) * Math.sin(decl)) /
      (Math.cos(city.lat * rad) * Math.cos(decl));
    return Math.acos(Math.min(1, Math.max(-1, cosH))) / rad;
  };

  const haFajr = hourAngle(108); // 90 + 18 deg
  const haSunset = hourAngle(90.833);

  const solarNoonMin = 720 - 4 * city.lon - eqTime + city.tzOffset * 60;
  const sehriMin = solarNoonMin - 4 * haFajr;
  const iftarMin = solarNoonMin + 4 * haSunset;

  const fmtMin = (m: number) => {
    const total = ((Math.round(m) % 1440) + 1440) % 1440;
    const h24 = Math.floor(total / 60);
    const min = total % 60;
    const ampm = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:${String(min).padStart(2, "0")} ${ampm}`;
  };

  return { sehri: fmtMin(sehriMin), iftar: fmtMin(iftarMin) };
}

function getRamadanCountdown() {
  const diff = Math.max(0, RAMADAN_2027_START - Date.now());
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export default function Ramadan2027Module() {
  const [countdown, setCountdown] = useState(getRamadanCountdown);
  const [cityIdx, setCityIdx] = useState(0);
  const [zakatWealth, setZakatWealth] = useState(500000);

  useEffect(() => {
    const id = window.setInterval(() => setCountdown(getRamadanCountdown()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const city = CITIES[cityIdx] ?? CITIES[0];

  const schedule = useMemo(() => {
    return Array.from({ length: 30 }, (_, i) => {
      const d = new Date(2027, 1, 8 + i); // Feb 8, 2027 + i
      const times = calcSehriIftar(d, city);
      return {
        roza: i + 1,
        dateLabel: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        ...times,
      };
    });
  }, [city]);

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-6">
      {/* Countdown */}
      <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-5 text-center space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
          Ramadan 2027 (1448 AH) Countdown — Expected Feb 8, 2027
        </p>
        <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-lg mx-auto">
          {[
            { label: "Days", val: countdown.days },
            { label: "Hours", val: countdown.hours },
            { label: "Minutes", val: countdown.minutes },
            { label: "Seconds", val: countdown.seconds },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] py-3"
            >
              <p className="font-mono text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                {String(item.val).padStart(2, "0")}
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* City Selector + Quick Zakat */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Select City for Sehri &amp; Iftar Timings
          </label>
          <select
            value={cityIdx}
            onChange={(e) => setCityIdx(Number(e.target.value))}
            className="mt-1 h-10 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 text-sm"
          >
            {CITIES.map((c, idx) => (
              <option key={c.name} value={idx}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[var(--text-secondary)]">
              Quick Zakat Estimator (2.5%)
            </span>
            <Link
              href="/gold-zakat-calculator"
              className="font-medium text-[var(--accent-primary)] hover:underline"
            >
              Full Gold Zakat Calculator →
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="number"
              min={0}
              value={zakatWealth}
              onChange={(e) => setZakatWealth(Math.max(0, Number(e.target.value) || 0))}
              aria-label="Zakatable wealth"
              className="h-9 w-1/2 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-sm"
            />
            <span className="text-sm font-bold text-[var(--accent-primary)]">
              Zakat: {Math.round(zakatWealth * 0.025).toLocaleString("en-US")}
            </span>
          </div>
        </div>
      </div>

      {/* 30-Day Ramadan Timetable */}
      <div className="overflow-x-auto rounded-lg border border-[var(--border-default)]">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
            <tr>
              <th className="px-3.5 py-2.5 font-medium">Roza</th>
              <th className="px-3.5 py-2.5 font-medium">Date (2027)</th>
              <th className="px-3.5 py-2.5 font-medium">Sehri Ends (Fajr)</th>
              <th className="px-3.5 py-2.5 font-medium">Iftar (Maghrib)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-default)]">
            {schedule.map((row) => (
              <tr key={row.roza}>
                <td className="px-3.5 py-2 font-semibold text-[var(--text-primary)]">
                  Ramadan {row.roza}
                </td>
                <td className="px-3.5 py-2 text-[var(--text-secondary)]">{row.dateLabel}</td>
                <td className="px-3.5 py-2 font-mono text-[var(--text-primary)]">{row.sehri}</td>
                <td className="px-3.5 py-2 font-mono font-semibold text-[var(--accent-primary)]">
                  {row.iftar}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Alert variant="info">
        Ramadan 2027 start date and Sehri/Iftar times are astronomical estimates based on the 18° Fajr angle and sunset; confirm final local moon-sighting announcements and masjid timings.
      </Alert>
    </div>
  );
}
