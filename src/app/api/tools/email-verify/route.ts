import dns from "node:dns/promises";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  checkRateLimit,
  getClientIp,
  rateLimitHeaders,
} from "@/lib/security/rate-limiter";
import { parseJsonBody } from "@/lib/security/request-guard";

const schema = z.object({
  emails: z.array(z.string().max(320)).min(1).max(250),
});

const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "guerrillamail.com",
  "10minutemail.com",
  "tempmail.com",
  "temp-mail.org",
  "yopmail.com",
  "throwawaymail.com",
  "sharklasers.com",
  "getnada.com",
  "dispostable.com",
  "trashmail.com",
  "fakeinbox.com",
  "maildrop.cc",
  "mohmal.com",
]);

const TYPO_SUGGESTIONS: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmail.co": "gmail.com",
  "yaho.com": "yahoo.com",
  "yahooo.com": "yahoo.com",
  "hotnail.com": "hotmail.com",
  "hotmal.com": "hotmail.com",
  "outlok.com": "outlook.com",
  "outllok.com": "outlook.com",
  "iclod.com": "icloud.com",
};

const ROLE_PREFIXES = new Set([
  "noreply",
  "no-reply",
  "donotreply",
  "do-not-reply",
  "mailer-daemon",
  "postmaster",
  "abuse",
]);

interface DomainMxCheck {
  hasMx: boolean;
  mxProvider: string;
  reason?: string;
}

function detectProvider(mxHosts: string[]): string {
  const joined = mxHosts.join(" ").toLowerCase();
  if (joined.includes("google") || joined.includes("gmail")) return "Google / Gmail";
  if (joined.includes("outlook") || joined.includes("protection.outlook")) return "Microsoft 365 / Outlook";
  if (joined.includes("yahoodns")) return "Yahoo Mail";
  if (joined.includes("zoho")) return "Zoho Mail";
  if (joined.includes("protonmail") || joined.includes("proton.ch")) return "Proton Mail";
  if (joined.includes("icloud") || joined.includes("me.com")) return "Apple iCloud";
  if (joined.includes("amazonses")) return "Amazon SES";
  return mxHosts[0] || "Custom MX";
}

async function checkDomainMx(domain: string): Promise<DomainMxCheck> {
  const clean = domain.toLowerCase().replace(/\.$/, "");
  if (
    !clean ||
    clean === "localhost" ||
    clean.endsWith(".local") ||
    clean.endsWith(".internal") ||
    clean.endsWith(".test") ||
    clean.endsWith(".invalid")
  ) {
    return {
      hasMx: false,
      mxProvider: "None",
      reason: "Reserved or local domain cannot receive public email",
    };
  }

  try {
    const records = await Promise.race([
      dns.resolveMx(clean),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("DNS timeout")), 4500)
      ),
    ]);

    const validMx = records
      .filter((r) => r.exchange && r.exchange.trim() !== "." && r.exchange.trim() !== "")
      .sort((a, b) => a.priority - b.priority)
      .map((r) => r.exchange);

    if (validMx.length > 0) {
      return { hasMx: true, mxProvider: detectProvider(validMx) };
    }
    return {
      hasMx: false,
      mxProvider: "None",
      reason: "Domain has null/empty MX record (does not accept email)",
    };
  } catch {
    return {
      hasMx: false,
      mxProvider: "None",
      reason: "No MX mail server records found (likely hard bounce)",
    };
  }
}

export interface EmailVerifyItem {
  email: string;
  status: "active_mx" | "risky" | "bounce";
  reason: string;
  provider: string;
  suggestion?: string;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`email-verify:${ip}`, 20, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many verification requests. Please wait a minute." },
      {
        status: 429,
        headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" },
      }
    );
  }

  const parsedBody = await parseJsonBody(request, 128_000);
  if (!parsedBody.ok) return parsedBody.response;

  const parsed = schema.safeParse(parsedBody.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide between 1 and 250 email addresses per batch." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const uniqueDomains = new Set<string>();
  const normalizedEmails = parsed.data.emails.map((e) => e.trim());

  for (const email of normalizedEmails) {
    if (EMAIL_REGEX.test(email)) {
      const domain = email.split("@")[1]?.toLowerCase();
      if (domain) uniqueDomains.add(domain);
    }
  }

  // Resolve MX records once per unique domain in parallel batches
  const domainCache = new Map<string, DomainMxCheck>();
  const domainList = Array.from(uniqueDomains);
  for (let i = 0; i < domainList.length; i += 20) {
    const slice = domainList.slice(i, i + 20);
    const checks = await Promise.all(slice.map((d) => checkDomainMx(d)));
    slice.forEach((d, idx) => domainCache.set(d, checks[idx]));
  }

  const results: EmailVerifyItem[] = normalizedEmails.map((email) => {
    if (!email || !EMAIL_REGEX.test(email)) {
      return {
        email,
        status: "bounce",
        reason: "Invalid email syntax",
        provider: "None",
      };
    }

    const [localPart, rawDomain] = email.split("@");
    const domain = rawDomain.toLowerCase();
    const typoFix = TYPO_SUGGESTIONS[domain];
    if (typoFix) {
      return {
        email,
        status: "bounce",
        reason: `Possible domain typo (did you mean ${typoFix}?)`,
        provider: "None",
        suggestion: `${localPart}@${typoFix}`,
      };
    }

    if (DISPOSABLE_DOMAINS.has(domain)) {
      return {
        email,
        status: "risky",
        reason: "Disposable / temporary email domain",
        provider: "Disposable",
      };
    }

    const mx = domainCache.get(domain);
    if (!mx || !mx.hasMx) {
      return {
        email,
        status: "bounce",
        reason: mx?.reason || "No MX records found",
        provider: "None",
      };
    }

    if (ROLE_PREFIXES.has(localPart.toLowerCase())) {
      return {
        email,
        status: "risky",
        reason: "No-reply / role-based address (replies or outreach may bounce)",
        provider: mx.mxProvider,
      };
    }

    return {
      email,
      status: "active_mx",
      reason: "Valid syntax & active MX mail server",
      provider: mx.mxProvider,
    };
  });

  return NextResponse.json(
    { results },
    { headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" } }
  );
}
