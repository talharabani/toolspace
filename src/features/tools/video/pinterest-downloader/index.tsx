"use client";

import { VideoDownloaderClient } from "@/components/tools/VideoDownloaderClient";

export default function PinterestDownloaderModule() {
  return (
    <VideoDownloaderClient
      platform="pinterest"
      toolName="Pinterest Video Downloader"
      placeholderUrl="https://www.pinterest.com/pin/123456789012345678/"
      supportedFormatsLabel="Public MP4 video pins"
      helperText="Enter a public Pinterest pin or pin.it URL to check for an authorized MP4 video stream."
    />
  );
}
