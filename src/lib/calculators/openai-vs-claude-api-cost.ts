import { z } from "zod";
import {
  CLAUDE_MODELS,
  GEMINI_MODELS,
  OPENAI_MODELS,
  type LlmModelRate,
} from "@/data/pricing-rates";
import { roundTo, safeDivide, safeNumber } from "@/lib/formatters";
import { clampedNumberParam, enumParam } from "@/lib/validation/query-params";

export const OPENAI_MODEL_IDS = ["gpt-4o-mini", "gpt-4.1", "gpt-4o"] as const;
export const CLAUDE_MODEL_IDS = [
  "claude-3.5-haiku",
  "claude-sonnet-4",
  "claude-opus-4",
] as const;

export type OpenAiModelId = (typeof OPENAI_MODEL_IDS)[number];
export type ClaudeModelId = (typeof CLAUDE_MODEL_IDS)[number];

export interface OpenAiVsClaudeInput {
  openaiModelId: OpenAiModelId;
  claudeModelId: ClaudeModelId;
  dailyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  cacheHitPercent: number;
}

export const DEFAULT_OPENAI_VS_CLAUDE_INPUT: OpenAiVsClaudeInput = {
  openaiModelId: "gpt-4.1",
  claudeModelId: "claude-sonnet-4",
  dailyRequests: 15_000,
  avgInputTokens: 1_800,
  avgOutputTokens: 500,
  cacheHitPercent: 30,
};

export const openaiVsClaudeQuerySchema = z.object({
  openaiModelId: enumParam(
    OPENAI_MODEL_IDS,
    DEFAULT_OPENAI_VS_CLAUDE_INPUT.openaiModelId,
  ),
  claudeModelId: enumParam(
    CLAUDE_MODEL_IDS,
    DEFAULT_OPENAI_VS_CLAUDE_INPUT.claudeModelId,
  ),
  dailyRequests: clampedNumberParam(
    0,
    5_000_000,
    DEFAULT_OPENAI_VS_CLAUDE_INPUT.dailyRequests,
  ),
  avgInputTokens: clampedNumberParam(
    0,
    200_000,
    DEFAULT_OPENAI_VS_CLAUDE_INPUT.avgInputTokens,
  ),
  avgOutputTokens: clampedNumberParam(
    0,
    64_000,
    DEFAULT_OPENAI_VS_CLAUDE_INPUT.avgOutputTokens,
  ),
  cacheHitPercent: clampedNumberParam(
    0,
    95,
    DEFAULT_OPENAI_VS_CLAUDE_INPUT.cacheHitPercent,
  ),
});

export interface ProviderBillSummary {
  model: LlmModelRate;
  uncachedInputCost: number;
  cachedInputCost: number;
  outputCost: number;
  monthlyTotal: number;
  annualTotal: number;
  costPer1kRequests: number;
}

export interface OpenAiVsClaudeResult {
  monthlyRequests: number;
  monthlyInputTokens: number;
  monthlyOutputTokens: number;
  openai: ProviderBillSummary;
  claude: ProviderBillSummary;
  geminiReferenceMonthly: number;
  cheaperProvider: "OpenAI" | "Anthropic" | "Tie";
  monthlyDifference: number;
  annualDifference: number;
  savingsPercent: number;
}

const DAYS_PER_MONTH = 30;
const TOKENS_PER_MILLION = 1_000_000;

function estimateProviderBill(
  model: LlmModelRate,
  monthlyRequests: number,
  monthlyInputTokens: number,
  monthlyOutputTokens: number,
  cacheHitRatio: number,
): ProviderBillSummary {
  const cachedTokens = monthlyInputTokens * cacheHitRatio;
  const uncachedTokens = monthlyInputTokens - cachedTokens;

  const uncachedInputCost = (uncachedTokens / TOKENS_PER_MILLION) * model.inputPer1M;
  const cachedInputCost = (cachedTokens / TOKENS_PER_MILLION) * model.cachedInputPer1M;
  const outputCost = (monthlyOutputTokens / TOKENS_PER_MILLION) * model.outputPer1M;
  const monthlyTotal = uncachedInputCost + cachedInputCost + outputCost;

  return {
    model,
    uncachedInputCost: roundTo(uncachedInputCost, 2),
    cachedInputCost: roundTo(cachedInputCost, 2),
    outputCost: roundTo(outputCost, 2),
    monthlyTotal: roundTo(monthlyTotal, 2),
    annualTotal: roundTo(monthlyTotal * 12, 2),
    costPer1kRequests: roundTo(
      safeDivide(monthlyTotal * 1_000, monthlyRequests, 0),
      4,
    ),
  };
}

export function calculateOpenAiVsClaude(
  input: OpenAiVsClaudeInput,
): OpenAiVsClaudeResult {
  const openaiModel =
    OPENAI_MODELS.find((m) => m.id === input.openaiModelId) ?? OPENAI_MODELS[1];
  const claudeModel =
    CLAUDE_MODELS.find((m) => m.id === input.claudeModelId) ?? CLAUDE_MODELS[1];
  const geminiFlash = GEMINI_MODELS[1];

  const dailyReq = Math.max(0, safeNumber(input.dailyRequests, 0));
  const avgIn = Math.max(0, safeNumber(input.avgInputTokens, 0));
  const avgOut = Math.max(0, safeNumber(input.avgOutputTokens, 0));
  const cacheHitRatio =
    Math.min(95, Math.max(0, safeNumber(input.cacheHitPercent, 0))) / 100;

  const monthlyRequests = Math.round(dailyReq * DAYS_PER_MONTH);
  const monthlyInputTokens = Math.round(monthlyRequests * avgIn);
  const monthlyOutputTokens = Math.round(monthlyRequests * avgOut);

  const openai = estimateProviderBill(
    openaiModel,
    monthlyRequests,
    monthlyInputTokens,
    monthlyOutputTokens,
    cacheHitRatio,
  );
  const claude = estimateProviderBill(
    claudeModel,
    monthlyRequests,
    monthlyInputTokens,
    monthlyOutputTokens,
    cacheHitRatio,
  );
  const geminiRef = estimateProviderBill(
    geminiFlash,
    monthlyRequests,
    monthlyInputTokens,
    monthlyOutputTokens,
    cacheHitRatio,
  );

  const rawDiff = Math.abs(openai.monthlyTotal - claude.monthlyTotal);
  const higher = Math.max(openai.monthlyTotal, claude.monthlyTotal);
  const cheaperProvider =
    rawDiff < 0.01
      ? "Tie"
      : openai.monthlyTotal < claude.monthlyTotal
        ? "OpenAI"
        : "Anthropic";

  return {
    monthlyRequests,
    monthlyInputTokens,
    monthlyOutputTokens,
    openai,
    claude,
    geminiReferenceMonthly: geminiRef.monthlyTotal,
    cheaperProvider,
    monthlyDifference: roundTo(rawDiff, 2),
    annualDifference: roundTo(rawDiff * 12, 2),
    savingsPercent: roundTo(safeDivide(rawDiff * 100, higher, 0), 1),
  };
}
