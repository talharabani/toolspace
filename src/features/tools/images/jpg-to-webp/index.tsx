"use client";

import { ImageFormatConverterClient } from "@/components/tools/ImageFormatConverterClient";

export default function JpgToWebpModule() {
  return (
    <ImageFormatConverterClient
      acceptMime="image/jpeg,image/jpg"
      sourceLabel="JPG"
      targetMime="image/webp"
      targetExt="webp"
      allowQuality
    />
  );
}
