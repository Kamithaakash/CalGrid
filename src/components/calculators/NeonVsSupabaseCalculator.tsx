"use client";

import { useMemo, useState } from "react";
import { SERVERLESS_POSTGRES_RATES } from "@/data/pricing-rates";
import {
  DEFAULT_NEON_VS_SUPABASE_INPUT,
  calculateNeonVsSupabase,
  neonVsSupabaseQuerySchema,
  type NeonVsSupabaseInput,
  type SupabaseComputeTier,
} from "@/lib/calculators/neon-vs-supabase-pricing";
import { formatPercent, formatUSD } from "@/lib/formatters";
import {
  useCalculatorUrlState,
  useDebouncedUrlSync,
} from "@/lib/validation/use-url-state";
import {
  BreakdownTable,
  CalculatorShell,
  PresetButtonGroup,
  ResultMetricCard,
  ShareEstimateButton,
  SliderInputPair,
} from "@/components/ui";

type PresetId = "burstyMvp" | "saasProd" | "highTraffic";

const PRESETS: Record<PresetId, NeonVsSupabaseInput> = {
  burstyMvp: {
    storageGb: 10,
    neonActiveCuHours: 200,
    neonBranches: 8,
    supabaseComputeTier: "micro",
    monthlyEgressGb: 100,
  },
  saasProd: {
    storageGb: 25,
    neonActiveCuHours: 450,
    neonBranches: 12,
    supabaseComputeTier: "small",
    monthlyEgressGb: 300,
  },
  highTraffic: {
    storageGb: 150,
    neonActiveCuHours: 1_800,
    neonBranches: 25,
    supabaseComputeTier: "large",
    monthlyEgressGb: 1_200,
  },
};

export function NeonVsSupabaseCalculator() {
  const {
    state: input,
    hasInitialQuery,
    setState: setInput,
    resetState,
  } = useCalculatorUrlState(
    neonVsSupabaseQuerySchema,
    DEFAULT_NEON_VS_SUPABASE_INPUT,
  );
  const [selectedPreset, setSelectedPreset] = useState<PresetId | undefined>(
    "saasProd",
  );
  const activePreset =
    hasInitialQuery && selectedPreset === "saasProd"
      ? undefined
      : selectedPreset;

  const shareParams = useMemo(
    () => ({
      storageGb: input.storageGb,
      neonActiveCuHours: input.neonActiveCuHours,
      neonBranches: input.neonBranches,
      supabaseComputeTier: input.supabaseComputeTier,
      monthlyEgressGb: input.monthlyEgressGb,
    }),
    [input],
  );

  useDebouncedUrlSync(shareParams);

  const result = useMemo(() => calculateNeonVsSupabase(input), [input]);

  const updateField = <K extends keyof NeonVsSupabaseInput>(
    key: K,
    value: NeonVsSupabaseInput[K],
  ) => {
    setSelectedPreset(undefined);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const maxCost = Math.max(0.0001, result.neonTotal, result.supabaseTotal);

  return (
    <CalculatorShell
      ariaLabel="Serverless Postgres Pricing Calculator: Neon vs. Supabase"
      title="Database Storage, Compute & Egress"
      onReset={() => {
        setSelectedPreset("saasProd");
        resetState();
      }}
      presets={
        <PresetButtonGroup<PresetId>
          label="Database workload presets"
          selectedId={activePreset}
          onSelect={(id) => {
            setSelectedPreset(id);
            setInput(PRESETS[id]);
          }}
          options={[
            { id: "burstyMvp", label: "Early MVP (10GB, Scale-to-Zero)" },
            { id: "saasProd", label: "Growth SaaS (25GB, Small Compute)" },
            { id: "highTraffic", label: "High-Traffic App (150GB, Large)" },
          ]}
        />
      }
      inputs={
        <>
          <SliderInputPair
            id="pg-storage"
            label="Database Storage Size"
            value={input.storageGb}
            min={0}
            max={1_000}
            step={5}
            suffix="GB"
            helperText="Neon Launch includes 10GB ($0.35/GB extra); Supabase Pro includes 8GB ($0.125/GB extra)."
            onChange={(v) => updateField("storageGb", v)}
          />

          <SliderInputPair
            id="pg-neon-cu"
            label="Neon Active Compute Hours (CU-Hours / Mo)"
            value={input.neonActiveCuHours}
            min={0}
            max={5_000}
            step={50}
            suffix="CUh"
            helperText="300 CU-hours included on Neon Launch; overage is $0.16/CU-hour (scales to zero when idle)."
            onChange={(v) => updateField("neonActiveCuHours", v)}
          />

          <SliderInputPair
            id="pg-neon-branches"
            label="Neon Preview / Dev Branches"
            value={input.neonBranches}
            min={1}
            max={100}
            step={1}
            helperText="10 database branches included; extra branches billed at $1.50/month each."
            onChange={(v) => updateField("neonBranches", v)}
          />

          <div className="space-y-1.5">
            <label
              htmlFor="pg-supabase-tier"
              className="block text-sm font-medium text-slate-900"
            >
              Supabase Dedicated Compute Instance
            </label>
            <select
              id="pg-supabase-tier"
              value={input.supabaseComputeTier}
              onChange={(e) =>
                updateField(
                  "supabaseComputeTier",
                  e.target.value as SupabaseComputeTier,
                )
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25"
            >
              {Object.entries(SERVERLESS_POSTGRES_RATES.supabase.computeTiers).map(
                ([key, tier]) => (
                  <option key={key} value={key}>
                    {tier.label} — ${tier.monthlyUsd}/mo (before $10 Pro credit)
                  </option>
                ),
              )}
            </select>
          </div>

          <SliderInputPair
            id="pg-egress"
            label="Monthly Database Egress (Supabase)"
            value={input.monthlyEgressGb}
            min={0}
            max={5_000}
            step={25}
            suffix="GB"
            helperText="Supabase Pro includes 250GB egress; overage is $0.09/GB."
            onChange={(v) => updateField("monthlyEgressGb", v)}
          />
        </>
      }
      results={
        <>
          <div className="space-y-3">
            <ResultMetricCard
              label={
                result.cheaperProvider === "Tie"
                  ? "Monthly Cost Difference"
                  : `${result.cheaperProvider} Saves`
              }
              value={`${formatUSD(result.monthlyDifference)}/mo`}
              sublabel={`${formatPercent(result.savingsPercent)} cheaper · ${formatUSD(result.annualDifference, { whole: true })}/year difference`}
              variant="positive"
            />

            <BreakdownTable
              caption="Neon vs. Supabase monthly Postgres bill comparison"
              rows={[
                {
                  id: "neon",
                  label: "Neon Postgres (Launch)",
                  detail: `Base ${formatUSD(result.neonBase)} + Storage ${formatUSD(result.neonStorageOverage)} + Compute ${formatUSD(result.neonComputeOverage)} + Branches ${formatUSD(result.neonBranchOverage)}`,
                  amount: `${formatUSD(result.neonTotal)}/mo`,
                  sharePercent: (result.neonTotal / maxCost) * 100,
                  highlight: result.cheaperProvider === "Neon",
                },
                {
                  id: "supabase",
                  label: "Supabase Postgres (Pro)",
                  detail: `Base ${formatUSD(result.supabaseBase)} + Compute ${formatUSD(result.supabaseComputeAddon)} + Storage ${formatUSD(result.supabaseStorageOverage)} + Egress ${formatUSD(result.supabaseEgressOverage)}`,
                  amount: `${formatUSD(result.supabaseTotal)}/mo`,
                  sharePercent: (result.supabaseTotal / maxCost) * 100,
                  highlight: result.cheaperProvider === "Supabase",
                },
              ]}
            />
          </div>

          <ShareEstimateButton params={shareParams} />
        </>
      }
      footer="Compares Neon Launch ($19/mo) vs. Supabase Pro ($25/mo with $10 compute credit). Supabase also bundles Auth, Realtime, and Storage within the Pro plan."
    />
  );
}
