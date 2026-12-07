import { z } from "zod";
import { roundTo, safeDivide, safeNumber } from "@/lib/formatters";
import { clampedNumberParam, enumParam } from "@/lib/validation/query-params";

export const COMMITMENT_TERMS = [
  "oneYearNoUpfront",
  "oneYearAllUpfront",
  "threeYearNoUpfront",
  "threeYearAllUpfront",
] as const;

export type CommitmentTerm = (typeof COMMITMENT_TERMS)[number];

export const COMMITMENT_DISCOUNTS: Record<
  CommitmentTerm,
  { label: string; discountPercent: number; years: 1 | 3 }
> = {
  oneYearNoUpfront: { label: "1-Year No Upfront (Savings Plan)", discountPercent: 36, years: 1 },
  oneYearAllUpfront: { label: "1-Year All Upfront (Reserved)", discountPercent: 41, years: 1 },
  threeYearNoUpfront: { label: "3-Year No Upfront (Savings Plan)", discountPercent: 54, years: 3 },
  threeYearAllUpfront: { label: "3-Year All Upfront (Reserved)", discountPercent: 62, years: 3 },
};

export interface CloudRiSavingsInput {
  monthlyOnDemandSpendUsd: number;
  coveragePercent: number;
  commitmentTerm: CommitmentTerm;
  utilizationPercent: number;
}

export const DEFAULT_CLOUD_RI_INPUT: CloudRiSavingsInput = {
  monthlyOnDemandSpendUsd: 15_000,
  coveragePercent: 70,
  commitmentTerm: "oneYearNoUpfront",
  utilizationPercent: 95,
};

export const cloudRiQuerySchema = z.object({
  monthlyOnDemandSpendUsd: clampedNumberParam(
    0,
    50_000_000,
    DEFAULT_CLOUD_RI_INPUT.monthlyOnDemandSpendUsd,
  ),
  coveragePercent: clampedNumberParam(
    0,
    100,
    DEFAULT_CLOUD_RI_INPUT.coveragePercent,
  ),
  commitmentTerm: enumParam(
    COMMITMENT_TERMS,
    DEFAULT_CLOUD_RI_INPUT.commitmentTerm,
  ),
  utilizationPercent: clampedNumberParam(
    10,
    100,
    DEFAULT_CLOUD_RI_INPUT.utilizationPercent,
  ),
});

export interface CloudRiSavingsResult {
  termLabel: string;
  headlineDiscountPercent: number;
  annualOnDemandSpend: number;
  annualCommittedTotal: number;
  annualNetSavings: number;
  threeYearProjectedSavings: number;
  effectiveBlendedDiscountPercent: number;
  unusedCommitmentWasteAnnual: number;
  breakEvenUtilizationPercent: number;
}

export function calculateCloudRiSavings(
  input: CloudRiSavingsInput,
): CloudRiSavingsResult {
  const term = COMMITMENT_DISCOUNTS[input.commitmentTerm];
  const monthlySpend = Math.max(0, safeNumber(input.monthlyOnDemandSpendUsd, 0));
  const coverage =
    Math.min(100, Math.max(0, safeNumber(input.coveragePercent, 0))) / 100;
  const utilization =
    Math.min(100, Math.max(10, safeNumber(input.utilizationPercent, 95))) / 100;
  const discount = term.discountPercent / 100;

  const annualOnDemandSpend = monthlySpend * 12;
  const coveredOnDemandAnnual = annualOnDemandSpend * coverage;
  const uncoveredOnDemandAnnual = annualOnDemandSpend - coveredOnDemandAnnual;

  // Committed spend billed regardless of utilization; under-utilization creates waste
  const discountedRateAnnual = coveredOnDemandAnnual * (1 - discount);
  // If utilization < 100%, the commitment only covers `utilization` of that capacity, so excess is paid unused
  const effectiveAnnualCommittedCost = safeDivide(
    discountedRateAnnual,
    utilization,
    discountedRateAnnual,
  );
  const unusedWaste = Math.max(
    0,
    effectiveAnnualCommittedCost - discountedRateAnnual,
  );

  const annualCommittedTotal = uncoveredOnDemandAnnual + effectiveAnnualCommittedCost;
  const annualNetSavings = annualOnDemandSpend - annualCommittedTotal;
  const effectiveBlendedDiscount =
    annualOnDemandSpend > 0
      ? safeDivide(annualNetSavings * 100, annualOnDemandSpend, 0)
      : 0;
  const breakEvenUtilization = (1 - discount) * 100;

  return {
    termLabel: term.label,
    headlineDiscountPercent: term.discountPercent,
    annualOnDemandSpend: roundTo(annualOnDemandSpend, 2),
    annualCommittedTotal: roundTo(annualCommittedTotal, 2),
    annualNetSavings: roundTo(annualNetSavings, 2),
    threeYearProjectedSavings: roundTo(annualNetSavings * 3, 2),
    effectiveBlendedDiscountPercent: roundTo(effectiveBlendedDiscount, 1),
    unusedCommitmentWasteAnnual: roundTo(unusedWaste, 2),
    breakEvenUtilizationPercent: roundTo(breakEvenUtilization, 1),
  };
}
