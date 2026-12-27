import { NextResponse } from "next/server";
import { z } from "zod";
import { callInferwayFallback } from "@/lib/ai/inferway-client";
import {
  checkRateLimit,
  getClientIp,
  rateLimitHeaders,
} from "@/lib/security/rate-limiter";
import { parseJsonBody } from "@/lib/security/request-guard";

const requestSchema = z.object({
  extractedText: z.string().max(25_000).optional(),
  units: z.number().min(0).max(100_000).optional(),
  previousUnits: z.number().min(0).max(100_000).optional(),
  peakUnits: z.number().min(0).max(100_000).optional(),
  totalAmount: z.number().min(0).max(50_000_000).optional(),
  tariff: z.string().max(64).optional(),
  language: z.enum(["en", "ur"]).default("en"),
});

export interface LescoAnalysisReport {
  mode: "groq-ai" | "tariff-fallback" | "needs-api-key";
  modelUsed?: string;
  summary: {
    unitsConsumed?: number;
    previousUnits?: number;
    totalPayablePkr?: number;
    slabStatus: string;
    tariffCategory: string;
  };
  whyBillIncreased: string[];
  surchargeBreakdown: string[];
  reductionTips: string[];
  notice?: string;
}

function computeSlabStatus(units: number, language: "en" | "ur"): string {
  const isUr = language === "ur";
  if (units <= 100) {
    return isUr
      ? "پروٹیکٹڈ سلیب (1–100 یونٹس)"
      : "Protected Slab (1–100 units)";
  }
  if (units <= 200) {
    return isUr
      ? "پروٹیکٹڈ سلیب (101–200 یونٹس)"
      : "Protected Slab (101–200 units)";
  }
  if (units <= 300) {
    return isUr
      ? "نان پروٹیکٹڈ سلیب (201–300 یونٹس)"
      : "Unprotected Slab (201–300 units)";
  }
  if (units <= 700) {
    return isUr
      ? "ہائی سلیب (301–700 یونٹس)"
      : "High Slab (301–700 units)";
  }
  return isUr ? "ٹاپ سلیب (700+ یونٹس)" : "Top Slab (700+ units)";
}

function buildDeterministicAnalysis(params: {
  units: number;
  previousUnits?: number;
  peakUnits?: number;
  totalAmount?: number;
  tariff?: string;
  language: "en" | "ur";
}): LescoAnalysisReport {
  const { units, previousUnits, peakUnits, totalAmount, tariff, language } = params;
  const isUr = language === "ur";

  const slabStatus = computeSlabStatus(units, language);

  const whyBillIncreased: string[] = [];
  if (units > 200) {
    whyBillIncreased.push(
      isUr
        ? `آپ کے یونٹس ${units} ہیں جو 200 یونٹ کی پروٹیکٹڈ حد سے زیادہ ہیں۔ 201 یونٹ کراس ہوتے ہی پچھلے تمام یونٹس پر بھی مہنگا نان پروٹیکٹڈ ریٹ لاگو ہو جاتا ہے۔`
        : `Consumption (${units} units) crossed the 200-unit Protected threshold, which removes the protected subsidy across your slab.`
    );
  }
  if (previousUnits !== undefined && units > previousUnits) {
    const diff = units - previousUnits;
    whyBillIncreased.push(
      isUr
        ? `پچھلے مہینے (${previousUnits} یونٹس) کے مقابلے میں اس بار ${diff} اضافی یونٹس استعمال ہوئے۔`
        : `Usage increased by ${diff} units compared to the previous reference (${previousUnits} units).`
    );
  }
  if (peakUnits && peakUnits > 0) {
    whyBillIncreased.push(
      isUr
        ? `پیک آورز (شام 6 تا رات 10/11 بجے) میں ${peakUnits} یونٹس استعمال ہوئے جن کا ریٹ آف پیک کے مقابلے میں کافی زیادہ ہوتا ہے۔`
        : `${peakUnits} Peak-hour units were billed at the higher Time-of-Use (ToU) peak rate.`
    );
  }
  if (whyBillIncreased.length === 0) {
    whyBillIncreased.push(
      isUr
        ? "بل میں بنیادی انرجی چارجز کے علاوہ سرکاری ٹیکسز، ایف سی سرچارج اور فیول پرائس ایڈجسٹمنٹ (FPA) شامل ہوتی ہے۔"
        : "Even at moderate usage, monthly bills include fixed charges, FC surcharge, Electricity Duty, GST, and Fuel Price Adjustment (FPA)."
    );
  }

  const surchargeBreakdown = isUr
    ? [
        "فیول پرائس ایڈجسٹمنٹ (FPA) اور کوارٹرلی ٹیرف ایڈجسٹمنٹ (QTA)",
        "فنانسنگ کاسٹ سرچارج (FC Surcharge) فی یونٹ",
        "الیکٹرسٹی ڈیوٹی، جنرل سیلز ٹیکس (GST) اور پی ٹی وی فیس (Rs. 35)",
      ]
    : [
        "Fuel Price Adjustment (FPA) & Quarterly Tariff Adjustment (QTA)",
        "Financing Cost (FC) Surcharge per unit",
        "Electricity Duty, GST, Income Tax (if applicable), and PTV Fee (Rs. 35)",
      ];

  const reductionTips = isUr
    ? [
        "اگر ممکن ہو تو ماہانہ استعمال 200 یونٹس سے کم رکھیں تاکہ پروٹیکٹڈ کیٹیگری بحال رہے۔",
        "پیک آورز (موسم کے مطابق شام 6 تا 10/11 بجے) میں AC، آئرن، موٹر اور اوون کے استعمال سے گریز کریں۔",
        "انورٹر AC کو 26°C پر چلائیں اور غیر ضروری لائٹس/ساکٹ بند رکھیں۔",
        "اگر آپ کا لوڈ زیادہ ہے تو سولر نیٹ میٹرنگ (Net Metering) پر غور کریں۔",
      ]
    : [
        "Keep monthly usage at or below 200 units where possible to retain Protected slab rates.",
        "Avoid running heavy appliances (AC, iron, water pump, microwave) during evening Peak Hours.",
        "Run inverter ACs at 26°C and clean filters monthly to cut compressor draw.",
        "Check your meter reading against the printed bill photo to rule out estimated/wrong reading.",
      ];

  return {
    mode: "tariff-fallback",
    summary: {
      unitsConsumed: units,
      previousUnits,
      totalPayablePkr: totalAmount,
      slabStatus,
      tariffCategory: tariff || "A-1 (Domestic)",
    },
    whyBillIncreased,
    surchargeBreakdown,
    reductionTips,
    notice: isUr
      ? "نوٹ: GROQ_API_KEY سیٹ نہ ہونے کی وجہ سے یہ تجزیہ لیسکو سلیب قوانین کے مطابق تیار کیا گیا ہے۔"
      : "GROQ_API_KEY is not configured in .env.local, so this report uses deterministic LESCO slab rules.",
  };
}

const GROQ_MODELS = ["openai/gpt-oss-120b", "qwen/qwen3.8-27b", "openai/gpt-oss-20b"];

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`lesco-bill:${ip}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute before analyzing another bill." },
      {
        status: 429,
        headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" },
      }
    );
  }

  const parsedBody = await parseJsonBody(request, 65_536);
  if (!parsedBody.ok) return parsedBody.response;

  const parsed = requestSchema.safeParse(parsedBody.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid bill input." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { extractedText, units, previousUnits, peakUnits, totalAmount, tariff, language } =
    parsed.data;

  if (!extractedText?.trim() && units === undefined) {
    return NextResponse.json(
      { error: "Upload a LESCO bill image/PDF or enter your consumed units." },
      { status: 400 }
    );
  }

  const groqKey = process.env.GROQ_API_KEY?.trim();

  if (!groqKey) {
    if (units === undefined) {
      return NextResponse.json({
        mode: "needs-api-key",
        summary: {
          slabStatus: "Pending units input or GROQ_API_KEY",
          tariffCategory: tariff || "A-1 (Domestic)",
        },
        whyBillIncreased: [],
        surchargeBreakdown: [],
        reductionTips: [],
        notice:
          "GROQ_API_KEY is not set in .env.local. Add a free key at https://console.groq.com or enter your Units Consumed below.",
      } satisfies LescoAnalysisReport);
    }

    return NextResponse.json(
      buildDeterministicAnalysis({
        units,
        previousUnits,
        peakUnits,
        totalAmount,
        tariff,
        language,
      })
    );
  }

  const langInstruction =
    language === "ur"
      ? "Write all explanation strings in clear, natural Urdu (اردو)."
      : "Write all explanation strings in clear, concise English.";

  const systemPrompt = `You are an expert Pakistani electricity (LESCO / WAPDA / NEPRA) bill analyst.
Analyze the provided LESCO electricity bill OCR text and/or manual figures accurately.
Never invent numbers that are not present in the input; if a field is unreadable, return null for that number.
${langInstruction}
Respond ONLY with valid JSON matching this exact schema:
{
  "summary": {
    "unitsConsumed": number | null,
    "previousUnits": number | null,
    "totalPayablePkr": number | null,
    "slabStatus": "string",
    "tariffCategory": "string"
  },
  "whyBillIncreased": ["string"],
  "surchargeBreakdown": ["string"],
  "reductionTips": ["string"]
}`;

  const userDetails = [
    units !== undefined ? `Manual Units Consumed: ${units}` : "",
    previousUnits !== undefined ? `Manual Previous Units: ${previousUnits}` : "",
    peakUnits !== undefined ? `Manual Peak Units: ${peakUnits}` : "",
    totalAmount !== undefined ? `Manual Total Payable (PKR): ${totalAmount}` : "",
    tariff ? `Selected Tariff: ${tariff}` : "",
    extractedText?.trim() ? `\n--- OCR / PDF EXTRACTED BILL TEXT ---\n${extractedText.trim()}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  let lastError = "Failed to analyze bill with Groq AI.";

  for (const model of GROQ_MODELS) {
    try {
      const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        signal: AbortSignal.timeout(25_000),
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.2,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userDetails },
          ],
        }),
      });

      if (!groqRes.ok) {
        lastError = `AI bill analysis returned HTTP ${groqRes.status}.`;
        if (groqRes.status === 404 || groqRes.status === 400) continue;
        break;
      }

      const groqJson = (await groqRes.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const rawContent = groqJson.choices?.[0]?.message?.content;
      if (!rawContent) {
        lastError = "Empty response from Groq AI.";
        continue;
      }

      const parsedReport = JSON.parse(rawContent) as {
        summary?: {
          unitsConsumed?: number | null;
          previousUnits?: number | null;
          totalPayablePkr?: number | null;
          slabStatus?: string;
          tariffCategory?: string;
        };
        whyBillIncreased?: string[];
        surchargeBreakdown?: string[];
        reductionTips?: string[];
      };

      const effectiveUnits = parsedReport.summary?.unitsConsumed ?? units;
      const rawSlab = parsedReport.summary?.slabStatus?.trim() ?? "";
      const resolvedSlab =
        effectiveUnits !== undefined &&
        effectiveUnits !== null &&
        (!rawSlab || /unknown|n\/a|none|unavailable/i.test(rawSlab))
          ? computeSlabStatus(effectiveUnits, language)
          : rawSlab ||
            (effectiveUnits !== undefined && effectiveUnits !== null
              ? computeSlabStatus(effectiveUnits, language)
              : "Analyzed");

      const report: LescoAnalysisReport = {
        mode: "groq-ai",
        modelUsed: model,
        summary: {
          unitsConsumed: effectiveUnits,
          previousUnits: parsedReport.summary?.previousUnits ?? previousUnits,
          totalPayablePkr: parsedReport.summary?.totalPayablePkr ?? totalAmount,
          slabStatus: resolvedSlab,
          tariffCategory: parsedReport.summary?.tariffCategory || tariff || "A-1 (Domestic)",
        },
        whyBillIncreased: parsedReport.whyBillIncreased ?? [],
        surchargeBreakdown: parsedReport.surchargeBreakdown ?? [],
        reductionTips: parsedReport.reductionTips ?? [],
      };

      return NextResponse.json(report, {
        headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" },
      });
    } catch {
      lastError = "AI bill analysis request failed. Please try again.";
    }
  }

  // Secondary fallback: Inferway API
  const inferwayRes = await callInferwayFallback({
    systemPrompt,
    userContent: userDetails,
    temperature: 0.2,
    jsonObject: true,
  });
  if (inferwayRes) {
    try {
      const parsedReport = JSON.parse(inferwayRes.content) as {
        summary?: {
          unitsConsumed?: number | null;
          previousUnits?: number | null;
          totalPayablePkr?: number | null;
          slabStatus?: string;
          tariffCategory?: string;
        };
        whyBillIncreased?: string[];
        surchargeBreakdown?: string[];
        reductionTips?: string[];
      };
      const effectiveUnits = parsedReport.summary?.unitsConsumed ?? units;
      const rawSlab = parsedReport.summary?.slabStatus?.trim() ?? "";
      const resolvedSlab =
        effectiveUnits !== undefined &&
        effectiveUnits !== null &&
        (!rawSlab || /unknown|n\/a|none|unavailable/i.test(rawSlab))
          ? computeSlabStatus(effectiveUnits, language)
          : rawSlab ||
            (effectiveUnits !== undefined && effectiveUnits !== null
              ? computeSlabStatus(effectiveUnits, language)
              : "Analyzed");

      const report: LescoAnalysisReport = {
        mode: "groq-ai",
        modelUsed: inferwayRes.model,
        summary: {
          unitsConsumed: effectiveUnits,
          previousUnits: parsedReport.summary?.previousUnits ?? previousUnits,
          totalPayablePkr: parsedReport.summary?.totalPayablePkr ?? totalAmount,
          slabStatus: resolvedSlab,
          tariffCategory: parsedReport.summary?.tariffCategory || tariff || "A-1 (Domestic)",
        },
        whyBillIncreased: parsedReport.whyBillIncreased ?? [],
        surchargeBreakdown: parsedReport.surchargeBreakdown ?? [],
        reductionTips: parsedReport.reductionTips ?? [],
      };
      return NextResponse.json(report, {
        headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" },
      });
    } catch {
      // Fall through to deterministic fallback
    }
  }

  if (units !== undefined) {
    return NextResponse.json(
      buildDeterministicAnalysis({
        units,
        previousUnits,
        peakUnits,
        totalAmount,
        tariff,
        language,
      })
    );
  }

  return NextResponse.json(
    { error: lastError },
    { status: 502, headers: { "Cache-Control": "no-store" } }
  );
}
