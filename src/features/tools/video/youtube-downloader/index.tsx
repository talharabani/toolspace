"use client";

import { VideoDownloaderClient } from "@/components/tools/VideoDownloaderClient";

export default function YouTubeDownloaderModule() {
  return (
    <VideoDownloaderClient
      platform="youtube"
      toolName="YouTube Video Downloader"
      placeholderUrl="https://www.youtube.com/watch?v=dQw4w9WgXcQ"
      supportedFormatsLabel="Official oEmbed & YouTube Studio options"
      helperText="Enter a YouTube watch, Shorts, or youtu.be URL to inspect verified metadata and access YouTube-authorized saving workflows."
    />
  );
}
