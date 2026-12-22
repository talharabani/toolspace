"use client";

import { UnitConverterClient, type UnitOption } from "@/components/tools/UnitConverterClient";

const UNITS: UnitOption[] = [
  { id: "mm", label: "Millimeter", symbol: "mm", toBaseFactor: 0.001 },
  { id: "cm", label: "Centimeter", symbol: "cm", toBaseFactor: 0.01 },
  { id: "m", label: "Meter", symbol: "m", toBaseFactor: 1 },
  { id: "km", label: "Kilometer", symbol: "km", toBaseFactor: 1000 },
  { id: "in", label: "Inch", symbol: "in", toBaseFactor: 0.0254 },
  { id: "ft", label: "Foot", symbol: "ft", toBaseFactor: 0.3048 },
  { id: "yd", label: "Yard", symbol: "yd", toBaseFactor: 0.9144 },
  { id: "mi", label: "Mile", symbol: "mi", toBaseFactor: 1609.344 },
  { id: "nmi", label: "Nautical Mile", symbol: "nmi", toBaseFactor: 1852 },
];

export default function LengthConverterModule() {
  return <UnitConverterClient units={UNITS} defaultFrom="m" defaultTo="ft" defaultValue="10" />;
}
