"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";

export interface ShareEstimateButtonProps {
  /** Validated key-value parameters to encode into the shareable URL */
  params: Record<string, string | number | boolean>;
  label?: string;
}

export function ShareEstimateButton({
  params,
  label = "Copy Shareable Estimate Link",
}: ShareEstimateButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  const handleCopy = async () => {
    try {
      const searchParams = new URLSearchParams();
      for (const [key, value] of Object.entries(params)) {
        searchParams.set(key, String(value));
      }
      const query = searchParams.toString();
      const safeUrl = `${window.location.origin}${window.location.pathname}${
        query ? `?${query}` : ""
      }`;

      await navigator.clipboard.writeText(safeUrl);
      setStatus("copied");
      window.setTimeout(() => setStatus("idle"), 2500);
    } catch {
      setStatus("error");
      window.setTimeout(() => setStatus("idle"), 2500);
    }
  };

  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 sm:py-2.5"
      >
        {status === "copied" ? (
          <>
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            Shareable Link Copied
          </>
        ) : (
          <>
            <Link2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {label}
          </>
        )}
      </button>
      <p role="status" aria-live="polite" className="sr-only">
        {status === "copied"
          ? "Estimate link copied to clipboard."
          : status === "error"
            ? "Could not copy link automatically."
            : ""}
      </p>
    </div>
  );
}
