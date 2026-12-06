"use client";

import { useEffect, useRef } from "react";

/**
 * Syncs validated calculator state to the browser URL via window.history.replaceState
 * with a 250ms debounce so dragging sliders never triggers Next.js router navigations
 * or pollutes browser back-button history.
 */
export function useDebouncedUrlSync(
  params: Record<string, string | number | boolean>,
  delayMs = 250,
): void {
  const isFirstRender = useRef(true);
  const serialized = JSON.stringify(params);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const timer = window.setTimeout(() => {
      const parsed = JSON.parse(serialized) as Record<
        string,
        string | number | boolean
      >;
      const searchParams = new URLSearchParams();
      for (const [key, value] of Object.entries(parsed)) {
        searchParams.set(key, String(value));
      }
      const query = searchParams.toString();
      const nextUrl = `${window.location.pathname}${query ? `?${query}` : ""}`;
      window.history.replaceState(null, "", nextUrl);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [serialized, delayMs]);
}
