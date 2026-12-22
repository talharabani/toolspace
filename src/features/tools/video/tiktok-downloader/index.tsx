"use client";

import { VideoDownloaderClient } from "@/components/tools/VideoDownloaderClient";

export default function TikTokDownloaderModule() {
  return (
    <VideoDownloaderClient
      platform="tiktok"
      toolName="TikTok Metadata Inspector & Export Guide"
      placeholderUrl="https://www.tiktok.com/@username/video/7123456789012345678"
      supportedFormatsLabel="Official oEmbed Metadata & Authorized Save Guide"
      helperText="Verify public TikTok video metadata via TikTok's official oEmbed API and view authorized ways to save or export your own videos."
    />
  );
}
