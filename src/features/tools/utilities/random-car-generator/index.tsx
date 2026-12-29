"use client";

import { useState } from "react";
import { Car, Gauge, RefreshCw, Zap } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

type CarCategory =
  | "All"
  | "Supercar"
  | "Sports"
  | "Sedan"
  | "SUV"
  | "Electric"
  | "JDM / Classic";

interface CarSpec {
  id: string;
  make: string;
  model: string;
  year: number;
  category: Exclude<CarCategory, "All">;
  origin: string;
  horsepower: string;
  zeroToSixty: string;
  topSpeed: string;
  engine: string;
  drivetrain: string;
}

const CARS: CarSpec[] = [
  { id: "porsche-911-gt3", make: "Porsche", model: "911 GT3 RS", year: 2025, category: "Supercar", origin: "Germany", horsepower: "518 hp", zeroToSixty: "3.0s", topSpeed: "184 mph", engine: "4.0L Flat-6", drivetrain: "RWD" },
  { id: "ferrari-296-gtb", make: "Ferrari", model: "296 GTB", year: 2025, category: "Supercar", origin: "Italy", horsepower: "819 hp", zeroToSixty: "2.7s", topSpeed: "205 mph", engine: "3.0L V6 Hybrid", drivetrain: "RWD" },
  { id: "lamborghini-revuelto", make: "Lamborghini", model: "Revuelto", year: 2025, category: "Supercar", origin: "Italy", horsepower: "1,001 hp", zeroToSixty: "2.5s", topSpeed: "217 mph", engine: "6.5L V12 Hybrid", drivetrain: "AWD" },
  { id: "mclaren-750s", make: "McLaren", model: "750S", year: 2025, category: "Supercar", origin: "United Kingdom", horsepower: "740 hp", zeroToSixty: "2.7s", topSpeed: "206 mph", engine: "4.0L Twin-Turbo V8", drivetrain: "RWD" },
  { id: "bugatti-tourbillon", make: "Bugatti", model: "Tourbillon", year: 2026, category: "Supercar", origin: "France", horsepower: "1,775 hp", zeroToSixty: "2.0s", topSpeed: "276 mph", engine: "8.3L V16 Hybrid", drivetrain: "AWD" },
  { id: "bmw-m3-comp", make: "BMW", model: "M3 Competition", year: 2025, category: "Sports", origin: "Germany", horsepower: "523 hp", zeroToSixty: "3.4s", topSpeed: "180 mph", engine: "3.0L Twin-Turbo I6", drivetrain: "AWD" },
  { id: "audi-rs6-avant", make: "Audi", model: "RS6 Avant", year: 2025, category: "Sports", origin: "Germany", horsepower: "621 hp", zeroToSixty: "3.3s", topSpeed: "190 mph", engine: "4.0L Twin-Turbo V8", drivetrain: "AWD" },
  { id: "ford-mustang-dh", make: "Ford", model: "Mustang Dark Horse", year: 2025, category: "Sports", origin: "USA", horsepower: "500 hp", zeroToSixty: "3.7s", topSpeed: "166 mph", engine: "5.0L Coyote V8", drivetrain: "RWD" },
  { id: "chevy-corvette-z06", make: "Chevrolet", model: "Corvette Z06", year: 2025, category: "Sports", origin: "USA", horsepower: "670 hp", zeroToSixty: "2.6s", topSpeed: "195 mph", engine: "5.5L Flat-Plane V8", drivetrain: "RWD" },
  { id: "amg-gt63", make: "Mercedes-AMG", model: "GT 63 Coupe", year: 2025, category: "Sports", origin: "Germany", horsepower: "577 hp", zeroToSixty: "3.1s", topSpeed: "196 mph", engine: "4.0L BiTurbo V8", drivetrain: "AWD" },
  { id: "toyota-camry", make: "Toyota", model: "Camry XSE Hybrid", year: 2025, category: "Sedan", origin: "Japan", horsepower: "232 hp", zeroToSixty: "6.8s", topSpeed: "115 mph", engine: "2.5L I4 Hybrid", drivetrain: "AWD" },
  { id: "honda-civic-type-r", make: "Honda", model: "Civic Type R", year: 2025, category: "Sports", origin: "Japan", horsepower: "315 hp", zeroToSixty: "4.9s", topSpeed: "171 mph", engine: "2.0L Turbo I4", drivetrain: "FWD" },
  { id: "honda-accord", make: "Honda", model: "Accord Touring", year: 2025, category: "Sedan", origin: "Japan", horsepower: "204 hp", zeroToSixty: "6.6s", topSpeed: "116 mph", engine: "2.0L Hybrid", drivetrain: "FWD" },
  { id: "mercedes-s580", make: "Mercedes-Benz", model: "S 580 4MATIC", year: 2025, category: "Sedan", origin: "Germany", horsepower: "496 hp", zeroToSixty: "4.2s", topSpeed: "130 mph", engine: "4.0L V8 Mild Hybrid", drivetrain: "AWD" },
  { id: "lexus-ls500", make: "Lexus", model: "LS 500 F Sport", year: 2025, category: "Sedan", origin: "Japan", horsepower: "416 hp", zeroToSixty: "4.6s", topSpeed: "136 mph", engine: "3.4L Twin-Turbo V6", drivetrain: "AWD" },
  { id: "range-rover-sv", make: "Land Rover", model: "Range Rover SV", year: 2025, category: "SUV", origin: "United Kingdom", horsepower: "606 hp", zeroToSixty: "4.3s", topSpeed: "162 mph", engine: "4.4L Twin-Turbo V8", drivetrain: "AWD" },
  { id: "g-wagon-g63", make: "Mercedes-AMG", model: "G 63", year: 2025, category: "SUV", origin: "Germany", horsepower: "577 hp", zeroToSixty: "4.2s", topSpeed: "137 mph", engine: "4.0L BiTurbo V8", drivetrain: "AWD" },
  { id: "toyota-lc300", make: "Toyota", model: "Land Cruiser 300 GR", year: 2025, category: "SUV", origin: "Japan", horsepower: "409 hp", zeroToSixty: "6.7s", topSpeed: "130 mph", engine: "3.4L Twin-Turbo V6", drivetrain: "4WD" },
  { id: "porsche-cayenne-gt", make: "Porsche", model: "Cayenne Turbo GT", year: 2025, category: "SUV", origin: "Germany", horsepower: "650 hp", zeroToSixty: "3.1s", topSpeed: "190 mph", engine: "4.0L Twin-Turbo V8", drivetrain: "AWD" },
  { id: "tesla-model-s-plaid", make: "Tesla", model: "Model S Plaid", year: 2025, category: "Electric", origin: "USA", horsepower: "1,020 hp", zeroToSixty: "1.99s", topSpeed: "200 mph", engine: "Tri-Motor Electric", drivetrain: "AWD" },
  { id: "porsche-taycan-turbo", make: "Porsche", model: "Taycan Turbo GT", year: 2025, category: "Electric", origin: "Germany", horsepower: "1,019 hp", zeroToSixty: "2.1s", topSpeed: "190 mph", engine: "Dual-Motor Electric", drivetrain: "AWD" },
  { id: "lucid-air-sapphire", make: "Lucid", model: "Air Sapphire", year: 2025, category: "Electric", origin: "USA", horsepower: "1,234 hp", zeroToSixty: "1.89s", topSpeed: "205 mph", engine: "Tri-Motor Electric", drivetrain: "AWD" },
  { id: "hyundai-ioniq5-n", make: "Hyundai", model: "Ioniq 5 N", year: 2025, category: "Electric", origin: "South Korea", horsepower: "641 hp", zeroToSixty: "3.2s", topSpeed: "162 mph", engine: "Dual-Motor Electric", drivetrain: "AWD" },
  { id: "nissan-skyline-r34", make: "Nissan", model: "Skyline GT-R R34", year: 1999, category: "JDM / Classic", origin: "Japan", horsepower: "276 hp", zeroToSixty: "4.8s", topSpeed: "156 mph", engine: "2.6L RB26DETT I6", drivetrain: "AWD" },
  { id: "toyota-supra-mk4", make: "Toyota", model: "Supra Turbo MK4", year: 1997, category: "JDM / Classic", origin: "Japan", horsepower: "320 hp", zeroToSixty: "4.6s", topSpeed: "155 mph", engine: "3.0L 2JZ-GTE I6", drivetrain: "RWD" },
  { id: "mazda-rx7-fd", make: "Mazda", model: "RX-7 Spirit R", year: 2002, category: "JDM / Classic", origin: "Japan", horsepower: "276 hp", zeroToSixty: "5.0s", topSpeed: "155 mph", engine: "1.3L 13B Twin-Rotor", drivetrain: "RWD" },
  { id: "honda-nsx-na1", make: "Honda", model: "NSX-R", year: 1992, category: "JDM / Classic", origin: "Japan", horsepower: "276 hp", zeroToSixty: "4.9s", topSpeed: "168 mph", engine: "3.0L VTEC V6", drivetrain: "RWD" },
];

const CAR_CATEGORIES: CarCategory[] = [
  "All",
  "Supercar",
  "Sports",
  "Sedan",
  "SUV",
  "Electric",
  "JDM / Classic",
];

function pickCar(category: CarCategory, excludeId?: string): CarSpec {
  const pool =
    category === "All"
      ? CARS
      : CARS.filter((c) => c.category === category);
  const candidates =
    excludeId && pool.length > 1
      ? pool.filter((c) => c.id !== excludeId)
      : pool;
  return candidates[Math.floor(Math.random() * candidates.length)] ?? CARS[0];
}

export default function RandomCarGeneratorModule() {
  const [category, setCategory] = useState<CarCategory>("All");
  const [car, setCar] = useState<CarSpec>(() => pickCar("All"));
  const [history, setHistory] = useState<CarSpec[]>([]);

  function generate(nextCategory: CarCategory = category) {
    const next = pickCar(nextCategory, car.id);
    setCategory(nextCategory);
    setHistory((prev) => [car, ...prev].slice(0, 6));
    setCar(next);
  }

  return (
    <div className="space-y-5">
      {/* Category Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap gap-1.5">
          {CAR_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => generate(cat)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                category === cat
                  ? "bg-[#111111] text-white"
                  : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <Button type="button" onClick={() => generate(category)}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Generate Random Car
        </Button>
      </div>

      {/* Car Showcase Card */}
      <div className="overflow-hidden rounded-2xl border border-[#222222] bg-[#111111] p-6 sm:p-8 text-white shadow-lg space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-sm font-black uppercase tracking-tight text-[#111111]">
              {car.make.slice(0, 3)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-white/65">
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-semibold text-white">
                  {car.category}
                </span>
                <span>
                  {car.year} • {car.origin}
                </span>
              </div>
              <h3 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {car.make} {car.model}
              </h3>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white/85">
            {car.category === "Electric" ? (
              <Zap className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            ) : (
              <Gauge className="h-4 w-4 text-white/80" aria-hidden="true" />
            )}
            {car.horsepower}
          </div>
        </div>

        {/* Clean Vector Car Silhouette Banner */}
        <div className="flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] py-6 px-4">
          <div className="flex items-center gap-4 text-white/85">
            <Car className="h-14 w-14 stroke-[1.5]" aria-hidden="true" />
            <div className="text-left">
              <p className="text-xs uppercase tracking-widest text-white/50">
                Powertrain
              </p>
              <p className="text-base sm:text-lg font-bold text-white">
                {car.engine}
              </p>
            </div>
          </div>
        </div>

        {/* Specs Grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Horsepower", value: car.horsepower },
            { label: "0–60 mph", value: car.zeroToSixty },
            { label: "Top Speed", value: car.topSpeed },
            { label: "Drivetrain", value: car.drivetrain },
          ].map((spec) => (
            <div
              key={spec.label}
              className="rounded-xl border border-white/10 bg-white/5 p-3.5"
            >
              <p className="text-[11px] uppercase tracking-wider text-white/55">
                {spec.label}
              </p>
              <p className="mt-1 text-base font-bold text-white">
                {spec.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Previously Generated Cars
          </h3>
          <div className="flex flex-wrap gap-2">
            {history.map((item, idx) => (
              <button
                key={`${item.id}-${idx}`}
                type="button"
                onClick={() => setCar(item)}
                className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface)] cursor-pointer"
              >
                {item.year} {item.make} {item.model}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
