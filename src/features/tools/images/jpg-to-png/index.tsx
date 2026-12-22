"use client";

import { ImageFormatConverterClient } from "@/components/tools/ImageFormatConverterClient";

export default function JpgToPngModule() {
  return (
    <ImageFormatConverterClient
      acceptMime="image/jpeg,image/jpg"
      sourceLabel="JPG"
      targetMime="image/png"
      targetExt="png"
    />
  );
}
