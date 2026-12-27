import dns from "node:dns/promises";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  checkRateLimit,
  getClientIp,
  rateLimitHeaders,
} from "@/lib/security/rate-limiter";
import { parseJsonBody } from "@/lib/security/request-guard";
import {
  validateProviderLocalPart,
  verifySmtpBatchForDomain,
  type SmtpMailboxResult,
  type SmtpMailboxStatus,
} from "@/lib/utilities/smtp-verify";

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
  mxHosts: string[];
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
      mxHosts: [],
      reason: "Reserved or local domain cannot receive public email",
    };
  }

  try {
    const records = await Promise.race([
      dns.resolveMx(clean),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("DNS timeout")), 2200)
      ),
    ]);

    const validMx = records
      .filter((r) => r.exchange && r.exchange.trim() !== "." && r.exchange.trim() !== "")
      .sort((a, b) => a.priority - b.priority)
      .map((r) => r.exchange);

    if (validMx.length > 0) {
      return { hasMx: true, mxProvider: detectProvider(validMx), mxHosts: validMx };
    }
    return {
      hasMx: false,
      mxProvider: "None",
      mxHosts: [],
      reason: "Domain has null/empty MX record (does not accept email)",
    };
  } catch {
    return {
      hasMx: false,
      mxProvider: "None",
      mxHosts: [],
      reason: "No MX mail server records found (likely hard bounce)",
    };
  }
}

export interface EmailVerifyItem {
  email: string;
  status: "active_mx" | "risky" | "bounce";
  mailboxStatus: SmtpMailboxStatus | "skipped";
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

  const preChecks: Array<{
    index: number;
    email: string;
    domain: string;
    mx?: DomainMxCheck;
    immediate?: EmailVerifyItem;
  }> = normalizedEmails.map((email, index) => {
    if (!email || !EMAIL_REGEX.test(email)) {
      return {
        index,
        email,
        domain: "",
        immediate: {
          email,
          status: "bounce",
          mailboxStatus: "skipped",
          reason: "Invalid email syntax",
          provider: "None",
        },
      };
    }

    const [localPart, rawDomain] = email.split("@");
    const domain = rawDomain.toLowerCase();
    const typoFix = TYPO_SUGGESTIONS[domain];
    if (typoFix) {
      return {
        index,
        email,
        domain,
        immediate: {
          email,
          status: "bounce",
          mailboxStatus: "skipped",
          reason: `Possible domain typo (did you mean ${typoFix}?)`,
          provider: "None",
          suggestion: `${localPart}@${typoFix}`,
        },
      };
    }

    const providerSyntaxError = validateProviderLocalPart(localPart, domain);
    if (providerSyntaxError) {
      return {
        index,
        email,
        domain,
        immediate: {
          email,
          status: "bounce",
          mailboxStatus: "skipped",
          reason: providerSyntaxError,
          provider: "None",
        },
      };
    }

    if (DISPOSABLE_DOMAINS.has(domain)) {
      return {
        index,
        email,
        domain,
        immediate: {
          email,
          status: "risky",
          mailboxStatus: "skipped",
          reason: "Disposable / temporary email domain",
          provider: "Disposable",
        },
      };
    }

    const mx = domainCache.get(domain);
    if (!mx || !mx.hasMx) {
      return {
        index,
        email,
        domain,
        immediate: {
          email,
          status: "bounce",
          mailboxStatus: "skipped",
          reason: mx?.reason || "No MX records found",
          provider: "None",
        },
      };
    }

    if (ROLE_PREFIXES.has(localPart.toLowerCase())) {
      return {
        index,
        email,
        domain,
        immediate: {
          email,
          status: "risky",
          mailboxStatus: "skipped",
          reason: "No-reply / role-based address (replies or outreach may bounce)",
          provider: mx.mxProvider,
        },
      };
    }

    return { index, email, domain, mx };
  });

  const results: EmailVerifyItem[] = new Array(normalizedEmails.length);
  const smtpTargets = preChecks.filter((p) => !p.immediate && p.mx);

  for (const item of preChecks) {
    if (item.immediate) {
      results[item.index] = item.immediate;
    }
  }

  // Group SMTP targets by domain so each domain reuses a single fast SMTP connection
  const byDomain = new Map<string, typeof smtpTargets>();
  for (const item of smtpTargets) {
    const list = byDomain.get(item.domain) ?? [];
    list.push(item);
    byDomain.set(item.domain, list);
  }

  let smtpBlockedCount = 0;
  const domainEntries = Array.from(byDomain.entries());

  for (let i = 0; i < domainEntries.length; i += 10) {
    const domainSlice = domainEntries.slice(i, i + 10);
    const domainMaps = await Promise.all(
      domainSlice.map(([domain, items]) =>
        verifySmtpBatchForDomain(
          items.map((x) => x.email),
          items[0]!.mx!.mxHosts,
          domain
        )
      )
    );

    domainSlice.forEach(([, items], dIdx) => {
      const smtpMap: Map<string, SmtpMailboxResult> = domainMaps[dIdx]!;
      for (const item of items) {
        const smtp = smtpMap.get(item.email) ?? {
          mailboxStatus: "blocked" as const,
          detail: "SMTP check unavailable",
        };
        const provider = item.mx!.mxProvider;

        if (smtp.mailboxStatus === "verified") {
          results[item.index] = {
            email: item.email,
            status: "active_mx",
            mailboxStatus: "verified",
            reason: smtp.detail,
            provider,
          };
        } else if (smtp.mailboxStatus === "not_found") {
          results[item.index] = {
            email: item.email,
            status: "bounce",
            mailboxStatus: "not_found",
            reason: smtp.detail,
            provider,
          };
        } else if (smtp.mailboxStatus === "catch_all" || smtp.mailboxStatus === "deferred") {
          results[item.index] = {
            email: item.email,
            status: "risky",
            mailboxStatus: smtp.mailboxStatus,
            reason: smtp.detail,
            provider,
          };
        } else {
          smtpBlockedCount++;
          results[item.index] = {
            email: item.email,
            status: "active_mx",
            mailboxStatus: "blocked",
            reason: "Valid MX server (outbound SMTP port 25 blocked by host)",
            provider,
          };
        }
      }
    });
  }

  const smtpProbeBlocked =
    smtpTargets.length > 0 && smtpBlockedCount === smtpTargets.length;

  return NextResponse.json(
    { results, smtpProbeBlocked },
    { headers: { ...rateLimitHeaders(rate), "Cache-Control": "no-store" } }
  );
}
