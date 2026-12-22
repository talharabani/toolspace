import { adsConfig, type AdPlacementId } from "@/config/ads";

interface AdSlotProps {
  placement: AdPlacementId;
  className?: string;
}

/**
 * Centralized advertisement container.
 * Remains completely hidden until Google AdSense is explicitly enabled
 * and configured with a valid publisher client ID.
 * When active, reserves minimum dimensions to prevent layout shift (CLS).
 */
export function AdSlot({ placement, className = "" }: AdSlotProps) {
  if (!adsConfig.enabled) {
    return null;
  }

  const slot = adsConfig.placements[placement];

  return (
    <aside
      aria-label={slot.label}
      data-ad-placement={placement}
      style={{
        minHeight: `${slot.minHeightPx}px`,
        maxWidth: slot.maxWidthPx ? `${slot.maxWidthPx}px` : undefined,
      }}
      className={`mx-auto w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-2 text-center ${className}`}
    >
      <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
        {slot.label}
      </p>
      {/* Publisher ad unit mounts here when NEXT_PUBLIC_ADSENSE_ENABLED=true */}
    </aside>
  );
}
