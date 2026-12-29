"use client";

import { useEffect, useRef, useState } from "react";
import { Globe2, RefreshCw, Shield, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Primitives";

type Region = "All" | "Asia" | "Europe" | "Americas" | "Africa" | "Oceania";

interface CountryItem {
  name: string;
  iso2: string;
  iso3: string;
  flagEmoji: string;
  region: Exclude<Region, "All">;
  capital: string;
  population: string;
  currency: string;
  language: string;
  dialCode: string;
  emblemTitle: string;
}

const COUNTRIES: CountryItem[] = [
  { name: "Pakistan", iso2: "pk", iso3: "PAK", flagEmoji: "🇵🇰", region: "Asia", capital: "Islamabad", population: "241M", currency: "PKR (Rs)", language: "Urdu, English", dialCode: "+92", emblemTitle: "Crescent, Star & State Emblem" },
  { name: "United States", iso2: "us", iso3: "USA", flagEmoji: "🇺🇸", region: "Americas", capital: "Washington, D.C.", population: "335M", currency: "USD ($)", language: "English", dialCode: "+1", emblemTitle: "Great Seal (Bald Eagle)" },
  { name: "United Kingdom", iso2: "gb", iso3: "GBR", flagEmoji: "🇬🇧", region: "Europe", capital: "London", population: "68M", currency: "GBP (£)", language: "English", dialCode: "+44", emblemTitle: "Royal Coat of Arms" },
  { name: "Japan", iso2: "jp", iso3: "JPN", flagEmoji: "🇯🇵", region: "Asia", capital: "Tokyo", population: "124M", currency: "JPY (¥)", language: "Japanese", dialCode: "+81", emblemTitle: "Imperial Chrysanthemum Seal" },
  { name: "Germany", iso2: "de", iso3: "DEU", flagEmoji: "🇩🇪", region: "Europe", capital: "Berlin", population: "84M", currency: "EUR (€)", language: "German", dialCode: "+49", emblemTitle: "Federal Eagle (Bundesadler)" },
  { name: "France", iso2: "fr", iso3: "FRA", flagEmoji: "🇫🇷", region: "Europe", capital: "Paris", population: "68M", currency: "EUR (€)", language: "French", dialCode: "+33", emblemTitle: "National Diplomatic Emblem" },
  { name: "Canada", iso2: "ca", iso3: "CAN", flagEmoji: "🇨🇦", region: "Americas", capital: "Ottawa", population: "40M", currency: "CAD ($)", language: "English, French", dialCode: "+1", emblemTitle: "Royal Arms & Maple Leaf" },
  { name: "Australia", iso2: "au", iso3: "AUS", flagEmoji: "🇦🇺", region: "Oceania", capital: "Canberra", population: "26M", currency: "AUD ($)", language: "English", dialCode: "+61", emblemTitle: "Commonwealth Coat of Arms" },
  { name: "United Arab Emirates", iso2: "ae", iso3: "ARE", flagEmoji: "🇦🇪", region: "Asia", capital: "Abu Dhabi", population: "10M", currency: "AED", language: "Arabic", dialCode: "+971", emblemTitle: "Golden Falcon Emblem" },
  { name: "Saudi Arabia", iso2: "sa", iso3: "SAU", flagEmoji: "🇸🇦", region: "Asia", capital: "Riyadh", population: "36M", currency: "SAR", language: "Arabic", dialCode: "+966", emblemTitle: "Crossed Swords & Palm Tree" },
  { name: "Turkey", iso2: "tr", iso3: "TUR", flagEmoji: "🇹🇷", region: "Asia", capital: "Ankara", population: "85M", currency: "TRY (₺)", language: "Turkish", dialCode: "+90", emblemTitle: "Crescent & Star Emblem" },
  { name: "Italy", iso2: "it", iso3: "ITA", flagEmoji: "🇮🇹", region: "Europe", capital: "Rome", population: "59M", currency: "EUR (€)", language: "Italian", dialCode: "+39", emblemTitle: "Star of Italy & Cogwheel" },
  { name: "Spain", iso2: "es", iso3: "ESP", flagEmoji: "🇪🇸", region: "Europe", capital: "Madrid", population: "48M", currency: "EUR (€)", language: "Spanish", dialCode: "+34", emblemTitle: "Pillars of Hercules Crest" },
  { name: "Brazil", iso2: "br", iso3: "BRA", flagEmoji: "🇧🇷", region: "Americas", capital: "Brasília", population: "216M", currency: "BRL (R$)", language: "Portuguese", dialCode: "+55", emblemTitle: "Southern Cross Coat of Arms" },
  { name: "India", iso2: "in", iso3: "IND", flagEmoji: "🇮🇳", region: "Asia", capital: "New Delhi", population: "1.43B", currency: "INR (₹)", language: "Hindi, English", dialCode: "+91", emblemTitle: "Lion Capital of Ashoka" },
  { name: "China", iso2: "cn", iso3: "CHN", flagEmoji: "🇨🇳", region: "Asia", capital: "Beijing", population: "1.41B", currency: "CNY (¥)", language: "Mandarin", dialCode: "+86", emblemTitle: "National Emblem & Five Stars" },
  { name: "South Korea", iso2: "kr", iso3: "KOR", flagEmoji: "🇰🇷", region: "Asia", capital: "Seoul", population: "52M", currency: "KRW (₩)", language: "Korean", dialCode: "+82", emblemTitle: "Taegeuk & Hibiscus Emblem" },
  { name: "Switzerland", iso2: "ch", iso3: "CHE", flagEmoji: "🇨🇭", region: "Europe", capital: "Bern", population: "8.8M", currency: "CHF", language: "German, French, Italian", dialCode: "+41", emblemTitle: "Swiss Cross Escutcheon" },
  { name: "Netherlands", iso2: "nl", iso3: "NLD", flagEmoji: "🇳🇱", region: "Europe", capital: "Amsterdam", population: "17.8M", currency: "EUR (€)", language: "Dutch", dialCode: "+31", emblemTitle: "Royal Coat of Arms" },
  { name: "Sweden", iso2: "se", iso3: "SWE", flagEmoji: "🇸🇪", region: "Europe", capital: "Stockholm", population: "10.5M", currency: "SEK", language: "Swedish", dialCode: "+46", emblemTitle: "Three Crowns Crest" },
  { name: "Norway", iso2: "no", iso3: "NOR", flagEmoji: "🇳🇴", region: "Europe", capital: "Oslo", population: "5.5M", currency: "NOK", language: "Norwegian", dialCode: "+47", emblemTitle: "Golden Lion Crest" },
  { name: "Mexico", iso2: "mx", iso3: "MEX", flagEmoji: "🇲🇽", region: "Americas", capital: "Mexico City", population: "129M", currency: "MXN ($)", language: "Spanish", dialCode: "+52", emblemTitle: "Golden Eagle & Cactus" },
  { name: "Argentina", iso2: "ar", iso3: "ARG", flagEmoji: "🇦🇷", region: "Americas", capital: "Buenos Aires", population: "46M", currency: "ARS ($)", language: "Spanish", dialCode: "+54", emblemTitle: "Sun of May Crest" },
  { name: "Egypt", iso2: "eg", iso3: "EGY", flagEmoji: "🇪🇬", region: "Africa", capital: "Cairo", population: "112M", currency: "EGP", language: "Arabic", dialCode: "+20", emblemTitle: "Eagle of Saladin" },
  { name: "South Africa", iso2: "za", iso3: "ZAF", flagEmoji: "🇿🇦", region: "Africa", capital: "Pretoria", population: "60M", currency: "ZAR (R)", language: "English, Zulu, Xhosa", dialCode: "+27", emblemTitle: "Secretary Bird & Protea Crest" },
  { name: "Nigeria", iso2: "ng", iso3: "NGA", flagEmoji: "🇳🇬", region: "Africa", capital: "Abuja", population: "223M", currency: "NGN (₦)", language: "English", dialCode: "+234", emblemTitle: "Black Shield & Two Horses" },
  { name: "Morocco", iso2: "ma", iso3: "MAR", flagEmoji: "🇲🇦", region: "Africa", capital: "Rabat", population: "37M", currency: "MAD", language: "Arabic, Amazigh", dialCode: "+212", emblemTitle: "Royal Crown & Atlas Lions" },
  { name: "Kenya", iso2: "ke", iso3: "KEN", flagEmoji: "🇰🇪", region: "Africa", capital: "Nairobi", population: "55M", currency: "KES", language: "Swahili, English", dialCode: "+254", emblemTitle: "Maasai Shield & Lions" },
  { name: "New Zealand", iso2: "nz", iso3: "NZL", flagEmoji: "🇳🇿", region: "Oceania", capital: "Wellington", population: "5.2M", currency: "NZD ($)", language: "English, Māori", dialCode: "+64", emblemTitle: "Southern Cross & Silver Fern" },
  { name: "Indonesia", iso2: "id", iso3: "IDN", flagEmoji: "🇮🇩", region: "Asia", capital: "Jakarta", population: "277M", currency: "IDR (Rp)", language: "Indonesian", dialCode: "+62", emblemTitle: "Garuda Pancasila" },
  { name: "Malaysia", iso2: "my", iso3: "MYS", flagEmoji: "🇲🇾", region: "Asia", capital: "Kuala Lumpur", population: "34M", currency: "MYR (RM)", language: "Malay", dialCode: "+60", emblemTitle: "Jata Negara (Tigers Crest)" },
  { name: "Singapore", iso2: "sg", iso3: "SGP", flagEmoji: "🇸🇬", region: "Asia", capital: "Singapore", population: "5.9M", currency: "SGD ($)", language: "English, Malay, Mandarin", dialCode: "+65", emblemTitle: "Lion & Tiger Crest" },
  { name: "Thailand", iso2: "th", iso3: "THA", flagEmoji: "🇹🇭", region: "Asia", capital: "Bangkok", population: "71M", currency: "THB (฿)", language: "Thai", dialCode: "+66", emblemTitle: "Phra Khrut Pha (Garuda)" },
  { name: "Portugal", iso2: "pt", iso3: "PRT", flagEmoji: "🇵🇹", region: "Europe", capital: "Lisbon", population: "10.4M", currency: "EUR (€)", language: "Portuguese", dialCode: "+351", emblemTitle: "Armillary Sphere & Shield" },
  { name: "Poland", iso2: "pl", iso3: "POL", flagEmoji: "🇵🇱", region: "Europe", capital: "Warsaw", population: "37M", currency: "PLN (zł)", language: "Polish", dialCode: "+48", emblemTitle: "White Crowned Eagle" },
  { name: "Greece", iso2: "gr", iso3: "GRC", flagEmoji: "🇬🇷", region: "Europe", capital: "Athens", population: "10.4M", currency: "EUR (€)", language: "Greek", dialCode: "+30", emblemTitle: "Hellenic Cross & Laurel" },
  { name: "Colombia", iso2: "co", iso3: "COL", flagEmoji: "🇨🇴", region: "Americas", capital: "Bogotá", population: "52M", currency: "COP ($)", language: "Spanish", dialCode: "+57", emblemTitle: "Andean Condor Crest" },
  { name: "Chile", iso2: "cl", iso3: "CHL", flagEmoji: "🇨🇱", region: "Americas", capital: "Santiago", population: "19.6M", currency: "CLP ($)", language: "Spanish", dialCode: "+56", emblemTitle: "Condor & Huemul Crest" },
  { name: "Qatar", iso2: "qa", iso3: "QAT", flagEmoji: "🇶🇦", region: "Asia", capital: "Doha", population: "2.7M", currency: "QAR", language: "Arabic", dialCode: "+974", emblemTitle: "Scimitars, Dhow & Palm" },
  { name: "Bangladesh", iso2: "bd", iso3: "BGD", flagEmoji: "🇧🇩", region: "Asia", capital: "Dhaka", population: "173M", currency: "BDT (৳)", language: "Bengali", dialCode: "+880", emblemTitle: "Water Lily & Rice Sheaves" },
];

const REGIONS: Region[] = [
  "All",
  "Asia",
  "Europe",
  "Americas",
  "Africa",
  "Oceania",
];

function pickCountry(region: Region, excludeIso?: string): CountryItem {
  const pool =
    region === "All"
      ? COUNTRIES
      : COUNTRIES.filter((c) => c.region === region);
  const candidates =
    excludeIso && pool.length > 1
      ? pool.filter((c) => c.iso2 !== excludeIso)
      : pool;
  return candidates[Math.floor(Math.random() * candidates.length)] ?? COUNTRIES[0];
}

export default function RandomCountryGeneratorModule() {
  const [region, setRegion] = useState<Region>("All");
  const [country, setCountry] = useState<CountryItem>(() => pickCountry("All"));
  const [spinning, setSpinning] = useState(false);
  const [flagError, setFlagError] = useState(false);
  const [history, setHistory] = useState<CountryItem[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function generate(nextRegion: Region = region) {
    if (spinning) return;
    if (timerRef.current) clearTimeout(timerRef.current);

    setRegion(nextRegion);
    setSpinning(true);
    setFlagError(false);

    const startCountry = country;
    const finalCountry = pickCountry(nextRegion, startCountry.iso2);

    // 2.4s decelerating spin schedule (fast start -> smooth slow-down -> land)
    const stepDelays = [
      55, 55, 60, 65, 70, 75, 85, 95, 110, 125, 145, 170, 200, 240, 290, 350,
    ];
    let step = 0;

    const tick = () => {
      if (step < stepDelays.length) {
        const preview = pickCountry(nextRegion);
        setFlagError(false);
        setCountry(preview);
        const delay = stepDelays[step];
        step += 1;
        timerRef.current = setTimeout(tick, delay);
      } else {
        setFlagError(false);
        setCountry(finalCountry);
        setHistory((prev) => [startCountry, ...prev].slice(0, 8));
        setSpinning(false);
      }
    };

    timerRef.current = setTimeout(tick, 50);
  }

  return (
    <div className="space-y-5">
      {/* Region Filter & Generate */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap gap-1.5">
          {REGIONS.map((r) => (
            <button
              key={r}
              type="button"
              disabled={spinning}
              onClick={() => generate(r)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer disabled:opacity-60 ${
                region === r
                  ? "bg-[#111111] text-white"
                  : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <Button
          type="button"
          disabled={spinning}
          onClick={() => generate(region)}
        >
          <RefreshCw
            className={`h-4 w-4 ${spinning ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          {spinning ? "Spinning..." : "Spin Random Country"}
        </Button>
      </div>

      {/* Country Showcase Card */}
      <div
        className={`overflow-hidden rounded-2xl border border-[#222222] bg-[#111111] text-white shadow-lg transition-transform duration-150 ${
          spinning ? "scale-[0.995]" : "scale-100"
        }`}
      >
        <div className="grid gap-6 p-6 sm:p-8 md:grid-cols-[260px_1fr] md:items-center">
          {/* Flag + Emblem Logo */}
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-xl border border-white/15 bg-white/5 aspect-[3/2] flex items-center justify-center">
              {!flagError ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`https://flagcdn.com/w320/${country.iso2}.png`}
                  alt={`Flag of ${country.name}`}
                  onError={() => setFlagError(true)}
                  className={`h-full w-full object-cover transition-opacity duration-75 ${
                    spinning ? "opacity-85" : "opacity-100"
                  }`}
                />
              ) : (
                <span className="text-7xl">{country.flagEmoji}</span>
              )}
              {spinning && (
                <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
                  <Sparkles className="h-3 w-3 animate-pulse" aria-hidden="true" />
                  Spinning
                </span>
              )}
            </div>

            {/* Country Emblem / Seal Badge */}
            <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-extrabold text-[#111111]">
                {country.iso3}
              </div>
              <div className="min-w-0">
                <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-white/55">
                  <Shield className="h-3 w-3" aria-hidden="true" />
                  National Emblem
                </p>
                <p className="truncate text-xs font-semibold text-white">
                  {country.emblemTitle}
                </p>
              </div>
            </div>
          </div>

          {/* Country Details */}
          <div className="space-y-5">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/85">
                <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                {country.region} • {country.iso2.toUpperCase()}
              </div>
              <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                {country.flagEmoji} {country.name}
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { label: "Capital", value: country.capital },
                { label: "Population", value: country.population },
                { label: "Currency", value: country.currency },
                { label: "Language(s)", value: country.language },
                { label: "Dial Code", value: country.dialCode },
                { label: "ISO Code", value: `${country.iso2.toUpperCase()} / ${country.iso3}` },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/10 bg-white/5 p-3"
                >
                  <p className="text-[11px] uppercase tracking-wider text-white/55">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-white">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Countries */}
      {history.length > 0 && (
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Previously Generated
          </h3>
          <div className="flex flex-wrap gap-2">
            {history.map((c, idx) => (
              <button
                key={`${c.iso2}-${idx}`}
                type="button"
                onClick={() => {
                  setFlagError(false);
                  setCountry(c);
                }}
                className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface)] cursor-pointer"
              >
                {c.flagEmoji} {c.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
