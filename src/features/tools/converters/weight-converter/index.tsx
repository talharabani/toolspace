"use client";

import { UnitConverterClient, type UnitOption } from "@/components/tools/UnitConverterClient";

const UNITS: UnitOption[] = [
  { id: "mg", label: "Milligram", symbol: "mg", toBaseFactor: 0.000001 },
  { id: "g", label: "Gram", symbol: "g", toBaseFactor: 0.001 },
  { id: "kg", label: "Kilogram", symbol: "kg", toBaseFactor: 1 },
  { id: "t", label: "Metric Ton", symbol: "t", toBaseFactor: 1000 },
  { id: "oz", label: "Ounce", symbol: "oz", toBaseFactor: 0.028349523125 },
  { id: "lb", label: "Pound", symbol: "lb", toBaseFactor: 0.45359237 },
  { id: "st", label: "Stone", symbol: "st", toBaseFactor: 6.35029318 },
];

export default function WeightConverterModule() {
  return <UnitConverterClient units={UNITS} defaultFrom="kg" defaultTo="lb" defaultValue="70" />;
}
