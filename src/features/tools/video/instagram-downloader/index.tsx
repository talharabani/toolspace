"use client";

import { VideoDownloaderClient } from "@/components/tools/VideoDownloaderClient";

export default function InstagramDownloaderModule() {
  return (
    <VideoDownloaderClient
      platform="instagram"
      toolName="Instagram Link Inspector & Export Guide"
      placeholderUrl="https://www.instagram.com/reel/example/"
      supportedFormatsLabel="Authorized Account Export (No Unauthenticated Scraping)"
      helperText="Instagram blocks unauthenticated third-party downloads. Paste a link to verify its format and access official Meta export options for your own Reels and posts."
    />
  );
}
