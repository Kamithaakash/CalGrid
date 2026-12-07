import { z } from "zod";
import { ALL_LLM_MODELS } from "@/data/pricing-rates";
import { roundTo, safeDivide, safeNumber } from "@/lib/formatters";
import { clampedNumberParam, enumParam } from "@/lib/validation/query-params";

export const SAAS_LLM_MODEL_IDS = [
  "gemini-2.5-flash",
  "gpt-4o-mini",
  "gpt-4.1",
  "claude-sonnet-4",
] as const;

export type SaasLlmModelId = (typeof SAAS_LLM_MODEL_IDS)[number];

export interface AiSaasMarginInput {
  subscriptionPriceUsd: number;
  payingCustomers: number;
  requestsPerUserMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  modelId: SaasLlmModelId;
  infraCostPerUserUsd: number;
}

export const DEFAULT_AI_SAAS_MARGIN_INPUT: AiSaasMarginInput = {
  subscriptionPriceUsd: 29,
  payingCustomers: 500,
  requestsPerUserMonth: 250,
  avgInputTokens: 1_500,
  avgOutputTokens: 450,
  modelId: "gpt-4.1",
  infraCostPerUserUsd: 0.75,
};

export const aiSaasMarginQuerySchema = z.object({
  subscriptionPriceUsd: clampedNumberParam(
    1,
    10_000,
    DEFAULT_AI_SAAS_MARGIN_INPUT.subscriptionPriceUsd,
  ),
  payingCustomers: clampedNumberParam(
    0,
    1_000_000,
    DEFAULT_AI_SAAS_MARGIN_INPUT.payingCustomers,
  ),
  requestsPerUserMonth: clampedNumberParam(
    0,
    100_000,
    DEFAULT_AI_SAAS_MARGIN_INPUT.requestsPerUserMonth,
  ),
  avgInputTokens: clampedNumberParam(
    0,
    200_000,
    DEFAULT_AI_SAAS_MARGIN_INPUT.avgInputTokens,
  ),
  avgOutputTokens: clampedNumberParam(
    0,
    64_000,
    DEFAULT_AI_SAAS_MARGIN_INPUT.avgOutputTokens,
  ),
  modelId: enumParam(SAAS_LLM_MODEL_IDS, DEFAULT_AI_SAAS_MARGIN_INPUT.modelId),
  infraCostPerUserUsd: clampedNumberParam(
    0,
    1_000,
    DEFAULT_AI_SAAS_MARGIN_INPUT.infraCostPerUserUsd,
  ),
});

export interface AiSaasMarginResult {
  modelName: string;
  mrr: number;
  aiCostPerUser: number;
  stripeFeePerUser: number;
  totalCogsPerUser: number;
  grossProfitPerUser: number;
  totalAiCogs: number;
  totalStripeFees: number;
  totalInfraCogs: number;
  totalMonthlyCogs: number;
  monthlyGrossProfit: number;
  annualGrossProfit: number;
  grossMarginPercent: number;
  breakEvenRequestsPerUser: number;
}

export function calculateAiSaasMargin(
  input: AiSaasMarginInput,
): AiSaasMarginResult {
  const model =
    ALL_LLM_MODELS.find((m) => m.id === input.modelId) ?? ALL_LLM_MODELS[4];

  const price = Math.max(0, safeNumber(input.subscriptionPriceUsd, 0));
  const customers = Math.max(0, Math.round(safeNumber(input.payingCustomers, 0)));
  const reqPerUser = Math.max(0, safeNumber(input.requestsPerUserMonth, 0));
  const avgIn = Math.max(0, safeNumber(input.avgInputTokens, 0));
  const avgOut = Math.max(0, safeNumber(input.avgOutputTokens, 0));
  const infraPerUser = Math.max(0, safeNumber(input.infraCostPerUserUsd, 0));

  const costPerRequest =
    (avgIn / 1_000_000) * model.inputPer1M +
    (avgOut / 1_000_000) * model.outputPer1M;
  const aiCostPerUser = reqPerUser * costPerRequest;
  const stripeFeePerUser = price > 0 ? price * 0.029 + 0.3 : 0;
  const totalCogsPerUser = aiCostPerUser + stripeFeePerUser + infraPerUser;
  const grossProfitPerUser = price - totalCogsPerUser;

  const mrr = price * customers;
  const totalAiCogs = aiCostPerUser * customers;
  const totalStripeFees = stripeFeePerUser * customers;
  const totalInfraCogs = infraPerUser * customers;
  const totalMonthlyCogs = totalCogsPerUser * customers;
  const monthlyGrossProfit = mrr - totalMonthlyCogs;
  const grossMarginPercent =
    price > 0 ? safeDivide(grossProfitPerUser * 100, price, 0) : 0;

  const remainingBudgetForAi = Math.max(0, price - stripeFeePerUser - infraPerUser);
  const breakEvenRequestsPerUser =
    costPerRequest > 0 ? Math.floor(remainingBudgetForAi / costPerRequest) : 0;

  return {
    modelName: `${model.provider} ${model.name}`,
    mrr: roundTo(mrr, 2),
    aiCostPerUser: roundTo(aiCostPerUser, 2),
    stripeFeePerUser: roundTo(stripeFeePerUser, 2),
    totalCogsPerUser: roundTo(totalCogsPerUser, 2),
    grossProfitPerUser: roundTo(grossProfitPerUser, 2),
    totalAiCogs: roundTo(totalAiCogs, 2),
    totalStripeFees: roundTo(totalStripeFees, 2),
    totalInfraCogs: roundTo(totalInfraCogs, 2),
    totalMonthlyCogs: roundTo(totalMonthlyCogs, 2),
    monthlyGrossProfit: roundTo(monthlyGrossProfit, 2),
    annualGrossProfit: roundTo(monthlyGrossProfit * 12, 2),
    grossMarginPercent: roundTo(grossMarginPercent, 1),
    breakEvenRequestsPerUser,
  };
}
