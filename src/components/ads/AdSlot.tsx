"use client";

import { useEffect, useRef } from "react";

export type AdSlotVariant = "leaderboard" | "in-article" | "rectangle";

export interface AdSlotProps {
  /** AdSense ad unit slot ID (only active when NEXT_PUBLIC_ADSENSE_CLIENT_ID is configured) */
  slotId?: string;
  /** Layout variant that reserves fixed height to guarantee CLS = 0 */
  variant?: AdSlotVariant;
  /** Optional accessible label describing the ad placement */
  label?: string;
}

const VARIANT_HEIGHT: Record<AdSlotVariant, string> = {
  leaderboard: "min-h-[90px]",
  "in-article": "min-h-[250px]",
  rectangle: "min-h-[250px]",
};

const ADSENSE_CLIENT_ID = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
const hasValidAdSenseId =
  typeof ADSENSE_CLIENT_ID === "string" &&
  /^ca-pub-\d{10,20}$/.test(ADSENSE_CLIENT_ID);

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

export function AdSlot({
  slotId,
  variant = "leaderboard",
  label = "Advertisement",
}: AdSlotProps) {
  const pushedRef = useRef(false);
  const canRenderLiveAd = hasValidAdSenseId && Boolean(slotId);

  useEffect(() => {
    if (!canRenderLiveAd || pushedRef.current) return;
    pushedRef.current = true;
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
    } catch {
      // Ignore ad-blocker or script-load errors gracefully
    }
  }, [canRenderLiveAd]);

  return (
    <aside
      aria-label={label}
      className="my-8 flex w-full flex-col items-center"
    >
      <span className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-500">
        {label}
      </span>
      <div
        className={`flex w-full items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50/70 ${VARIANT_HEIGHT[variant]}`}
      >
        {canRenderLiveAd ? (
          <ins
            className="adsbygoogle block w-full"
            data-ad-client={ADSENSE_CLIENT_ID}
            data-ad-slot={slotId}
            data-ad-format={variant === "in-article" ? "fluid" : "auto"}
            data-full-width-responsive="true"
          />
        ) : (
          <span className="text-xs text-slate-400">
            Reserved ad space ({variant})
          </span>
        )}
      </div>
    </aside>
  );
}
