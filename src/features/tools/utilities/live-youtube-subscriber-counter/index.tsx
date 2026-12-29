"use client";

import { LiveSocialCounterShared } from "@/features/tools/utilities/live-social-counter/LiveSocialCounterShared";

export default function LiveYouTubeSubscriberCounterModule() {
  return (
    <LiveSocialCounterShared
      platform="youtube"
      placeholder="Enter YouTube @handle or channel URL (e.g. @MrBeast)..."
      examples={["@MrBeast", "@TSeries", "@MKBHD"]}
      accentTitle="Live YouTube Subscriber Counter"
    />
  );
}
