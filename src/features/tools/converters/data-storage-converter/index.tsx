"use client";

import { UnitConverterClient, type UnitOption } from "@/components/tools/UnitConverterClient";

const UNITS: UnitOption[] = [
  { id: "bit", label: "Bit", symbol: "b", toBaseFactor: 0.125 },
  { id: "B", label: "Byte", symbol: "B", toBaseFactor: 1 },
  { id: "KB", label: "Kilobyte (10³)", symbol: "KB", toBaseFactor: 1e3 },
  { id: "KiB", label: "Kibibyte (2¹⁰)", symbol: "KiB", toBaseFactor: 1024 },
  { id: "MB", label: "Megabyte (10⁶)", symbol: "MB", toBaseFactor: 1e6 },
  { id: "MiB", label: "Mebibyte (2²⁰)", symbol: "MiB", toBaseFactor: 1048576 },
  { id: "GB", label: "Gigabyte (10⁹)", symbol: "GB", toBaseFactor: 1e9 },
  { id: "GiB", label: "Gibibyte (2³⁰)", symbol: "GiB", toBaseFactor: 1073741824 },
  { id: "TB", label: "Terabyte (10¹²)", symbol: "TB", toBaseFactor: 1e12 },
  { id: "PB", label: "Petabyte (10¹⁵)", symbol: "PB", toBaseFactor: 1e15 },
];

export default function DataStorageConverterModule() {
  return <UnitConverterClient units={UNITS} defaultFrom="GB" defaultTo="MB" defaultValue="1" />;
}
