import { z } from "zod";
import { ALL_LLM_MODELS, type LlmModelRate } from "@/data/pricing-rates";
import { roundTo, safeDivide, safeNumber } from "@/lib/formatters";
import { clampedNumberParam, enumParam } from "@/lib/validation/query-params";

export const CACHING_MODEL_IDS = [
  "gemini-2.5-flash",
  "gemini-2.5-pro",
  "gpt-4.1",
  "gpt-4o",
  "claude-3.5-haiku",
  "claude-sonnet-4",
  "claude-opus-4",
] as const;

export type CachingModelId = (typeof CACHING_MODEL_IDS)[number];

export interface PromptCachingInput {
  modelId: CachingModelId;
  sharedPrefixTokens: number;
  dynamicInputTokens: number;
  outputTokens: number;
  requestsPerHour: number;
  activeHoursPerDay: number;
  cacheHitPercent: number;
  cacheRefreshesPerHour: number;
}

export const DEFAULT_PROMPT_CACHING_INPUT: PromptCachingInput = {
  modelId: "claude-sonnet-4",
  sharedPrefixTokens: 12_000,
  dynamicInputTokens: 600,
  outputTokens: 450,
  requestsPerHour: 250,
  activeHoursPerDay: 14,
  cacheHitPercent: 85,
  cacheRefreshesPerHour: 2,
};

export const promptCachingQuerySchema = z.object({
  modelId: enumParam(CACHING_MODEL_IDS, DEFAULT_PROMPT_CACHING_INPUT.modelId),
  sharedPrefixTokens: clampedNumberParam(
    1_024,
    200_000,
    DEFAULT_PROMPT_CACHING_INPUT.sharedPrefixTokens,
  ),
  dynamicInputTokens: clampedNumberParam(
    0,
    50_000,
    DEFAULT_PROMPT_CACHING_INPUT.dynamicInputTokens,
  ),
  outputTokens: clampedNumberParam(
    0,
    32_000,
    DEFAULT_PROMPT_CACHING_INPUT.outputTokens,
  ),
  requestsPerHour: clampedNumberParam(
    0,
    500_000,
    DEFAULT_PROMPT_CACHING_INPUT.requestsPerHour,
  ),
  activeHoursPerDay: clampedNumberParam(
    1,
    24,
    DEFAULT_PROMPT_CACHING_INPUT.activeHoursPerDay,
  ),
  cacheHitPercent: clampedNumberParam(
    0,
    99,
    DEFAULT_PROMPT_CACHING_INPUT.cacheHitPercent,
  ),
  cacheRefreshesPerHour: clampedNumberParam(
    1,
    12,
    DEFAULT_PROMPT_CACHING_INPUT.cacheRefreshesPerHour,
  ),
});

export interface PromptCachingResult {
  model: LlmModelRate;
  monthlyRequests: number;
  uncachedMonthlyTotal: number;
  cachedMonthlyTotal: number;
  cacheReadCost: number;
  cacheWriteAndStorageCost: number;
  uncachedPrefixMissCost: number;
  dynamicAndOutputCost: number;
  monthlySavings: number;
  annualSavings: number;
  savingsPercent: number;
  breakEvenRequestsPerHour: number;
  isNetPositive: boolean;
}

const DAYS_PER_MONTH = 30;
const TOKENS_PER_MILLION = 1_000_000;

export function calculatePromptCachingSavings(
  input: PromptCachingInput,
): PromptCachingResult {
  const model =
    ALL_LLM_MODELS.find((m) => m.id === input.modelId) ??
    ALL_LLM_MODELS.find((m) => m.id === "claude-sonnet-4") ??
    ALL_LLM_MODELS[0];

  const prefixTokens = Math.max(1_024, safeNumber(input.sharedPrefixTokens, 1_024));
  const dynamicTokens = Math.max(0, safeNumber(input.dynamicInputTokens, 0));
  const outTokens = Math.max(0, safeNumber(input.outputTokens, 0));
  const reqPerHour = Math.max(0, safeNumber(input.requestsPerHour, 0));
  const activeHours = Math.min(24, Math.max(1, safeNumber(input.activeHoursPerDay, 1)));
  const hitRatio = Math.min(99, Math.max(0, safeNumber(input.cacheHitPercent, 0))) / 100;
  const refreshesPerHour = Math.min(
    12,
    Math.max(1, safeNumber(input.cacheRefreshesPerHour, 1)),
  );

  const monthlyActiveHours = activeHours * DAYS_PER_MONTH;
  const monthlyRequests = reqPerHour * monthlyActiveHours;

  // Baseline without caching
  const baselinePrefixCost =
    ((monthlyRequests * prefixTokens) / TOKENS_PER_MILLION) * model.inputPer1M;
  const dynamicInputCost =
    ((monthlyRequests * dynamicTokens) / TOKENS_PER_MILLION) * model.inputPer1M;
  const outputCost =
    ((monthlyRequests * outTokens) / TOKENS_PER_MILLION) * model.outputPer1M;
  const dynamicAndOutputCost = dynamicInputCost + outputCost;
  const uncachedMonthlyTotal = baselinePrefixCost + dynamicAndOutputCost;

  // With prompt caching enabled
  const cachedHitRequests = monthlyRequests * hitRatio;
  const cacheMissRequests = monthlyRequests - cachedHitRequests;

  const cacheReadCost =
    ((cachedHitRequests * prefixTokens) / TOKENS_PER_MILLION) *
    model.cachedInputPer1M;
  const uncachedPrefixMissCost =
    ((cacheMissRequests * prefixTokens) / TOKENS_PER_MILLION) * model.inputPer1M;

  // Cache write surcharge (Anthropic 1.25x on refresh writes) + hourly TTL storage (Gemini)
  const monthlyWrites = refreshesPerHour * monthlyActiveHours;
  const writeSurchargeRate = Math.max(0, model.cacheWriteMultiplier - 1) * model.inputPer1M;
  const cacheWriteSurcharge =
    ((monthlyWrites * prefixTokens) / TOKENS_PER_MILLION) * writeSurchargeRate;
  const cacheStorageCost =
    (prefixTokens / TOKENS_PER_MILLION) *
    model.cacheStoragePer1MPerHour *
    monthlyActiveHours;
  const cacheWriteAndStorageCost =
    reqPerHour > 0 ? cacheWriteSurcharge + cacheStorageCost : 0;

  const cachedMonthlyTotal =
    cacheReadCost +
    uncachedPrefixMissCost +
    cacheWriteAndStorageCost +
    dynamicAndOutputCost;

  const monthlySavings = uncachedMonthlyTotal - cachedMonthlyTotal;
  const savingsPercent =
    uncachedMonthlyTotal > 0
      ? safeDivide(monthlySavings * 100, uncachedMonthlyTotal, 0)
      : 0;

  // Break-even requests/hour: hourly fixed cache overhead / savings per cached request
  const hourlyCacheOverhead =
    ((refreshesPerHour * prefixTokens) / TOKENS_PER_MILLION) * writeSurchargeRate +
    (prefixTokens / TOKENS_PER_MILLION) * model.cacheStoragePer1MPerHour;
  const savingsPerRequest =
    hitRatio *
    (prefixTokens / TOKENS_PER_MILLION) *
    Math.max(0, model.inputPer1M - model.cachedInputPer1M);

  const breakEvenRequestsPerHour =
    hourlyCacheOverhead <= 0
      ? 1
      : savingsPerRequest > 0
        ? Math.ceil(hourlyCacheOverhead / savingsPerRequest)
        : 0;

  return {
    model,
    monthlyRequests: Math.round(monthlyRequests),
    uncachedMonthlyTotal: roundTo(uncachedMonthlyTotal, 2),
    cachedMonthlyTotal: roundTo(cachedMonthlyTotal, 2),
    cacheReadCost: roundTo(cacheReadCost, 2),
    cacheWriteAndStorageCost: roundTo(cacheWriteAndStorageCost, 2),
    uncachedPrefixMissCost: roundTo(uncachedPrefixMissCost, 2),
    dynamicAndOutputCost: roundTo(dynamicAndOutputCost, 2),
    monthlySavings: roundTo(monthlySavings, 2),
    annualSavings: roundTo(monthlySavings * 12, 2),
    savingsPercent: roundTo(savingsPercent, 1),
    breakEvenRequestsPerHour,
    isNetPositive: monthlySavings > 0,
  };
}
