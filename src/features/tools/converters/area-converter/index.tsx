"use client";

import { UnitConverterClient, type UnitOption } from "@/components/tools/UnitConverterClient";

const UNITS: UnitOption[] = [
  { id: "mm2", label: "Square Millimeter", symbol: "mm²", toBaseFactor: 1e-6 },
  { id: "cm2", label: "Square Centimeter", symbol: "cm²", toBaseFactor: 1e-4 },
  { id: "m2", label: "Square Meter", symbol: "m²", toBaseFactor: 1 },
  { id: "ha", label: "Hectare", symbol: "ha", toBaseFactor: 10000 },
  { id: "km2", label: "Square Kilometer", symbol: "km²", toBaseFactor: 1e6 },
  { id: "in2", label: "Square Inch", symbol: "in²", toBaseFactor: 0.00064516 },
  { id: "ft2", label: "Square Foot", symbol: "ft²", toBaseFactor: 0.09290304 },
  { id: "yd2", label: "Square Yard", symbol: "yd²", toBaseFactor: 0.83612736 },
  { id: "acre", label: "Acre", symbol: "acre", toBaseFactor: 4046.8564224 },
  { id: "mi2", label: "Square Mile", symbol: "mi²", toBaseFactor: 2589988.110336 },
];

export default function AreaConverterModule() {
  return <UnitConverterClient units={UNITS} defaultFrom="m2" defaultTo="ft2" defaultValue="100" />;
}
