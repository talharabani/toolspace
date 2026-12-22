"use client";

import { UnitConverterClient, type UnitOption } from "@/components/tools/UnitConverterClient";

const UNITS: UnitOption[] = [
  { id: "mps", label: "Meters / second", symbol: "m/s", toBaseFactor: 1 },
  { id: "kmh", label: "Kilometers / hour", symbol: "km/h", toBaseFactor: 1 / 3.6 },
  { id: "mph", label: "Miles / hour", symbol: "mph", toBaseFactor: 0.44704 },
  { id: "kn", label: "Knot", symbol: "kn", toBaseFactor: 1852 / 3600 },
  { id: "fps", label: "Feet / second", symbol: "ft/s", toBaseFactor: 0.3048 },
  { id: "mach", label: "Mach (sea level)", symbol: "Mach", toBaseFactor: 340.29 },
];

export default function SpeedConverterModule() {
  return <UnitConverterClient units={UNITS} defaultFrom="kmh" defaultTo="mph" defaultValue="100" />;
}
