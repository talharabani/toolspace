"use client";

import { UnitConverterClient, type UnitOption } from "@/components/tools/UnitConverterClient";

const UNITS: UnitOption[] = [
  { id: "ms", label: "Millisecond", symbol: "ms", toBaseFactor: 0.001 },
  { id: "s", label: "Second", symbol: "s", toBaseFactor: 1 },
  { id: "min", label: "Minute", symbol: "min", toBaseFactor: 60 },
  { id: "hr", label: "Hour", symbol: "hr", toBaseFactor: 3600 },
  { id: "day", label: "Day", symbol: "d", toBaseFactor: 86400 },
  { id: "wk", label: "Week", symbol: "wk", toBaseFactor: 604800 },
  { id: "mo", label: "Month (30.44 d)", symbol: "mo", toBaseFactor: 2629746 },
  { id: "yr", label: "Year (365.25 d)", symbol: "yr", toBaseFactor: 31557600 },
];

export default function TimeConverterModule() {
  return <UnitConverterClient units={UNITS} defaultFrom="hr" defaultTo="min" defaultValue="2.5" />;
}
