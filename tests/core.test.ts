import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  validatePlatformUrl,
  validateMediaCdnUrl,
  isPrivateOrReservedIp,
  resolveAndValidatePublicHost,
  safeFetchWithRedirects,
} from "../src/lib/security/url-validator";
import { parseJsonBody } from "../src/lib/security/request-guard";
import {
  encryptToken,
  decryptToken,
  verifyMetaWebhookSignature,
} from "../src/lib/security/token-crypto";
import { buildReelImprovementReport } from "../src/lib/utilities/reel-report";
import {
  buildFallbackPrompt,
  checkPromptSafety,
  detectPromptCategory,
} from "../src/lib/utilities/promptcraft";
import { proxy } from "../src/proxy";
import { NextRequest } from "next/server";
import { checkRateLimit, getClientIp } from "../src/lib/security/rate-limiter";
import { toolsRegistry, validateToolRegistry } from "../src/config/tools.registry";
import { searchTools, getSearchableTools } from "../src/lib/utilities/search";
import { humanizeText, paraphraseText } from "../src/lib/utilities/text-rewriter";
import { detectLocaleFromHeaders } from "../src/config/i18n";

describe("Tool Registry", () => {
  it("validates all registered tools without collisions", () => {
    assert.doesNotThrow(() => validateToolRegistry(toolsRegistry));
    assert.equal(toolsRegistry.length, 164);
  });
});

describe("URL & SSRF Validator", () => {
  it("accepts valid platform URLs", () => {
    const pin = validatePlatformUrl("https://www.pinterest.com/pin/123456/", "pinterest");
    assert.equal(pin.valid, true);

    const yt = validatePlatformUrl("https://youtu.be/dQw4w9WgXcQ", "youtube");
    assert.equal(yt.valid, true);
  });

  it("blocks private IPs, localhost, and embedded credentials", () => {
    const localhost = validatePlatformUrl("http://localhost:3000/pin/1", "pinterest");
    assert.equal(localhost.valid, false);

    const privateIp = validatePlatformUrl("http://192.168.1.1/test", "youtube");
    assert.equal(privateIp.valid, false);

    const creds = validatePlatformUrl("https://user:pass@youtube.com/watch?v=1", "youtube");
    assert.equal(creds.valid, false);
  });

  it("rejects mismatched platform domains", () => {
    const wrong = validatePlatformUrl("https://www.youtube.com/watch?v=1", "tiktok");
    assert.equal(wrong.valid, false);
  });

  it("validates media CDN allowlist", () => {
    const ok = validateMediaCdnUrl("https://v1.pinimg.com/videos/mc/720p/test.mp4");
    assert.equal(ok.valid, true);

    const bad = validateMediaCdnUrl("https://evil.example.com/test.mp4");
    assert.equal(bad.valid, false);
  });
});

describe("Global Search", () => {
  const items = getSearchableTools();

  it("matches exact names, aliases, and partial queries", () => {
    const res1 = searchTools(items, "download my pinterest video");
    assert.equal(res1[0]?.slug, "pinterest-video-downloader");

    const res2 = searchTools(items, "ig reel");
    assert.equal(res2[0]?.slug, "instagram-video-downloader");

    const empty = searchTools(items, "nonexistent-tool-xyz");
    assert.equal(empty.length, 0);
  });
});

describe("Rate Limiter", () => {
  it("enforces request limits per identifier", () => {
    const key = `test-client-${Date.now()}`;
    const r1 = checkRateLimit(key, 2, 60_000);
    const r2 = checkRateLimit(key, 2, 60_000);
    const r3 = checkRateLimit(key, 2, 60_000);

    assert.equal(r1.allowed, true);
    assert.equal(r2.allowed, true);
    assert.equal(r3.allowed, false);
  });
});

describe("Text Rewriter (Humanizer & Paraphraser)", () => {
  it("humanizes repetitive AI phrases cleanly", () => {
    const out = humanizeText(
      "In today's fast-paced world, it is important to note that we must delve into this topic.",
      "natural"
    );
    assert.equal(out.includes("delve into"), false);
    assert.equal(out.includes("explore"), true);
  });

  it("paraphrases text according to selected mode", () => {
    const out = paraphraseText("This is an important step; however, we must improve it.", "simple");
    assert.equal(out.includes("major"), true);
    assert.equal(out.includes("boost"), true);
  });
});

describe("Production Security Hardening", () => {
  it("blocks private, loopback, CGNAT, and IPv4-mapped IPv6 addresses", async () => {
    assert.equal(isPrivateOrReservedIp("127.0.0.1"), true);
    assert.equal(isPrivateOrReservedIp("10.0.0.1"), true);
    assert.equal(isPrivateOrReservedIp("169.254.169.254"), true);
    assert.equal(isPrivateOrReservedIp("100.64.0.1"), true);
    assert.equal(isPrivateOrReservedIp("::ffff:127.0.0.1"), true);
    assert.equal(isPrivateOrReservedIp("::ffff:169.254.169.254"), true);
    assert.equal(isPrivateOrReservedIp("8.8.8.8"), false);

    const localHostCheck = await resolveAndValidatePublicHost("localhost");
    assert.equal(localHostCheck.ok, false);
  });

  it("sanitizes client IP headers against injection", () => {
    const cleanReq = new Request("http://localhost:3000/api/health", {
      headers: { "x-forwarded-for": "203.0.113.5, 10.0.0.1" },
    });
    assert.equal(getClientIp(cleanReq), "203.0.113.5");

    const spoofedReq = new Request("http://localhost:3000/api/health", {
      headers: { "x-forwarded-for": "invalid-header<script>" },
    });
    assert.equal(getClientIp(spoofedReq), "127.0.0.1");

    const vercelReq = new Request("http://localhost:3000/api/health", {
      headers: {
        "x-forwarded-for": "198.51.100.99",
        "x-vercel-forwarded-for": "203.0.113.77",
      },
    });
    assert.equal(getClientIp(vercelReq), "203.0.113.77");
  });
});

describe("Multi-Language Geo & Header Detection", () => {
  it("maps GeoIP countries and Accept-Language headers to supported locales", () => {
    assert.equal(detectLocaleFromHeaders("ES", "en-US"), "es");
    assert.equal(detectLocaleFromHeaders("DE", "en-US"), "de");
    assert.equal(detectLocaleFromHeaders("NO", "en-US"), "no");
    assert.equal(detectLocaleFromHeaders("CN", "en-US"), "zh");
    assert.equal(detectLocaleFromHeaders("PK", "en-US"), "ur");
    assert.equal(detectLocaleFromHeaders(null, "nb-NO,nb;q=0.9,en;q=0.8"), "no");
    assert.equal(detectLocaleFromHeaders(null, "es-ES,es;q=0.9"), "es");
    assert.equal(detectLocaleFromHeaders(null, null), "en");
  });
});

describe("OWASP ASVS Security Controls", () => {
  it("enforces payload size limits and JSON validation in parseJsonBody", async () => {
    const oversized = new Request("http://localhost:3000/api/tools/ui-translate", {
      method: "POST",
      body: JSON.stringify({ data: "x".repeat(500) }),
    });
    const resOversized = await parseJsonBody(oversized, 100);
    assert.equal(resOversized.ok, false);
    if (!resOversized.ok) assert.equal(resOversized.response.status, 413);

    const invalidJson = new Request("http://localhost:3000/api/tools/ui-translate", {
      method: "POST",
      body: "{bad-json",
    });
    const resInvalid = await parseJsonBody(invalidJson, 1024);
    assert.equal(resInvalid.ok, false);
    if (!resInvalid.ok) assert.equal(resInvalid.response.status, 400);
  });

  it("blocks disallowed domains in safeFetchWithRedirects before any network call", async () => {
    await assert.rejects(
      () =>
        safeFetchWithRedirects(new URL("https://169.254.169.254/latest/meta-data"), [
          "pinterest.com",
        ]),
      /outside the allowed domain list/i
    );
  });

  it("blocks cross-site API POSTs and sets CORP header in proxy", () => {
    const crossSitePost = new NextRequest("http://localhost:3000/api/tools/ui-translate", {
      method: "POST",
      headers: { "sec-fetch-site": "cross-site" },
    });
    const csrfRes = proxy(crossSitePost);
    assert.equal(csrfRes.status, 403);

    const sameOriginGet = new NextRequest("http://localhost:3000/api/health", {
      method: "GET",
    });
    const okRes = proxy(sameOriginGet);
    assert.equal(okRes.headers.get("Cross-Origin-Resource-Policy"), "same-origin");
  });
});

describe("Reel Analyzer & Auto DM Security + Report", () => {
  it("encrypts and decrypts OAuth tokens via AES-256-GCM and verifies Meta HMAC signatures", () => {
    process.env.TOKEN_ENCRYPTION_KEY = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
    const encrypted = encryptToken("secret-ig-token-123");
    assert.equal(encrypted.startsWith("v1:"), true);
    assert.equal(decryptToken(encrypted), "secret-ig-token-123");

    const body = JSON.stringify({ object: "instagram" });
    const cryptoNode = require("node:crypto") as typeof import("node:crypto");
    const sig =
      "sha256=" +
      cryptoNode.createHmac("sha256", "app-secret").update(body).digest("hex");
    assert.equal(verifyMetaWebhookSignature(body, sig, "app-secret"), true);
    assert.equal(verifyMetaWebhookSignature(body, "sha256=bad", "app-secret"), false);
  });

  it("computes reel rates and refuses to judge retention when watch time is missing", () => {
    const report = buildReelImprovementReport(
      {
        id: "r1",
        platform: "instagram",
        views: 10000,
        likes: 500,
        comments: 20,
        shares: 20,
        reach: 9500,
        saves: 100,
        avgWatchTimeSec: null,
        durationSec: null,
      },
      []
    );
    assert.equal(report.rates.engagementRate.valuePct, 6.4);
    assert.equal(report.rates.shareRate.valuePct, 0.2);
    assert.equal(report.rates.saveRate.valuePct, 1);
    const retention = report.findings.find((f) => f.area === "Retention");
    assert.equal(retention?.status, "insufficient_data");
  });
});

describe("PromptCraft Multilingual Detection, Safety & Templates (10 Requests)", () => {
  it("handles 10 mixed Urdu/Roman Urdu/Hindi/English requests accurately and enforces safety", () => {
    const mixedRequests: Array<{ text: string; expectedCat: string; photo: boolean }> = [
      { text: "mujhe doctor bana do hospital mein", expectedCat: "outfit-role", photo: true },
      { text: "passport size photo white background", expectedCat: "photo", photo: true },
      { text: "پاسپورٹ سائز تصویر بنا دیں", expectedCat: "photo", photo: true },
      { text: "sherwani pehna kar wedding portrait banao", expectedCat: "outfit-role", photo: true },
      { text: "youtube thumbnail tech review ke liye", expectedCat: "social", photo: false },
      { text: "brand logo for coffee shop minimalist", expectedCat: "design", photo: false },
      { text: "Lahore chai dhaba cinematic scene", expectedCat: "scenes", photo: false },
      { text: "10 second product ad reel video", expectedCat: "video", photo: false },
      { text: "मुझे पायलट बना दो कॉकपिट में", expectedCat: "outfit-role", photo: true },
      { text: "astronaut floating near Saturn rings", expectedCat: "custom", photo: false },
    ];

    assert.equal(mixedRequests.length, 10);

    for (const item of mixedRequests) {
      assert.equal(checkPromptSafety(item.text).safe, true);
      const cat = detectPromptCategory(item.text);
      assert.equal(cat, item.expectedCat);

      const out = buildFallbackPrompt(item.text, {
        category: cat,
        usesOwnPhoto: item.photo,
        aspectRatio: cat === "video" ? "9:16" : "3:4",
        style: "photorealistic",
        background: "",
        lighting: "soft natural daylight",
        colors: "",
        textOnImage: "",
        textLanguage: "English",
      });
      assert.equal(out.prompt.includes("Aspect Ratio:"), true);
      if (item.photo) {
        assert.equal(out.prompt.includes("Keep the exact same face"), true);
      }
      if (cat === "video") {
        assert.equal(out.prompt.includes("Camera Movement:"), true);
        assert.equal(out.prompt.includes("Audio:"), true);
      }
    }

    // Safety blocks: sexual content and fake IDs
    assert.equal(checkPromptSafety("fake cnic and forged passport template").safe, false);
    assert.equal(checkPromptSafety("nude photo of real celebrity").safe, false);
  });
});

describe("Visitor Profile & Leaderboard", () => {
  it("computes tiers, sanitizes handles, and ranks visitors by tool usage", async () => {
    const {
      computeVisitorTier,
      sanitizeDisplayName,
      recordVisitorToolUse,
      updateVisitorDisplayName,
      getVisitorDashboard,
    } = await import("../src/lib/db/visitor-leaderboard");

    assert.equal(computeVisitorTier(0).name, "Explorer");
    assert.equal(computeVisitorTier(5).name, "Builder");
    assert.equal(computeVisitorTier(15).name, "Creator");
    assert.equal(computeVisitorTier(35).name, "Pro Creator");
    assert.equal(computeVisitorTier(75).name, "Omni Master");
    assert.equal(sanitizeDisplayName("  <script>Ali Khan  "), "scriptAli Khan");

    const prevDbUrl = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;
    try {
      const u1 = "aaaaaaaaaaaaaaaaaaaaaaaaaaaa1111";
      const u2 = "bbbbbbbbbbbbbbbbbbbbbbbbbbbb2222";
      await recordVisitorToolUse(u1, "image-compressor");
      await recordVisitorToolUse(u2, "image-compressor");
      await recordVisitorToolUse(u2, "compress-pdf");
      await updateVisitorDisplayName(u2, "Top Builder");

      const dash2 = await getVisitorDashboard(u2, 10);
      assert.equal(dash2.profile.displayName, "Top Builder");
      assert.equal(dash2.profile.totalUses, 2);
      assert.equal(dash2.profile.uniqueTools, 2);
      assert.equal(dash2.profile.rank <= dash2.profile.totalVisitors, true);
      assert.equal(dash2.leaderboard.some((entry) => entry.isCurrentUser), true);
    } finally {
      if (prevDbUrl !== undefined) {
        process.env.DATABASE_URL = prevDbUrl;
      }
    }
  });
});

describe("Tool Module Loader Integrity", () => {
  it("maps every registered tool componentKey to an existing module file", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const { getPublishedTools } = await import("../src/config/tools.registry");
    const loaderSrc = fs.readFileSync(
      path.join(process.cwd(), "src/features/tools/ToolModuleLoader.tsx"),
      "utf8"
    );

    const tools = getPublishedTools();
    assert.equal(tools.length >= 156, true);
    for (const tool of tools) {
      const hasKey =
        loaderSrc.includes(`"${tool.componentKey}"`) ||
        loaderSrc.includes(`${tool.componentKey}:`);
      assert.equal(hasKey, true, `Missing loader key for ${tool.componentKey}`);
    }
  });
});

describe("Email Mailbox Verification Helpers", () => {
  it("validates Gmail local-part rules and interprets SMTP RCPT TO replies", async () => {
    const { validateProviderLocalPart, interpretSmtpReply } = await import(
      "../src/lib/utilities/smtp-verify"
    );

    assert.equal(validateProviderLocalPart("valid.user99", "gmail.com"), null);
    assert.notEqual(validateProviderLocalPart("abc", "gmail.com"), null);
    assert.notEqual(validateProviderLocalPart("bad..dots", "gmail.com"), null);
    assert.notEqual(validateProviderLocalPart(".leading", "gmail.com"), null);

    assert.equal(interpretSmtpReply(250, "250 2.1.5 OK").mailboxStatus, "verified");
    assert.equal(
      interpretSmtpReply(550, "550 5.1.1 The email account does not exist").mailboxStatus,
      "not_found"
    );
    assert.equal(interpretSmtpReply(450, "450 4.2.1 Try again later").mailboxStatus, "deferred");
  });
});

describe("English Speaking & Pronunciation Scorer", () => {
  it("scores exact speech high and detects mispronounced or missed words", async () => {
    const { scorePronunciation, pickRandomParagraph } = await import(
      "../src/lib/tools/pronunciation-scorer"
    );

    const p1 = pickRandomParagraph("all");
    const p2 = pickRandomParagraph("all", p1.id);
    assert.notEqual(p1.id, p2.id);

    const target = "Thirty thoughtful travelers gathered together on Thursday evening";
    const perfect = scorePronunciation({
      targetText: target,
      spokenText: target,
      durationSeconds: 3.5,
      avgLogProb: -0.1,
    });
    assert.equal(perfect.overallScore >= 90, true);
    assert.equal(perfect.matchedCount, 8);
    assert.equal(perfect.missedCount, 0);

    const accented = scorePronunciation({
      targetText: target,
      spokenText: "Tirty toughtful travelers gathered on Tursday",
      durationSeconds: 4.0,
      avgLogProb: -0.35,
    });
    assert.equal(accented.overallScore < perfect.overallScore, true);
    assert.equal(accented.accentShiftCount > 0, true);
    assert.equal(accented.missedCount > 0, true);

    const silentOrUnmatched = scorePronunciation({
      targetText: target,
      spokenText: "Thank you",
      durationSeconds: 0.6,
      avgLogProb: -0.3,
    });
    assert.equal(silentOrUnmatched.overallScore, 0);
    assert.equal(silentOrUnmatched.pronunciationScore, 0);
    assert.equal(silentOrUnmatched.accentClarityScore, 0);
    assert.equal(silentOrUnmatched.fluencyScore, 0);
  });
});
