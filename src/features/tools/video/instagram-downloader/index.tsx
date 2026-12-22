"use client";

import { VideoDownloaderClient } from "@/components/tools/VideoDownloaderClient";

export default function InstagramDownloaderModule() {
  return (
    <VideoDownloaderClient
      platform="instagram"
      toolName="Instagram Video Downloader"
      placeholderUrl="https://www.instagram.com/reel/CxExample123/"
      supportedFormatsLabel="Link check & Meta-authorized export"
      helperText="Enter an Instagram Reel or video post URL to validate the link and view Meta-authorized export steps for your own videos."
    />
  );
}
