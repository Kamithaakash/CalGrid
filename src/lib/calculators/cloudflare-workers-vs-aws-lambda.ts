import { z } from "zod";
import { SERVERLESS_COMPUTE_RATES } from "@/data/pricing-rates";
import { roundTo, safeDivide, safeNumber } from "@/lib/formatters";
import { booleanParam, clampedNumberParam } from "@/lib/validation/query-params";

export interface WorkersVsLambdaInput {
  monthlyRequestsMillions: number;
  avgCpuMs: number;
  avgWallDurationMs: number;
  lambdaMemoryMb: number;
  monthlyEgressGb: number;
  includeApiGateway: boolean;
}

export const DEFAULT_WORKERS_VS_LAMBDA_INPUT: WorkersVsLambdaInput = {
  monthlyRequestsMillions: 50,
  avgCpuMs: 8,
  avgWallDurationMs: 120,
  lambdaMemoryMb: 512,
  monthlyEgressGb: 500,
  includeApiGateway: true,
};

export const workersVsLambdaQuerySchema = z.object({
  monthlyRequestsMillions: clampedNumberParam(
    0,
    10_000,
    DEFAULT_WORKERS_VS_LAMBDA_INPUT.monthlyRequestsMillions,
  ),
  avgCpuMs: clampedNumberParam(1, 500, DEFAULT_WORKERS_VS_LAMBDA_INPUT.avgCpuMs),
  avgWallDurationMs: clampedNumberParam(
    1,
    30_000,
    DEFAULT_WORKERS_VS_LAMBDA_INPUT.avgWallDurationMs,
  ),
  lambdaMemoryMb: clampedNumberParam(
    128,
    10_240,
    DEFAULT_WORKERS_VS_LAMBDA_INPUT.lambdaMemoryMb,
  ),
  monthlyEgressGb: clampedNumberParam(
    0,
    100_000,
    DEFAULT_WORKERS_VS_LAMBDA_INPUT.monthlyEgressGb,
  ),
  includeApiGateway: booleanParam(
    DEFAULT_WORKERS_VS_LAMBDA_INPUT.includeApiGateway,
  ),
});

export interface WorkersVsLambdaResult {
  workersBase: number;
  workersRequestOverage: number;
  workersCpuOverage: number;
  workersTotal: number;
  lambdaRequestCost: number;
  lambdaComputeCost: number;
  lambdaApiGatewayCost: number;
  lambdaEgressCost: number;
  lambdaTotal: number;
  cheaperProvider: "Cloudflare Workers" | "AWS Lambda" | "Tie";
  monthlySavings: number;
  annualSavings: number;
  savingsPercent: number;
}

export function calculateWorkersVsLambda(
  input: WorkersVsLambdaInput,
): WorkersVsLambdaResult {
  const cf = SERVERLESS_COMPUTE_RATES.cloudflareWorkers;
  const aws = SERVERLESS_COMPUTE_RATES.awsLambda;

  const reqMillions = Math.max(0, safeNumber(input.monthlyRequestsMillions, 0));
  const totalRequests = reqMillions * 1_000_000;
  const cpuMs = Math.max(0, safeNumber(input.avgCpuMs, 0));
  const wallMs = Math.max(0, safeNumber(input.avgWallDurationMs, 0));
  const memMb = Math.max(128, safeNumber(input.lambdaMemoryMb, 512));
  const egressGb = Math.max(0, safeNumber(input.monthlyEgressGb, 0));

  // Cloudflare Workers Paid
  const workersBase = totalRequests > 0 ? cf.baseMonthlyUsd : 0;
  const billableCfReq = Math.max(0, totalRequests - cf.includedRequests);
  const workersRequestOverage =
    (billableCfReq / 1_000_000) * cf.perMillionRequestsUsd;
  const totalCpuMs = totalRequests * cpuMs;
  const billableCpuMs = Math.max(0, totalCpuMs - cf.includedCpuMs);
  const workersCpuOverage = (billableCpuMs / 1_000_000) * cf.perMillionCpuMsUsd;
  const workersTotal = workersBase + workersRequestOverage + workersCpuOverage;

  // AWS Lambda + optional HTTP API Gateway + Egress
  const billableAwsReq = Math.max(0, totalRequests - aws.freeRequests);
  const lambdaRequestCost =
    (billableAwsReq / 1_000_000) * aws.perMillionRequestsUsd;
  const totalGbSeconds = totalRequests * (wallMs / 1_000) * (memMb / 1_024);
  const billableGbSeconds = Math.max(0, totalGbSeconds - aws.freeGbSeconds);
  const lambdaComputeCost = billableGbSeconds * aws.perGbSecondUsd;
  const lambdaApiGatewayCost = input.includeApiGateway
    ? reqMillions * aws.apiGatewayPerMillionUsd
    : 0;
  const billableEgressGb = Math.max(0, egressGb - aws.freeEgressGb);
  const lambdaEgressCost = billableEgressGb * aws.egressPerGbUsd;
  const lambdaTotal =
    lambdaRequestCost +
    lambdaComputeCost +
    lambdaApiGatewayCost +
    lambdaEgressCost;

  const diff = Math.abs(workersTotal - lambdaTotal);
  const higher = Math.max(workersTotal, lambdaTotal);
  const cheaperProvider =
    diff < 0.01
      ? "Tie"
      : workersTotal < lambdaTotal
        ? "Cloudflare Workers"
        : "AWS Lambda";

  return {
    workersBase: roundTo(workersBase, 2),
    workersRequestOverage: roundTo(workersRequestOverage, 2),
    workersCpuOverage: roundTo(workersCpuOverage, 2),
    workersTotal: roundTo(workersTotal, 2),
    lambdaRequestCost: roundTo(lambdaRequestCost, 2),
    lambdaComputeCost: roundTo(lambdaComputeCost, 2),
    lambdaApiGatewayCost: roundTo(lambdaApiGatewayCost, 2),
    lambdaEgressCost: roundTo(lambdaEgressCost, 2),
    lambdaTotal: roundTo(lambdaTotal, 2),
    cheaperProvider,
    monthlySavings: roundTo(diff, 2),
    annualSavings: roundTo(diff * 12, 2),
    savingsPercent: roundTo(safeDivide(diff * 100, higher, 0), 1),
  };
}
