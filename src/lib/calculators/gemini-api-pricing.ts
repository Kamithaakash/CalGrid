import { z } from "zod";
import { GEMINI_MODELS, type LlmModelRate } from "@/data/pricing-rates";
import { roundTo, safeDivide, safeNumber } from "@/lib/formatters";
import {
  booleanParam,
  clampedNumberParam,
  enumParam,
} from "@/lib/validation/query-params";

export const GEMINI_MODEL_IDS = [
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash",
  "gemini-2.5-pro",
] as const;

export type GeminiModelId = (typeof GEMINI_MODEL_IDS)[number];

export interface GeminiPricingInput {
  modelId: GeminiModelId;
  dailyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  cacheHitPercent: number;
  cachedContextTokens: number;
  cacheHoursPerDay: number;
  useBatchApi: boolean;
}

export const DEFAULT_GEMINI_INPUT: GeminiPricingInput = {
  modelId: "gemini-2.5-flash",
  dailyRequests: 10_000,
  avgInputTokens: 2_000,
  avgOutputTokens: 500,
  cacheHitPercent: 40,
  cachedContextTokens: 8_000,
  cacheHoursPerDay: 12,
  useBatchApi: false,
};

export const geminiQuerySchema = z.object({
  modelId: enumParam(GEMINI_MODEL_IDS, DEFAULT_GEMINI_INPUT.modelId),
  dailyRequests: clampedNumberParam(0, 5_000_000, DEFAULT_GEMINI_INPUT.dailyRequests),
  avgInputTokens: clampedNumberParam(0, 200_000, DEFAULT_GEMINI_INPUT.avgInputTokens),
  avgOutputTokens: clampedNumberParam(0, 64_000, DEFAULT_GEMINI_INPUT.avgOutputTokens),
  cacheHitPercent: clampedNumberParam(0, 95, DEFAULT_GEMINI_INPUT.cacheHitPercent),
  cachedContextTokens: clampedNumberParam(
    0,
    200_000,
    DEFAULT_GEMINI_INPUT.cachedContextTokens,
  ),
  cacheHoursPerDay: clampedNumberParam(0, 24, DEFAULT_GEMINI_INPUT.cacheHoursPerDay),
  useBatchApi: booleanParam(DEFAULT_GEMINI_INPUT.useBatchApi),
});

export interface GeminiModelComparison {
  modelId: string;
  modelName: string;
  tier: LlmModelRate["tier"];
  monthlyTotal: number;
  costPer1kRequests: number;
}

export interface GeminiPricingResult {
  selectedModel: LlmModelRate;
  monthlyRequests: number;
  monthlyInputTokens: number;
  monthlyCachedTokens: number;
  monthlyOutputTokens: number;
  uncachedInputCost: number;
  cachedInputCost: number;
  cacheStorageCost: number;
  outputCost: number;
  monthlyTotal: number;
  annualTotal: number;
  costPer1kRequests: number;
  baselineUncachedMonthly: number;
  monthlySavings: number;
  savingsPercent: number;
  comparisons: GeminiModelComparison[];
}

const DAYS_PER_MONTH = 30;
const TOKENS_PER_MILLION = 1_000_000;

function computeForModel(
  model: LlmModelRate,
  input: GeminiPricingInput,
): {
  monthlyRequests: number;
  monthlyInputTokens: number;
  monthlyCachedTokens: number;
  monthlyOutputTokens: number;
  uncachedInputCost: number;
  cachedInputCost: number;
  cacheStorageCost: number;
  outputCost: number;
  monthlyTotal: number;
  baselineUncachedMonthly: number;
} {
  const dailyReq = Math.max(0, safeNumber(input.dailyRequests, 0));
  const avgIn = Math.max(0, safeNumber(input.avgInputTokens, 0));
  const avgOut = Math.max(0, safeNumber(input.avgOutputTokens, 0));
  const cacheHit = Math.min(95, Math.max(0, safeNumber(input.cacheHitPercent, 0))) / 100;
  const cachedCtx = Math.max(0, safeNumber(input.cachedContextTokens, 0));
  const cacheHours = Math.min(24, Math.max(0, safeNumber(input.cacheHoursPerDay, 0)));
  const multiplier = input.useBatchApi ? model.batchMultiplier : 1;

  const monthlyRequests = dailyReq * DAYS_PER_MONTH;
  const totalMonthlyInput = monthlyRequests * avgIn;
  const monthlyCachedTokens = totalMonthlyInput * cacheHit;
  const monthlyUncachedTokens = totalMonthlyInput - monthlyCachedTokens;
  const monthlyOutputTokens = monthlyRequests * avgOut;

  const uncachedInputCost =
    (monthlyUncachedTokens / TOKENS_PER_MILLION) * model.inputPer1M * multiplier;
  const cachedInputCost =
    (monthlyCachedTokens / TOKENS_PER_MILLION) * model.cachedInputPer1M * multiplier;
  const cacheStorageCost =
    cacheHit > 0 && cachedCtx > 0 && cacheHours > 0
      ? (cachedCtx / TOKENS_PER_MILLION) *
        model.cacheStoragePer1MPerHour *
        cacheHours *
        DAYS_PER_MONTH
      : 0;
  const outputCost =
    (monthlyOutputTokens / TOKENS_PER_MILLION) * model.outputPer1M * multiplier;

  const monthlyTotal =
    uncachedInputCost + cachedInputCost + cacheStorageCost + outputCost;

  const baselineUncachedMonthly =
    (totalMonthlyInput / TOKENS_PER_MILLION) * model.inputPer1M +
    (monthlyOutputTokens / TOKENS_PER_MILLION) * model.outputPer1M;

  return {
    monthlyRequests,
    monthlyInputTokens: totalMonthlyInput,
    monthlyCachedTokens,
    monthlyOutputTokens,
    uncachedInputCost,
    cachedInputCost,
    cacheStorageCost,
    outputCost,
    monthlyTotal,
    baselineUncachedMonthly,
  };
}

export function calculateGeminiPricing(
  rawInput: GeminiPricingInput,
): GeminiPricingResult {
  const selectedModel =
    GEMINI_MODELS.find((m) => m.id === rawInput.modelId) ?? GEMINI_MODELS[1];

  const primary = computeForModel(selectedModel, rawInput);
  const monthlySavings = Math.max(
    0,
    primary.baselineUncachedMonthly - primary.monthlyTotal,
  );
  const savingsPercent =
    primary.baselineUncachedMonthly > 0
      ? safeDivide(monthlySavings * 100, primary.baselineUncachedMonthly, 0)
      : 0;

  const comparisons: GeminiModelComparison[] = GEMINI_MODELS.map((model) => {
    const calc = computeForModel(model, rawInput);
    return {
      modelId: model.id,
      modelName: model.name,
      tier: model.tier,
      monthlyTotal: roundTo(calc.monthlyTotal, 2),
      costPer1kRequests: roundTo(
        safeDivide(calc.monthlyTotal * 1_000, calc.monthlyRequests, 0),
        4,
      ),
    };
  });

  return {
    selectedModel,
    monthlyRequests: Math.round(primary.monthlyRequests),
    monthlyInputTokens: Math.round(primary.monthlyInputTokens),
    monthlyCachedTokens: Math.round(primary.monthlyCachedTokens),
    monthlyOutputTokens: Math.round(primary.monthlyOutputTokens),
    uncachedInputCost: roundTo(primary.uncachedInputCost, 2),
    cachedInputCost: roundTo(primary.cachedInputCost, 2),
    cacheStorageCost: roundTo(primary.cacheStorageCost, 2),
    outputCost: roundTo(primary.outputCost, 2),
    monthlyTotal: roundTo(primary.monthlyTotal, 2),
    annualTotal: roundTo(primary.monthlyTotal * 12, 2),
    costPer1kRequests: roundTo(
      safeDivide(primary.monthlyTotal * 1_000, primary.monthlyRequests, 0),
      4,
    ),
    baselineUncachedMonthly: roundTo(primary.baselineUncachedMonthly, 2),
    monthlySavings: roundTo(monthlySavings, 2),
    savingsPercent: roundTo(savingsPercent, 1),
    comparisons,
  };
}
