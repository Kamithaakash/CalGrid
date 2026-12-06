import { z } from "zod";

/**
 * Creates a strict Zod schema for numeric URL query parameters.
 * Coerces strings, rejects NaN/Infinity, clamps values into [min, max],
 * and falls back safely to `defaultValue` on malformed/malicious input.
 */
export function clampedNumberParam(
  min: number,
  max: number,
  defaultValue: number,
) {
  return z
    .preprocess((raw) => {
      if (raw === undefined || raw === null || raw === "") {
        return defaultValue;
      }
      const num = typeof raw === "number" ? raw : Number(String(raw).trim());
      if (!Number.isFinite(num)) {
        return defaultValue;
      }
      return Math.min(max, Math.max(min, num));
    }, z.number().min(min).max(max))
    .catch(defaultValue);
}

/**
 * Creates a strict Zod schema for boolean URL query parameters ("1"/"true" vs "0"/"false").
 */
export function booleanParam(defaultValue: boolean) {
  return z
    .preprocess((raw) => {
      if (raw === undefined || raw === null || raw === "") return defaultValue;
      if (typeof raw === "boolean") return raw;
      const normalized = String(raw).trim().toLowerCase();
      if (normalized === "true" || normalized === "1" || normalized === "yes") {
        return true;
      }
      if (normalized === "false" || normalized === "0" || normalized === "no") {
        return false;
      }
      return defaultValue;
    }, z.boolean())
    .catch(defaultValue);
}

/**
 * Creates a strict Zod schema for enum URL query parameters with safe fallback.
 */
export function enumParam<const T extends readonly [string, ...string[]]>(
  values: T,
  defaultValue: T[number],
) {
  return z.enum(values).catch(defaultValue);
}

/**
 * Parses URLSearchParams through a strict Zod schema, guaranteeing a valid typed object.
 */
export function parseQueryParams<T>(
  searchParams: URLSearchParams,
  schema: z.ZodType<T>,
  fallback: T,
): T {
  const rawRecord: Record<string, string> = {};
  searchParams.forEach((value, key) => {
    // Only capture the first value per key and ignore abnormally long strings
    if (!(key in rawRecord) && value.length <= 64) {
      rawRecord[key] = value;
    }
  });

  const parsed = schema.safeParse(rawRecord);
  return parsed.success ? parsed.data : fallback;
}
