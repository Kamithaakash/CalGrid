import { z } from "zod";
import { roundTo, safeDivide, safeNumber } from "@/lib/formatters";
import { clampedNumberParam } from "@/lib/validation/query-params";

export interface SaasChurnInput {
  startingMrrUsd: number;
  monthlyNewMrrUsd: number;
  monthlyChurnPercent: number;
  monthlyExpansionPercent: number;
}

export const DEFAULT_SAAS_CHURN_INPUT: SaasChurnInput = {
  startingMrrUsd: 25_000,
  monthlyNewMrrUsd: 4_000,
  monthlyChurnPercent: 5,
  monthlyExpansionPercent: 1.5,
};

export const saasChurnQuerySchema = z.object({
  startingMrrUsd: clampedNumberParam(
    0,
    50_000_000,
    DEFAULT_SAAS_CHURN_INPUT.startingMrrUsd,
  ),
  monthlyNewMrrUsd: clampedNumberParam(
    0,
    10_000_000,
    DEFAULT_SAAS_CHURN_INPUT.monthlyNewMrrUsd,
  ),
  monthlyChurnPercent: clampedNumberParam(
    0,
    50,
    DEFAULT_SAAS_CHURN_INPUT.monthlyChurnPercent,
  ),
  monthlyExpansionPercent: clampedNumberParam(
    0,
    30,
    DEFAULT_SAAS_CHURN_INPUT.monthlyExpansionPercent,
  ),
});

export interface SaasChurnResult {
  month12MrrWithChurn: number;
  month12MrrZeroChurn: number;
  mrrGapAtMonth12: number;
  cumulative12MonthRevenueWithChurn: number;
  cumulative12MonthRevenueZeroChurn: number;
  cumulativeRevenueLostToChurn: number;
  impliedArrLostAtMonth12: number;
  annualizedChurnPercent: number;
  netRevenueRetentionPercent: number;
  avgCustomerLifetimeMonths: number;
}

export function calculateSaasChurn(input: SaasChurnInput): SaasChurnResult {
  const startMrr = Math.max(0, safeNumber(input.startingMrrUsd, 0));
  const newMrr = Math.max(0, safeNumber(input.monthlyNewMrrUsd, 0));
  const churnRate =
    Math.min(50, Math.max(0, safeNumber(input.monthlyChurnPercent, 0))) / 100;
  const expansionRate =
    Math.min(30, Math.max(0, safeNumber(input.monthlyExpansionPercent, 0))) / 100;

  let mrrWithChurn = startMrr;
  let mrrZeroChurn = startMrr;
  let cumWithChurn = 0;
  let cumZeroChurn = 0;

  for (let m = 1; m <= 12; m++) {
    mrrWithChurn = Math.max(
      0,
      mrrWithChurn * (1 - churnRate + expansionRate) + newMrr,
    );
    mrrZeroChurn = mrrZeroChurn * (1 + expansionRate) + newMrr;
    cumWithChurn += mrrWithChurn;
    cumZeroChurn += mrrZeroChurn;
  }

  const mrrGap = Math.max(0, mrrZeroChurn - mrrWithChurn);
  const cumulativeLost = Math.max(0, cumZeroChurn - cumWithChurn);
  const annualizedChurn = (1 - (1 - churnRate) ** 12) * 100;
  const monthlyNrr = 1 - churnRate + expansionRate;
  const annualNrr = monthlyNrr ** 12 * 100;
  const avgLifetimeMonths = churnRate > 0 ? safeDivide(1, churnRate, 0) : 0;

  return {
    month12MrrWithChurn: roundTo(mrrWithChurn, 2),
    month12MrrZeroChurn: roundTo(mrrZeroChurn, 2),
    mrrGapAtMonth12: roundTo(mrrGap, 2),
    cumulative12MonthRevenueWithChurn: roundTo(cumWithChurn, 2),
    cumulative12MonthRevenueZeroChurn: roundTo(cumZeroChurn, 2),
    cumulativeRevenueLostToChurn: roundTo(cumulativeLost, 2),
    impliedArrLostAtMonth12: roundTo(mrrGap * 12, 2),
    annualizedChurnPercent: roundTo(annualizedChurn, 1),
    netRevenueRetentionPercent: roundTo(annualNrr, 1),
    avgCustomerLifetimeMonths: roundTo(avgLifetimeMonths, 1),
  };
}
