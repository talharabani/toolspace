"use client";

import { UnitConverterClient, type UnitOption } from "@/components/tools/UnitConverterClient";

const UNITS: UnitOption[] = [
  { id: "ml", label: "Milliliter", symbol: "mL", toBaseFactor: 0.001 },
  { id: "l", label: "Liter", symbol: "L", toBaseFactor: 1 },
  { id: "m3", label: "Cubic Meter", symbol: "m³", toBaseFactor: 1000 },
  { id: "tsp", label: "Teaspoon (US)", symbol: "tsp", toBaseFactor: 0.00492892159375 },
  { id: "tbsp", label: "Tablespoon (US)", symbol: "tbsp", toBaseFactor: 0.01478676478125 },
  { id: "floz", label: "Fluid Ounce (US)", symbol: "fl oz", toBaseFactor: 0.0295735295625 },
  { id: "cup", label: "Cup (US)", symbol: "cup", toBaseFactor: 0.2365882365 },
  { id: "pt", label: "Pint (US)", symbol: "pt", toBaseFactor: 0.473176473 },
  { id: "qt", label: "Quart (US)", symbol: "qt", toBaseFactor: 0.946352946 },
  { id: "gal", label: "Gallon (US)", symbol: "gal", toBaseFactor: 3.785411784 },
];

export default function VolumeConverterModule() {
  return <UnitConverterClient units={UNITS} defaultFrom="l" defaultTo="gal" defaultValue="5" />;
}
