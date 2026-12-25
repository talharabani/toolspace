import dns from "node:dns/promises";
import net from "node:net";

export type SupportedVideoPlatform =
  | "pinterest"
  | "tiktok"
  | "instagram"
  | "youtube";

const PLATFORM_HOST_RULES: Record<SupportedVideoPlatform, string[]> = {
  pinterest: ["pinterest.com", "pin.it"],
  tiktok: ["tiktok.com", "vm.tiktok.com", "vt.tiktok.com"],
  instagram: ["instagram.com", "instagr.am"],
  youtube: ["youtube.com", "youtu.be", "youtube-nocookie.com"],
};

const ALLOWED_MEDIA_CDN_HOSTS = ["pinimg.com"];

export function isPrivateOrReservedIp(rawIp: string): boolean {
  const ip = rawIp.replace(/^\[|\]$/g, "").split("%")[0].toLowerCase();

  if (net.isIPv4(ip)) {
    const parts = ip.split(".").map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    if (a >= 224) return true; // Multicast / reserved
    return false;
  }

  if (net.isIPv6(ip)) {
    if (ip.startsWith("::ffff:")) {
      const mappedV4 = ip.slice(7);
      if (net.isIPv4(mappedV4)) {
        return isPrivateOrReservedIp(mappedV4);
      }
    }
    if (
      ip === "::1" ||
      ip === "::" ||
      ip.startsWith("fe80:") ||
      ip.startsWith("fc") ||
      ip.startsWith("fd") ||
      ip.startsWith("ff")
    ) {
      return true;
    }
    return false;
  }

  return false;
}

export async function resolveAndValidatePublicHost(
  hostname: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const cleanHost = hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (
    !cleanHost ||
    cleanHost === "localhost" ||
    cleanHost.endsWith(".local") ||
    cleanHost.endsWith(".internal") ||
    cleanHost.endsWith(".localhost")
  ) {
    return { ok: false, error: "Private or local hostnames are not permitted." };
  }

  if (net.isIP(cleanHost) !== 0) {
    if (isPrivateOrReservedIp(cleanHost)) {
      return { ok: false, error: "Private or reserved IP addresses are not permitted." };
    }
    return { ok: true };
  }

  try {
    const records = await dns.lookup(cleanHost, { all: true });
    if (!records || records.length === 0) {
      return { ok: false, error: "Hostname could not be resolved." };
    }
    for (const record of records) {
      if (isPrivateOrReservedIp(record.address)) {
        return {
          ok: false,
          error: "Target hostname resolves to a private or reserved IP address.",
        };
      }
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Target hostname could not be resolved." };
  }
}

export function matchesAllowedDomain(
  hostname: string,
  allowedBaseDomains: string[]
): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  if (!host || host === "localhost" || net.isIP(host) !== 0) {
    return false;
  }

  return allowedBaseDomains.some(
    (domain) => host === domain || host.endsWith(`.${domain}`)
  );
}

export function validatePlatformUrl(
  rawUrl: string,
  platform: SupportedVideoPlatform
): { valid: true; url: URL } | { valid: false; error: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048) {
    return { valid: false, error: "Please enter a valid URL under 2,048 characters." };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error: "The entered text is not a valid URL. Include https:// at the beginning.",
    };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return {
      valid: false,
      error: "Only http and https URLs are supported.",
    };
  }

  if (parsed.username || parsed.password) {
    return {
      valid: false,
      error: "URLs containing embedded credentials are not permitted.",
    };
  }

  if (isPrivateOrReservedIp(parsed.hostname)) {
    return {
      valid: false,
      error: "Private or local network addresses are not permitted.",
    };
  }

  const allowedDomains = PLATFORM_HOST_RULES[platform];
  if (!matchesAllowedDomain(parsed.hostname, allowedDomains)) {
    const label = platform.charAt(0).toUpperCase() + platform.slice(1);
    return {
      valid: false,
      error: `Please enter a valid ${label} URL (for example, ${allowedDomains[0]}).`,
    };
  }

  // Upgrade http to https for external platform requests
  parsed.protocol = "https:";
  return { valid: true, url: parsed };
}

export function validateMediaCdnUrl(
  rawUrl: string
): { valid: true; url: URL } | { valid: false; error: string } {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { valid: false, error: "Invalid media URL." };
  }

  if (parsed.protocol !== "https:") {
    return { valid: false, error: "Only HTTPS media URLs are supported." };
  }

  if (parsed.username || parsed.password || isPrivateOrReservedIp(parsed.hostname)) {
    return { valid: false, error: "Disallowed media host." };
  }

  if (!matchesAllowedDomain(parsed.hostname, ALLOWED_MEDIA_CDN_HOSTS)) {
    return { valid: false, error: "Media host is not in the authorized CDN allowlist." };
  }

  return { valid: true, url: parsed };
}

export async function safeFetchWithRedirects(
  initialUrl: URL,
  allowedDomains: string[],
  options: {
    timeoutMs?: number;
    maxRedirects?: number;
    headers?: Record<string, string>;
  } = {}
): Promise<Response> {
  const timeoutMs = options.timeoutMs ?? 8000;
  const maxRedirects = options.maxRedirects ?? 4;

  let currentUrl = initialUrl;

  for (let hop = 0; hop <= maxRedirects; hop++) {
    if (!matchesAllowedDomain(currentUrl.hostname, allowedDomains)) {
      throw new Error("Redirect target is outside the allowed domain list.");
    }

    const hostCheck = await resolveAndValidatePublicHost(currentUrl.hostname);
    if (!hostCheck.ok) {
      throw new Error(hostCheck.error);
    }

    const response = await fetch(currentUrl.toString(), {
      method: "GET",
      redirect: "manual",
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; OmniToolsInspector/1.0; +https://toolspace.org)",
        Accept: "text/html,application/json;q=0.9,*/*;q=0.8",
        ...options.headers,
      },
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) {
        throw new Error("Received redirect without location header.");
      }
      const nextUrl = new URL(location, currentUrl);
      if (nextUrl.protocol !== "https:" && nextUrl.protocol !== "http:") {
        throw new Error("Unsupported redirect protocol.");
      }
      nextUrl.protocol = "https:";
      currentUrl = nextUrl;
      continue;
    }

    return response;
  }

  throw new Error("Too many redirects while inspecting the URL.");
}
