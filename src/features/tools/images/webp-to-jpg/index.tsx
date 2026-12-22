"use client";

import { ImageFormatConverterClient } from "@/components/tools/ImageFormatConverterClient";

export default function WebpToJpgModule() {
  return (
    <ImageFormatConverterClient
      acceptMime="image/webp"
      sourceLabel="WebP"
      targetMime="image/jpeg"
      targetExt="jpg"
      allowQuality
      allowBgFill
    />
  );
}
