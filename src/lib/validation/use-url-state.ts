"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { z } from "zod";
import { parseQueryParams } from "./query-params";

const emptySubscribe = () => () => {};
const getClientSearch = () => window.location.search;
const getServerSearch = () => "";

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

/**
 * Hydrates initial calculator state from Zod-validated URL query parameters
 * using useSyncExternalStore (zero hydration mismatch, zero setState-in-effect).
 */
export function useCalculatorUrlState<T>(
  schema: z.ZodType<T>,
  defaults: T,
): {
  state: T;
  hasInitialQuery: boolean;
  setState: (updater: T | ((prev: T) => T)) => void;
  resetState: () => void;
} {
  const initialSearch = useSyncExternalStore(
    emptySubscribe,
    getClientSearch,
    getServerSearch,
  );

  const hydratedDefaults = useMemo(() => {
    if (!initialSearch || initialSearch.length <= 1) {
      return defaults;
    }
    return parseQueryParams(new URLSearchParams(initialSearch), schema, defaults);
  }, [initialSearch, schema, defaults]);

  const [override, setOverride] = useState<T | null>(null);
  const state = override ?? hydratedDefaults;
  const hasInitialQuery = Boolean(initialSearch && initialSearch.length > 1);

  const setState = useCallback(
    (updater: T | ((prev: T) => T)) => {
      setOverride((prev) => {
        const current = prev ?? hydratedDefaults;
        return typeof updater === "function"
          ? (updater as (prev: T) => T)(current)
          : updater;
      });
    },
    [hydratedDefaults],
  );

  const resetState = useCallback(() => {
    setOverride(defaults);
  }, [defaults]);

  return { state, hasInitialQuery, setState, resetState };
}
