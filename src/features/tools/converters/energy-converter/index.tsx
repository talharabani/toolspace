"use client";

import { UnitConverterClient, type UnitOption } from "@/components/tools/UnitConverterClient";

const UNITS: UnitOption[] = [
  { id: "J", label: "Joule", symbol: "J", toBaseFactor: 1 },
  { id: "kJ", label: "Kilojoule", symbol: "kJ", toBaseFactor: 1000 },
  { id: "cal", label: "Calorie (thermochem)", symbol: "cal", toBaseFactor: 4.184 },
  { id: "kcal", label: "Kilocalorie (food Cal)", symbol: "kcal", toBaseFactor: 4184 },
  { id: "Wh", label: "Watt-hour", symbol: "Wh", toBaseFactor: 3600 },
  { id: "kWh", label: "Kilowatt-hour", symbol: "kWh", toBaseFactor: 3600000 },
  { id: "BTU", label: "British Thermal Unit", symbol: "BTU", toBaseFactor: 1055.05585 },
];

export default function EnergyConverterModule() {
  return <UnitConverterClient units={UNITS} defaultFrom="kWh" defaultTo="kcal" defaultValue="1" />;
}
