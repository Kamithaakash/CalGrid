import { z } from "zod";
import { VERCEL_PRO_RATES } from "@/data/pricing-rates";
import { roundTo, safeNumber } from "@/lib/formatters";
import { clampedNumberParam } from "@/lib/validation/query-params";

export interface VercelOverageInput {
  teamSeats: number;
  monthlyBandwidthGb: number;
  monthlyEdgeRequestsMillions: number;
  monthlyFunctionGbHours: number;
  monthlyImageTransformationsK: number;
}

export const DEFAULT_VERCEL_OVERAGE_INPUT: VercelOverageInput = {
  teamSeats: 3,
  monthlyBandwidthGb: 2_500,
  monthlyEdgeRequestsMillions: 25,
  monthlyFunctionGbHours: 1_400,
  monthlyImageTransformationsK: 20,
};

export const vercelOverageQuerySchema = z.object({
  teamSeats: clampedNumberParam(1, 100, DEFAULT_VERCEL_OVERAGE_INPUT.teamSeats),
  monthlyBandwidthGb: clampedNumberParam(
    0,
    500_000,
    DEFAULT_VERCEL_OVERAGE_INPUT.monthlyBandwidthGb,
  ),
  monthlyEdgeRequestsMillions: clampedNumberParam(
    0,
    5_000,
    DEFAULT_VERCEL_OVERAGE_INPUT.monthlyEdgeRequestsMillions,
  ),
  monthlyFunctionGbHours: clampedNumberParam(
    0,
    500_000,
    DEFAULT_VERCEL_OVERAGE_INPUT.monthlyFunctionGbHours,
  ),
  monthlyImageTransformationsK: clampedNumberParam(
    0,
    50_000,
    DEFAULT_VERCEL_OVERAGE_INPUT.monthlyImageTransformationsK,
  ),
});

export interface VercelOverageResult {
  seatsCost: number;
  bandwidthOverageCost: number;
  edgeRequestsOverageCost: number;
  functionOverageCost: number;
  imageOverageCost: number;
  totalOverageCost: number;
  monthlyTotal: number;
  annualTotal: number;
  cloudflarePagesComparisonMonthly: number;
  annualSavingsOnCloudflare: number;
}

export function calculateVercelOverage(
  input: VercelOverageInput,
): VercelOverageResult {
  const r = VERCEL_PRO_RATES;

  const seats = Math.max(1, Math.round(safeNumber(input.teamSeats, 1)));
  const bwGb = Math.max(0, safeNumber(input.monthlyBandwidthGb, 0));
  const edgeReqM = Math.max(0, safeNumber(input.monthlyEdgeRequestsMillions, 0));
  const fnGbHrs = Math.max(0, safeNumber(input.monthlyFunctionGbHours, 0));
  const imgK = Math.max(0, safeNumber(input.monthlyImageTransformationsK, 0));

  const seatsCost = seats * r.seatMonthlyUsd;

  const overageBwGb = Math.max(0, bwGb - r.includedFastDataTransferGb);
  const bandwidthOverageCost = overageBwGb * r.overageFastDataTransferPerGbUsd;

  const overageEdgeM = Math.max(0, edgeReqM - r.includedEdgeRequests / 1_000_000);
  const edgeRequestsOverageCost = overageEdgeM * r.overageEdgeRequestsPer1MUsd;

  const overageFnGbHrs = Math.max(0, fnGbHrs - r.includedFunctionGbHours);
  const functionOverageCost = overageFnGbHrs * r.overageFunctionGbHourUsd;

  const overageImgK = Math.max(0, imgK - r.includedImageTransformations / 1_000);
  const imageOverageCost = overageImgK * r.overageImagePer1kUsd;

  const totalOverageCost =
    bandwidthOverageCost +
    edgeRequestsOverageCost +
    functionOverageCost +
    imageOverageCost;
  const monthlyTotal = seatsCost + totalOverageCost;

  // Static export on Cloudflare Pages has $0 bandwidth and $0 per-seat cost on Free tier ($5/mo Workers Paid if dynamic)
  const cloudflarePagesComparisonMonthly = fnGbHrs > 0 ? 5 : 0;
  const annualSavingsOnCloudflare = Math.max(
    0,
    (monthlyTotal - cloudflarePagesComparisonMonthly) * 12,
  );

  return {
    seatsCost: roundTo(seatsCost, 2),
    bandwidthOverageCost: roundTo(bandwidthOverageCost, 2),
    edgeRequestsOverageCost: roundTo(edgeRequestsOverageCost, 2),
    functionOverageCost: roundTo(functionOverageCost, 2),
    imageOverageCost: roundTo(imageOverageCost, 2),
    totalOverageCost: roundTo(totalOverageCost, 2),
    monthlyTotal: roundTo(monthlyTotal, 2),
    annualTotal: roundTo(monthlyTotal * 12, 2),
    cloudflarePagesComparisonMonthly,
    annualSavingsOnCloudflare: roundTo(annualSavingsOnCloudflare, 2),
  };
}
