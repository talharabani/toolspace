"use client";

import { LiveSocialCounterShared } from "@/features/tools/utilities/live-social-counter/LiveSocialCounterShared";

export default function LiveTikTokFollowerCounterModule() {
  return (
    <LiveSocialCounterShared
      platform="tiktok"
      placeholder="Enter TikTok @username or profile URL (e.g. @khaby.lame)..."
      examples={["@khaby.lame", "@charlidamelio", "@bellapoarch"]}
      accentTitle="Live TikTok Follower Counter"
    />
  );
}
