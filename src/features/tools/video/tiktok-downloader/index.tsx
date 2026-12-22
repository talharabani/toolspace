"use client";

import { VideoDownloaderClient } from "@/components/tools/VideoDownloaderClient";

export default function TikTokDownloaderModule() {
  return (
    <VideoDownloaderClient
      platform="tiktok"
      toolName="TikTok Video Downloader"
      placeholderUrl="https://www.tiktok.com/@creator/video/7123456789012345678"
      supportedFormatsLabel="Official oEmbed metadata & authorized save"
      helperText="Enter a public TikTok video URL to verify metadata via TikTok's official oEmbed API and access authorized saving options."
    />
  );
}
