"use client";

import { LiveSocialCounterShared } from "@/features/tools/utilities/live-social-counter/LiveSocialCounterShared";

export default function LiveInstagramFollowerCounterModule() {
  return (
    <LiveSocialCounterShared
      platform="instagram"
      placeholder="Enter Instagram @username or profile URL (e.g. @instagram)..."
      examples={["@instagram", "@cristiano", "@natgeo"]}
      accentTitle="Live Instagram Follower Counter"
    />
  );
}
