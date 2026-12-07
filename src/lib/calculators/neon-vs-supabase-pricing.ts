import { z } from "zod";
import { SERVERLESS_POSTGRES_RATES } from "@/data/pricing-rates";
import { roundTo, safeDivide, safeNumber } from "@/lib/formatters";
import { clampedNumberParam, enumParam } from "@/lib/validation/query-params";

export const SUPABASE_COMPUTE_TIERS = [
  "micro",
  "small",
  "medium",
  "large",
  "xlarge",
] as const;

export type SupabaseComputeTier = (typeof SUPABASE_COMPUTE_TIERS)[number];

export interface NeonVsSupabaseInput {
  storageGb: number;
  neonActiveCuHours: number;
  neonBranches: number;
  supabaseComputeTier: SupabaseComputeTier;
  monthlyEgressGb: number;
}

export const DEFAULT_NEON_VS_SUPABASE_INPUT: NeonVsSupabaseInput = {
  storageGb: 25,
  neonActiveCuHours: 450,
  neonBranches: 12,
  supabaseComputeTier: "small",
  monthlyEgressGb: 300,
};

export const neonVsSupabaseQuerySchema = z.object({
  storageGb: clampedNumberParam(0, 10_000, DEFAULT_NEON_VS_SUPABASE_INPUT.storageGb),
  neonActiveCuHours: clampedNumberParam(
    0,
    20_000,
    DEFAULT_NEON_VS_SUPABASE_INPUT.neonActiveCuHours,
  ),
  neonBranches: clampedNumberParam(
    1,
    500,
    DEFAULT_NEON_VS_SUPABASE_INPUT.neonBranches,
  ),
  supabaseComputeTier: enumParam(
    SUPABASE_COMPUTE_TIERS,
    DEFAULT_NEON_VS_SUPABASE_INPUT.supabaseComputeTier,
  ),
  monthlyEgressGb: clampedNumberParam(
    0,
    100_000,
    DEFAULT_NEON_VS_SUPABASE_INPUT.monthlyEgressGb,
  ),
});

export interface NeonVsSupabaseResult {
  neonBase: number;
  neonStorageOverage: number;
  neonComputeOverage: number;
  neonBranchOverage: number;
  neonTotal: number;
  supabaseBase: number;
  supabaseComputeAddon: number;
  supabaseStorageOverage: number;
  supabaseEgressOverage: number;
  supabaseTotal: number;
  cheaperProvider: "Neon" | "Supabase" | "Tie";
  monthlyDifference: number;
  annualDifference: number;
  savingsPercent: number;
}

export function calculateNeonVsSupabase(
  input: NeonVsSupabaseInput,
): NeonVsSupabaseResult {
  const n = SERVERLESS_POSTGRES_RATES.neon;
  const s = SERVERLESS_POSTGRES_RATES.supabase;

  const storage = Math.max(0, safeNumber(input.storageGb, 0));
  const cuHours = Math.max(0, safeNumber(input.neonActiveCuHours, 0));
  const branches = Math.max(1, Math.round(safeNumber(input.neonBranches, 1)));
  const egress = Math.max(0, safeNumber(input.monthlyEgressGb, 0));

  // Neon Launch Plan
  const neonBase = n.baseMonthlyUsd;
  const neonStorageOverage =
    Math.max(0, storage - n.includedStorageGb) * n.storageOveragePerGbUsd;
  const neonComputeOverage =
    Math.max(0, cuHours - n.includedCuHours) * n.cuHourOverageUsd;
  const neonBranchOverage =
    Math.max(0, branches - n.includedBranches) * n.extraBranchMonthlyUsd;
  const neonTotal =
    neonBase + neonStorageOverage + neonComputeOverage + neonBranchOverage;

  // Supabase Pro Plan
  const supabaseBase = s.baseMonthlyUsd;
  const tierRate = s.computeTiers[input.supabaseComputeTier].monthlyUsd;
  const supabaseComputeAddon = Math.max(0, tierRate - s.includedComputeCreditUsd);
  const supabaseStorageOverage =
    Math.max(0, storage - s.includedStorageGb) * s.storageOveragePerGbUsd;
  const supabaseEgressOverage =
    Math.max(0, egress - s.includedEgressGb) * s.egressOveragePerGbUsd;
  const supabaseTotal =
    supabaseBase +
    supabaseComputeAddon +
    supabaseStorageOverage +
    supabaseEgressOverage;

  const diff = Math.abs(neonTotal - supabaseTotal);
  const higher = Math.max(neonTotal, supabaseTotal);
  const cheaperProvider =
    diff < 0.01 ? "Tie" : neonTotal < supabaseTotal ? "Neon" : "Supabase";

  return {
    neonBase: roundTo(neonBase, 2),
    neonStorageOverage: roundTo(neonStorageOverage, 2),
    neonComputeOverage: roundTo(neonComputeOverage, 2),
    neonBranchOverage: roundTo(neonBranchOverage, 2),
    neonTotal: roundTo(neonTotal, 2),
    supabaseBase: roundTo(supabaseBase, 2),
    supabaseComputeAddon: roundTo(supabaseComputeAddon, 2),
    supabaseStorageOverage: roundTo(supabaseStorageOverage, 2),
    supabaseEgressOverage: roundTo(supabaseEgressOverage, 2),
    supabaseTotal: roundTo(supabaseTotal, 2),
    cheaperProvider,
    monthlyDifference: roundTo(diff, 2),
    annualDifference: roundTo(diff * 12, 2),
    savingsPercent: roundTo(safeDivide(diff * 100, higher, 0), 1),
  };
}
