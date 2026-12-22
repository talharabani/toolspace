import { adsConfig } from "@/config/ads";

export async function GET() {
  return new Response(adsConfig.adsTxtContent, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
