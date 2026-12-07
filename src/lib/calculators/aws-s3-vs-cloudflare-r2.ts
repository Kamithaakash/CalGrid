import { z } from "zod";
import { OBJECT_STORAGE_RATES } from "@/data/pricing-rates";
import { roundTo, safeDivide, safeNumber } from "@/lib/formatters";
import { clampedNumberParam } from "@/lib/validation/query-params";

export interface S3VsR2Input {
  storageGb: number;
  monthlyEgressGb: number;
  classAOperationsMillions: number;
  classBOperationsMillions: number;
}

export const DEFAULT_S3_VS_R2_INPUT: S3VsR2Input = {
  storageGb: 2_000,
  monthlyEgressGb: 5_000,
  classAOperationsMillions: 2,
  classBOperationsMillions: 20,
};

export const s3VsR2QuerySchema = z.object({
  storageGb: clampedNumberParam(0, 1_000_000, DEFAULT_S3_VS_R2_INPUT.storageGb),
  monthlyEgressGb: clampedNumberParam(
    0,
    1_000_000,
    DEFAULT_S3_VS_R2_INPUT.monthlyEgressGb,
  ),
  classAOperationsMillions: clampedNumberParam(
    0,
    10_000,
    DEFAULT_S3_VS_R2_INPUT.classAOperationsMillions,
  ),
  classBOperationsMillions: clampedNumberParam(
    0,
    50_000,
    DEFAULT_S3_VS_R2_INPUT.classBOperationsMillions,
  ),
});

export interface S3VsR2Result {
  s3StorageCost: number;
  s3OpsCost: number;
  s3EgressCost: number;
  s3Total: number;
  r2StorageCost: number;
  r2OpsCost: number;
  r2EgressCost: number;
  r2Total: number;
  cheaperProvider: "Cloudflare R2" | "AWS S3" | "Tie";
  monthlySavings: number;
  annualSavings: number;
  savingsPercent: number;
}

export function calculateS3VsR2(input: S3VsR2Input): S3VsR2Result {
  const s3 = OBJECT_STORAGE_RATES.awsS3;
  const r2 = OBJECT_STORAGE_RATES.cloudflareR2;

  const storage = Math.max(0, safeNumber(input.storageGb, 0));
  const egress = Math.max(0, safeNumber(input.monthlyEgressGb, 0));
  const classAM = Math.max(0, safeNumber(input.classAOperationsMillions, 0));
  const classBM = Math.max(0, safeNumber(input.classBOperationsMillions, 0));

  // AWS S3 Standard
  const s3StorageCost = storage * s3.storagePerGbMonth;
  const s3OpsCost = classAM * s3.classAPer1M + classBM * s3.classBPer1M;
  const s3EgressCost = Math.max(0, egress - s3.freeEgressGb) * s3.egressPerGb;
  const s3Total = s3StorageCost + s3OpsCost + s3EgressCost;

  // Cloudflare R2
  const r2StorageCost =
    Math.max(0, storage - r2.freeStorageGb) * r2.storagePerGbMonth;
  const r2ClassABillable = Math.max(0, classAM - r2.freeClassA / 1_000_000);
  const r2ClassBBillable = Math.max(0, classBM - r2.freeClassB / 1_000_000);
  const r2OpsCost =
    r2ClassABillable * r2.classAPer1M + r2ClassBBillable * r2.classBPer1M;
  const r2EgressCost = 0;
  const r2Total = r2StorageCost + r2OpsCost;

  const diff = Math.abs(s3Total - r2Total);
  const higher = Math.max(s3Total, r2Total);
  const cheaperProvider =
    diff < 0.01 ? "Tie" : r2Total < s3Total ? "Cloudflare R2" : "AWS S3";

  return {
    s3StorageCost: roundTo(s3StorageCost, 2),
    s3OpsCost: roundTo(s3OpsCost, 2),
    s3EgressCost: roundTo(s3EgressCost, 2),
    s3Total: roundTo(s3Total, 2),
    r2StorageCost: roundTo(r2StorageCost, 2),
    r2OpsCost: roundTo(r2OpsCost, 2),
    r2EgressCost,
    r2Total: roundTo(r2Total, 2),
    cheaperProvider,
    monthlySavings: roundTo(diff, 2),
    annualSavings: roundTo(diff * 12, 2),
    savingsPercent: roundTo(safeDivide(diff * 100, higher, 0), 1),
  };
}
