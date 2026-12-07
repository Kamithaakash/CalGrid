import { z } from "zod";
import { roundTo, safeDivide, safeNumber } from "@/lib/formatters";
import { clampedNumberParam } from "@/lib/validation/query-params";

export interface FreelanceRateInput {
  targetAnnualTakeHomeUsd: number;
  usTaxBufferPercent: number;
  monthlyOverheadUsd: number;
  billableHoursPerWeek: number;
  vacationWeeksPerYear: number;
  retainerHoursPerMonth: number;
  retainerDiscountPercent: number;
}

export const DEFAULT_FREELANCE_RATE_INPUT: FreelanceRateInput = {
  targetAnnualTakeHomeUsd: 140_000,
  usTaxBufferPercent: 30,
  monthlyOverheadUsd: 1_200,
  billableHoursPerWeek: 28,
  vacationWeeksPerYear: 4,
  retainerHoursPerMonth: 40,
  retainerDiscountPercent: 10,
};

export const freelanceRateQuerySchema = z.object({
  targetAnnualTakeHomeUsd: clampedNumberParam(
    10_000,
    2_000_000,
    DEFAULT_FREELANCE_RATE_INPUT.targetAnnualTakeHomeUsd,
  ),
  usTaxBufferPercent: clampedNumberParam(
    0,
    60,
    DEFAULT_FREELANCE_RATE_INPUT.usTaxBufferPercent,
  ),
  monthlyOverheadUsd: clampedNumberParam(
    0,
    50_000,
    DEFAULT_FREELANCE_RATE_INPUT.monthlyOverheadUsd,
  ),
  billableHoursPerWeek: clampedNumberParam(
    5,
    60,
    DEFAULT_FREELANCE_RATE_INPUT.billableHoursPerWeek,
  ),
  vacationWeeksPerYear: clampedNumberParam(
    0,
    26,
    DEFAULT_FREELANCE_RATE_INPUT.vacationWeeksPerYear,
  ),
  retainerHoursPerMonth: clampedNumberParam(
    5,
    160,
    DEFAULT_FREELANCE_RATE_INPUT.retainerHoursPerMonth,
  ),
  retainerDiscountPercent: clampedNumberParam(
    0,
    30,
    DEFAULT_FREELANCE_RATE_INPUT.retainerDiscountPercent,
  ),
});

export interface FreelanceRateResult {
  workingWeeksPerYear: number;
  billableHoursPerYear: number;
  annualOverheadUsd: number;
  annualTaxReserveUsd: number;
  requiredGrossRevenueUsd: number;
  minimumHourlyRateUsd: number;
  recommendedDayRateUsd: number;
  monthlyRetainerUsd: number;
  effectiveRetainerHourlyUsd: number;
}

export function calculateFreelanceRate(
  input: FreelanceRateInput,
): FreelanceRateResult {
  const takeHome = Math.max(0, safeNumber(input.targetAnnualTakeHomeUsd, 0));
  const taxRate =
    Math.min(60, Math.max(0, safeNumber(input.usTaxBufferPercent, 0))) / 100;
  const monthlyOverhead = Math.max(0, safeNumber(input.monthlyOverheadUsd, 0));
  const billablePerWeek = Math.max(
    1,
    safeNumber(input.billableHoursPerWeek, 28),
  );
  const vacationWeeks = Math.min(
    50,
    Math.max(0, safeNumber(input.vacationWeeksPerYear, 4)),
  );
  const retainerHrs = Math.max(1, safeNumber(input.retainerHoursPerMonth, 40));
  const retainerDiscount =
    Math.min(30, Math.max(0, safeNumber(input.retainerDiscountPercent, 0))) / 100;

  const workingWeeks = Math.max(1, 52 - vacationWeeks);
  const billableHoursPerYear = workingWeeks * billablePerWeek;
  const annualOverhead = monthlyOverhead * 12;

  // Gross revenue must cover take-home after tax plus deductible business overhead
  const preTaxProfitNeeded = safeDivide(takeHome, 1 - taxRate, takeHome);
  const annualTaxReserve = Math.max(0, preTaxProfitNeeded - takeHome);
  const requiredGrossRevenue = preTaxProfitNeeded + annualOverhead;

  const minimumHourlyRate = safeDivide(
    requiredGrossRevenue,
    billableHoursPerYear,
    0,
  );
  const recommendedDayRate = minimumHourlyRate * 8;
  const effectiveRetainerHourly = minimumHourlyRate * (1 - retainerDiscount);
  const monthlyRetainer = effectiveRetainerHourly * retainerHrs;

  return {
    workingWeeksPerYear: workingWeeks,
    billableHoursPerYear: Math.round(billableHoursPerYear),
    annualOverheadUsd: roundTo(annualOverhead, 2),
    annualTaxReserveUsd: roundTo(annualTaxReserve, 2),
    requiredGrossRevenueUsd: roundTo(requiredGrossRevenue, 2),
    minimumHourlyRateUsd: roundTo(minimumHourlyRate, 2),
    recommendedDayRateUsd: roundTo(recommendedDayRate, 2),
    monthlyRetainerUsd: roundTo(monthlyRetainer, 2),
    effectiveRetainerHourlyUsd: roundTo(effectiveRetainerHourly, 2),
  };
}
