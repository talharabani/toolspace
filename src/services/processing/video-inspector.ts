import {
  safeFetchWithRedirects,
  type SupportedVideoPlatform,
} from "@/lib/security/url-validator";
import type { DownloaderInspectionResult, MediaFormatOption } from "@/types/tools";

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function extractMetaContent(html: string, propertyOrName: string): string | undefined {
  const escaped = propertyOrName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = [
    new RegExp(
      `<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']+)["']`,
      "i"
    ),
    new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${escaped}["']`,
      "i"
    ),
  ];

  for (const regex of patterns) {
    const match = html.match(regex);
    if (match?.[1]) {
      return decodeHtmlEntities(match[1].trim());
    }
  }
  return undefined;
}

async function readTextWithLimit(response: Response, maxBytes = 2 * 1024 * 1024): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        break;
      }
      chunks.push(value);
    }
  }

  const combined = new Uint8Array(total > maxBytes ? maxBytes : total);
  let offset = 0;
  for (const chunk of chunks) {
    const slice =
      offset + chunk.byteLength > combined.byteLength
        ? chunk.subarray(0, combined.byteLength - offset)
        : chunk;
    combined.set(slice, offset);
    offset += slice.byteLength;
  }

  return new TextDecoder("utf-8").decode(combined);
}

async function fetchPinterestOembed(url: URL): Promise<{
  title?: string;
  author?: string;
  thumbnailUrl?: string;
} | null> {
  try {
    const oembedUrl = new URL("https://www.pinterest.com/oembed.json");
    oembedUrl.searchParams.set("url", url.toString());
    const res = await fetch(oembedUrl.toString(), {
      signal: AbortSignal.timeout(6000),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      title?: string;
      author_name?: string;
      thumbnail_url?: string;
    };
    return {
      title: data.title,
      author: data.author_name,
      thumbnailUrl: data.thumbnail_url,
    };
  } catch {
    return null;
  }
}

async function inspectPinterest(url: URL): Promise<DownloaderInspectionResult> {
  try {
    const response = await safeFetchWithRedirects(url, ["pinterest.com", "pin.it"], {
      timeoutMs: 8000,
    });

    if (!response.ok) {
      const oembed = await fetchPinterestOembed(url);
      if (oembed) {
        return {
          status: "restricted",
          platform: "pinterest",
          title: oembed.title || "Pinterest Pin",
          author: oembed.author,
          thumbnailUrl: oembed.thumbnailUrl,
          sourceUrl: url.toString(),
          formats: [],
          message:
            "Pin metadata verified via Pinterest oEmbed, but direct MP4 stream inspection was blocked by Pinterest on this request. Use Pinterest directly to save or download your own pins.",
          authorizedAlternatives: [
            {
              title: "Open on Pinterest",
              description: "View or save this pin directly on Pinterest.",
              url: url.toString(),
            },
          ],
        };
      }

      return {
        status: "error",
        platform: "pinterest",
        sourceUrl: url.toString(),
        formats: [],
        message: `Pinterest returned HTTP ${response.status}. The pin may be private, deleted, or temporarily unavailable.`,
      };
    }

    const html = await readTextWithLimit(response);
    const title = extractMetaContent(html, "og:title") || "Pinterest Pin";
    const thumbnailUrl = extractMetaContent(html, "og:image");
    const ogVideo =
      extractMetaContent(html, "og:video:secure_url") ||
      extractMetaContent(html, "og:video");

    // Look for public mp4 URLs on pinimg.com CDN
    const mp4Matches = Array.from(
      html.matchAll(/https:\/\/v\d*\.pinimg\.com\/videos\/[^"'\s\\]+\.mp4/gi)
    ).map((m) => m[0]);

    const candidateUrls = new Set<string>();
    if (ogVideo && ogVideo.includes(".mp4")) {
      candidateUrls.add(ogVideo);
    }
    for (const m of mp4Matches) {
      candidateUrls.add(m);
    }

    const formats: MediaFormatOption[] = Array.from(candidateUrls)
      .slice(0, 4)
      .map((videoUrl, index) => {
        const is720 = videoUrl.includes("720p");
        return {
          id: `pin-mp4-${index}`,
          label: is720 ? "MP4 Video (720p)" : "MP4 Video",
          container: "mp4",
          quality: is720 ? "720p" : "Standard",
          url: `/api/tools/video-download?url=${encodeURIComponent(videoUrl)}`,
          hasAudio: true,
          hasVideo: true,
        };
      });

    if (formats.length > 0) {
      return {
        status: "ready",
        platform: "pinterest",
        title,
        thumbnailUrl,
        sourceUrl: url.toString(),
        formats,
        message:
          "Public MP4 video stream detected. Ensure you own the content or have permission from the creator before saving.",
      };
    }

    return {
      status: "restricted",
      platform: "pinterest",
      title,
      thumbnailUrl,
      sourceUrl: url.toString(),
      formats: [],
      message:
        "No public direct MP4 stream was found on this Pinterest page. It may be an image pin, a private board pin, or a stream delivered in a restricted format.",
      authorizedAlternatives: [
        {
          title: "Save within Pinterest",
          description:
            "Use Pinterest's built-in Save button to bookmark the pin directly to your boards.",
          url: url.toString(),
        },
        {
          title: "Download your own pins",
          description:
            "If this is your own video pin, you can download the original file from your Pinterest Creator Hub or account settings.",
        },
      ],
    };
  } catch (error) {
    return {
      status: "error",
      platform: "pinterest",
      sourceUrl: url.toString(),
      formats: [],
      message:
        error instanceof Error
          ? `Could not inspect this Pinterest URL: ${error.message}`
          : "Could not inspect this Pinterest URL right now.",
    };
  }
}

async function inspectTikTok(url: URL): Promise<DownloaderInspectionResult> {
  const isShortHost =
    url.hostname === "vm.tiktok.com" || url.hostname === "vt.tiktok.com";
  const hasVideoPath = /\/video\/\d+/i.test(url.pathname) || /\/t\/[A-Za-z0-9]+/i.test(url.pathname);
  if (!isShortHost && !hasVideoPath) {
    return {
      status: "error",
      platform: "tiktok",
      sourceUrl: url.toString(),
      formats: [],
      message:
        "Invalid TikTok video URL. Paste a real TikTok video link (e.g. https://www.tiktok.com/@user/video/1234567890).",
    };
  }

  try {
    const oembedUrl = new URL("https://www.tiktok.com/oembed");
    oembedUrl.searchParams.set("url", url.toString());

    const response = await fetch(oembedUrl.toString(), {
      signal: AbortSignal.timeout(7000),
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      return {
        status: "error",
        platform: "tiktok",
        sourceUrl: url.toString(),
        formats: [],
        message:
          "TikTok video not found or unavailable (public oEmbed returned an error). Verify the link points to a real public TikTok video.",
      };
    }

    const data = (await response.json()) as {
      title?: string;
      author_name?: string;
      thumbnail_url?: string;
    };

    return {
      status: "restricted",
      platform: "tiktok",
      title: data.title || "TikTok Video",
      author: data.author_name,
      thumbnailUrl: data.thumbnail_url,
      sourceUrl: url.toString(),
      formats: [],
      message:
        "Public metadata verified via TikTok's official oEmbed API. Direct unauthenticated video file extraction is not permitted by TikTok's platform terms.",
      authorizedAlternatives: [
        {
          title: "Official TikTok Save Video",
          description:
            "Open the video in TikTok and use Share → Save video if the creator has enabled downloads.",
          url: url.toString(),
        },
        {
          title: "Download your own TikTok uploads",
          description:
            "For videos you created, use TikTok's 'Download your data' tool in Account Settings to export original MP4 files.",
        },
      ],
    };
  } catch {
    return {
      status: "error",
      platform: "tiktok",
      sourceUrl: url.toString(),
      formats: [],
      message: "Unable to reach TikTok's oEmbed service. Please try again shortly.",
    };
  }
}

async function inspectInstagram(url: URL): Promise<DownloaderInspectionResult> {
  const isValidMediaPath = /^\/(p|reel|reels|tv)\/[A-Za-z0-9_-]{4,}/i.test(
    url.pathname
  );
  if (!isValidMediaPath) {
    return {
      status: "error",
      platform: "instagram",
      sourceUrl: url.toString(),
      formats: [],
      message:
        "Invalid Instagram media URL. Paste a real Reel or Post link (e.g. https://www.instagram.com/reel/CODE/).",
    };
  }

  return {
    status: "restricted",
    platform: "instagram",
    title: "Instagram Media Link Verified",
    sourceUrl: url.toString(),
    formats: [],
    message:
      "Instagram does not provide unauthenticated public video download endpoints. OmniTools respects Meta's platform terms and does not bypass login or access controls.",
    authorizedAlternatives: [
      {
        title: "Download your own Instagram Reels & Videos",
        description:
          "Open Instagram → Settings → Accounts Center → Your information and permissions → Download your information to export your own videos.",
        url: "https://accountscenter.instagram.com/info_and_permissions/",
      },
      {
        title: "Save inside Instagram",
        description:
          "Use the bookmark icon on public Reels or posts to save them to your Instagram Collections.",
        url: url.toString(),
      },
    ],
  };
}

async function inspectYouTube(url: URL): Promise<DownloaderInspectionResult> {
  try {
    const oembedUrl = new URL("https://www.youtube.com/oembed");
    oembedUrl.searchParams.set("url", url.toString());
    oembedUrl.searchParams.set("format", "json");

    const response = await fetch(oembedUrl.toString(), {
      signal: AbortSignal.timeout(7000),
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      return {
        status: "restricted",
        platform: "youtube",
        sourceUrl: url.toString(),
        formats: [],
        message:
          "YouTube did not return public metadata for this URL. Check that the video is public and the link is valid.",
        authorizedAlternatives: [
          {
            title: "Download your own videos in YouTube Studio",
            description:
              "Sign in to YouTube Studio → Content → select your video → Options (⋮) → Download MP4.",
            url: "https://studio.youtube.com/",
          },
          {
            title: "Archive your channel with Google Takeout",
            description:
              "Export original copies of all videos you have uploaded using Google Takeout.",
            url: "https://takeout.google.com/",
          },
        ],
      };
    }

    const data = (await response.json()) as {
      title?: string;
      author_name?: string;
      thumbnail_url?: string;
    };

    return {
      status: "restricted",
      platform: "youtube",
      title: data.title || "YouTube Video",
      author: data.author_name,
      thumbnailUrl: data.thumbnail_url,
      sourceUrl: url.toString(),
      formats: [],
      message:
        "Video metadata verified via YouTube's official oEmbed API. OmniTools does not bypass YouTube's Terms of Service or stream protections for third-party downloads.",
      authorizedAlternatives: [
        {
          title: "YouTube Studio (For Your Own Videos)",
          description:
            "Creators can download MP4 copies of their own uploads directly from YouTube Studio → Content → Download.",
          url: "https://studio.youtube.com/",
        },
        {
          title: "Google Takeout",
          description:
            "Download original video files from your own Google/YouTube account archive.",
          url: "https://takeout.google.com/",
        },
        {
          title: "YouTube Offline Saving",
          description:
            "Use the official YouTube app's Download button where available (or with YouTube Premium) for authorized offline viewing.",
          url: url.toString(),
        },
      ],
    };
  } catch {
    return {
      status: "error",
      platform: "youtube",
      sourceUrl: url.toString(),
      formats: [],
      message: "Unable to reach YouTube's oEmbed service. Please try again shortly.",
    };
  }
}

export async function inspectVideoUrl(
  platform: SupportedVideoPlatform,
  validatedUrl: URL
): Promise<DownloaderInspectionResult> {
  switch (platform) {
    case "pinterest":
      return inspectPinterest(validatedUrl);
    case "tiktok":
      return inspectTikTok(validatedUrl);
    case "instagram":
      return inspectInstagram(validatedUrl);
    case "youtube":
      return inspectYouTube(validatedUrl);
  }
}
