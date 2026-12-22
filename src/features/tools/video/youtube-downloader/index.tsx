"use client";

import { VideoDownloaderClient } from "@/components/tools/VideoDownloaderClient";

export default function YouTubeDownloaderModule() {
  return (
    <VideoDownloaderClient
      platform="youtube"
      toolName="YouTube Metadata Inspector & Export Guide"
      placeholderUrl="https://www.youtube.com/watch?v=dQw4w9WgXcQ"
      supportedFormatsLabel="Official oEmbed Metadata & YouTube Studio / Takeout Guide"
      helperText="Verify public YouTube video details via YouTube's official oEmbed API and access authorized MP4 export options for your own uploads."
    />
  );
}
