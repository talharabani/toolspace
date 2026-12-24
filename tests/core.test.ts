import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  validatePlatformUrl,
  validateMediaCdnUrl,
  isPrivateOrReservedIp,
  resolveAndValidatePublicHost,
} from "../src/lib/security/url-validator";
import { checkRateLimit, getClientIp } from "../src/lib/security/rate-limiter";
import { toolsRegistry, validateToolRegistry } from "../src/config/tools.registry";
import { searchTools, getSearchableTools } from "../src/lib/utilities/search";
import { humanizeText, paraphraseText } from "../src/lib/utilities/text-rewriter";
import { detectLocaleFromHeaders } from "../src/config/i18n";

describe("Tool Registry", () => {
  it("validates all registered tools without collisions", () => {
    assert.doesNotThrow(() => validateToolRegistry(toolsRegistry));
    assert.equal(toolsRegistry.length, 152);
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
