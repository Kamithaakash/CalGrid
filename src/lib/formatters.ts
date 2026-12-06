/**
 * Pure en-US numeric and USD currency formatters with defensive math guards.
 * Zero React or DOM dependencies.
 */

export function safeNumber(value: number, fallback = 0): number {
  if (!Number.isFinite(value)) return fallback;
  return Object.is(value, -0) ? 0 : value;
}

export function safeDivide(
  numerator: number,
  denominator: number,
  fallback = 0,
): number {
  const num = safeNumber(numerator, 0);
  const den = safeNumber(denominator, 0);
  if (den === 0) return fallback;
  return safeNumber(num / den, fallback);
}

export function roundTo(value: number, decimals = 2): number {
  const clean = safeNumber(value, 0);
  const factor = 10 ** Math.max(0, Math.min(8, Math.trunc(decimals)));
  const rounded = Math.round((clean + Number.EPSILON) * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

const usdStandardFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const usdWholeFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const usdMicroFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 4,
  maximumFractionDigits: 4,
});

const compactFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function formatUSD(
  value: number,
  options?: { whole?: boolean; micro?: boolean },
): string {
  const clean = safeNumber(value, 0);
  if (options?.micro) {
    return usdMicroFormatter.format(clean);
  }
  if (options?.whole && Math.abs(clean) >= 100) {
    return usdWholeFormatter.format(clean);
  }
  return usdStandardFormatter.format(clean);
}

/**
 * Formats micro unit costs (e.g., per request, per minute, per 1K tokens)
 * with automatic precision so tiny values never display as "$0.00".
 */
export function formatUnitUSD(value: number): string {
  const clean = safeNumber(value, 0);
  const abs = Math.abs(clean);
  if (abs === 0) return "$0.00";
  if (abs < 0.01) return usdMicroFormatter.format(clean);
  return usdStandardFormatter.format(clean);
}

export function formatNumber(value: number, maxDecimals = 0): string {
  const clean = safeNumber(value, 0);
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: maxDecimals,
  }).format(clean);
}

export function formatCompactNumber(value: number): string {
  const clean = safeNumber(value, 0);
  return compactFormatter.format(clean);
}

export function formatPercent(value: number, decimals = 1): string {
  const clean = safeNumber(value, 0);
  return `${roundTo(clean, decimals).toFixed(decimals)}%`;
}
