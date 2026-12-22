"use client";

import { UnitConverterClient, type UnitOption } from "@/components/tools/UnitConverterClient";

const UNITS: UnitOption[] = [
  { id: "Pa", label: "Pascal", symbol: "Pa", toBaseFactor: 1 },
  { id: "kPa", label: "Kilopascal", symbol: "kPa", toBaseFactor: 1000 },
  { id: "bar", label: "Bar", symbol: "bar", toBaseFactor: 100000 },
  { id: "psi", label: "Pounds / sq inch", symbol: "psi", toBaseFactor: 6894.757293168 },
  { id: "atm", label: "Atmosphere", symbol: "atm", toBaseFactor: 101325 },
  { id: "mmHg", label: "Millimeter of Mercury", symbol: "mmHg", toBaseFactor: 133.322387415 },
];

export default function PressureConverterModule() {
  return <UnitConverterClient units={UNITS} defaultFrom="psi" defaultTo="bar" defaultValue="32" />;
}
