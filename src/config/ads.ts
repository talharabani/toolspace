export type AdPlacementId =
  | "below-tool"
  | "in-content"
  | "sidebar"
  | "lower-page";

export interface AdSlotConfig {
  id: AdPlacementId;
  label: string;
  minHeightPx: number;
  maxWidthPx?: number;
  slotEnvKey: string;
}

const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim() || "";
const explicitlyEnabled = process.env.NEXT_PUBLIC_ADSENSE_ENABLED === "true";

export const adsConfig = {
  enabled: explicitlyEnabled && clientId.length > 0,
  clientId,
  adsTxtContent:
    explicitlyEnabled && clientId
      ? `google.com, ${clientId.replace(/^ca-/, "")}, DIRECT, f08c47fec0942fa0\n`
      : "# Google AdSense is not yet configured for this environment.\n",
  placements: {
    "below-tool": {
      id: "below-tool",
      label: "Advertisement",
      minHeightPx: 90,
      maxWidthPx: 728,
      slotEnvKey: "NEXT_PUBLIC_ADSENSE_SLOT_BELOW_TOOL",
    },
    "in-content": {
      id: "in-content",
      label: "Advertisement",
      minHeightPx: 250,
      maxWidthPx: 728,
      slotEnvKey: "NEXT_PUBLIC_ADSENSE_SLOT_IN_CONTENT",
    },
    sidebar: {
      id: "sidebar",
      label: "Advertisement",
      minHeightPx: 250,
      maxWidthPx: 300,
      slotEnvKey: "NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR",
    },
    "lower-page": {
      id: "lower-page",
      label: "Advertisement",
      minHeightPx: 90,
      maxWidthPx: 728,
      slotEnvKey: "NEXT_PUBLIC_ADSENSE_SLOT_LOWER_PAGE",
    },
  } satisfies Record<AdPlacementId, AdSlotConfig>,
} as const;
