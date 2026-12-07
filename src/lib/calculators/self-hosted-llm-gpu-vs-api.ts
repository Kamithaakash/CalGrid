import { z } from "zod";
import { ALL_LLM_MODELS, GPU_HOSTING_RATES } from "@/data/pricing-rates";
import { roundTo, safeDivide, safeNumber } from "@/lib/formatters";
import { clampedNumberParam, enumParam } from "@/lib/validation/query-params";

export const GPU_IDS = ["rtx4090", "a100_80", "h100_80", "h100_2x"] as const;
export const CLOUD_API_IDS = [
  "gemini-2.5-flash",
  "gpt-4.1",
  "claude-sonnet-4",
] as const;

export type GpuId = (typeof GPU_IDS)[number];
export type CloudApiId = (typeof CLOUD_API_IDS)[number];

export interface GpuVsApiInput {
  gpuId: GpuId;
  gpuCount: number;
  activeHoursPerDay: number;
  cloudModelId: CloudApiId;
  monthlyInputMillions: number;
  monthlyOutputMillions: number;
  devopsMonthlyOverheadUsd: number;
}

export const DEFAULT_GPU_VS_API_INPUT: GpuVsApiInput = {
  gpuId: "h100_80",
  gpuCount: 1,
  activeHoursPerDay: 24,
  cloudModelId: "gpt-4.1",
  monthlyInputMillions: 500,
  monthlyOutputMillions: 150,
  devopsMonthlyOverheadUsd: 400,
};

export const gpuVsApiQuerySchema = z.object({
  gpuId: enumParam(GPU_IDS, DEFAULT_GPU_VS_API_INPUT.gpuId),
  gpuCount: clampedNumberParam(1, 32, DEFAULT_GPU_VS_API_INPUT.gpuCount),
  activeHoursPerDay: clampedNumberParam(
    1,
    24,
    DEFAULT_GPU_VS_API_INPUT.activeHoursPerDay,
  ),
  cloudModelId: enumParam(CLOUD_API_IDS, DEFAULT_GPU_VS_API_INPUT.cloudModelId),
  monthlyInputMillions: clampedNumberParam(
    0,
    50_000,
    DEFAULT_GPU_VS_API_INPUT.monthlyInputMillions,
  ),
  monthlyOutputMillions: clampedNumberParam(
    0,
    20_000,
    DEFAULT_GPU_VS_API_INPUT.monthlyOutputMillions,
  ),
  devopsMonthlyOverheadUsd: clampedNumberParam(
    0,
    25_000,
    DEFAULT_GPU_VS_API_INPUT.devopsMonthlyOverheadUsd,
  ),
});

export interface GpuVsApiResult {
  gpuLabel: string;
  cloudModelName: string;
  gpuComputeMonthly: number;
  gpuTotalMonthly: number;
  cloudApiMonthly: number;
  cheaperOption: "Self-Hosted GPU" | "Cloud API" | "Tie";
  monthlySavings: number;
  annualSavings: number;
  gpuCapacityOutputMillions: number;
  estimatedUtilizationPercent: number;
  breakEvenOutputMillions: number;
}

const DAYS_PER_MONTH = 30;

export function calculateGpuVsApi(input: GpuVsApiInput): GpuVsApiResult {
  const gpu = GPU_HOSTING_RATES[input.gpuId];
  const cloudModel =
    ALL_LLM_MODELS.find((m) => m.id === input.cloudModelId) ?? ALL_LLM_MODELS[4];

  const count = Math.max(1, Math.round(safeNumber(input.gpuCount, 1)));
  const hoursPerDay = Math.min(24, Math.max(1, safeNumber(input.activeHoursPerDay, 24)));
  const inMillions = Math.max(0, safeNumber(input.monthlyInputMillions, 0));
  const outMillions = Math.max(0, safeNumber(input.monthlyOutputMillions, 0));
  const devops = Math.max(0, safeNumber(input.devopsMonthlyOverheadUsd, 0));

  const monthlyHours = hoursPerDay * DAYS_PER_MONTH;
  const gpuComputeMonthly = count * gpu.hourlyUsd * monthlyHours;
  const gpuTotalMonthly = gpuComputeMonthly + devops;

  const cloudApiMonthly =
    inMillions * cloudModel.inputPer1M + outMillions * cloudModel.outputPer1M;

  // Max sustained output tokens per month (in millions) across allocated GPUs
  const gpuCapacityOutputMillions =
    (count * gpu.sustainedTokensPerSec * monthlyHours * 3_600) / 1_000_000;
  const estimatedUtilizationPercent = Math.min(
    100,
    safeDivide(outMillions * 100, gpuCapacityOutputMillions, 0),
  );

  // Break-even output millions (assuming current input:output ratio)
  const ratioInToOut =
    outMillions > 0 ? safeDivide(inMillions, outMillions, 3) : 3;
  const blendedCostPer1MOutputEq =
    cloudModel.outputPer1M + ratioInToOut * cloudModel.inputPer1M;
  const breakEvenOutputMillions = safeDivide(
    gpuTotalMonthly,
    blendedCostPer1MOutputEq,
    0,
  );

  const diff = Math.abs(gpuTotalMonthly - cloudApiMonthly);
  const cheaperOption =
    diff < 0.01
      ? "Tie"
      : gpuTotalMonthly < cloudApiMonthly
        ? "Self-Hosted GPU"
        : "Cloud API";

  return {
    gpuLabel: `${count}× ${gpu.label}`,
    cloudModelName: `${cloudModel.provider} ${cloudModel.name}`,
    gpuComputeMonthly: roundTo(gpuComputeMonthly, 2),
    gpuTotalMonthly: roundTo(gpuTotalMonthly, 2),
    cloudApiMonthly: roundTo(cloudApiMonthly, 2),
    cheaperOption,
    monthlySavings: roundTo(diff, 2),
    annualSavings: roundTo(diff * 12, 2),
    gpuCapacityOutputMillions: roundTo(gpuCapacityOutputMillions, 1),
    estimatedUtilizationPercent: roundTo(estimatedUtilizationPercent, 1),
    breakEvenOutputMillions: roundTo(breakEvenOutputMillions, 1),
  };
}
