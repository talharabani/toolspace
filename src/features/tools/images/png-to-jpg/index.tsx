"use client";

import { ImageFormatConverterClient } from "@/components/tools/ImageFormatConverterClient";

export default function PngToJpgModule() {
  return (
    <ImageFormatConverterClient
      acceptMime="image/png"
      sourceLabel="PNG"
      targetMime="image/jpeg"
      targetExt="jpg"
      allowQuality
      allowBgFill
    />
  );
}
