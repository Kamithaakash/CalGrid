"use client";

import { useMemo, useState } from "react";
import {
  COMMITMENT_DISCOUNTS,
  COMMITMENT_TERMS,
  DEFAULT_CLOUD_RI_INPUT,
  calculateCloudRiSavings,
  cloudRiQuerySchema,
  type CloudRiSavingsInput,
  type CommitmentTerm,
} from "@/lib/calculators/cloud-reserved-instance-savings";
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

type PresetId = "startup1Yr" | "growthMix" | "enterprise3Yr";

const PRESETS: Record<PresetId, CloudRiSavingsInput> = {
  startup1Yr: {
    monthlyOnDemandSpendUsd: 8_000,
    coveragePercent: 60,
    commitmentTerm: "oneYearNoUpfront",
    utilizationPercent: 95,
  },
  growthMix: {
    monthlyOnDemandSpendUsd: 15_000,
    coveragePercent: 70,
    commitmentTerm: "oneYearNoUpfront",
    utilizationPercent: 95,
  },
  enterprise3Yr: {
    monthlyOnDemandSpendUsd: 75_000,
    coveragePercent: 80,
    commitmentTerm: "threeYearAllUpfront",
    utilizationPercent: 92,
  },
};

export function CloudRiSavingsCalculator() {
  const {
    state: input,
    hasInitialQuery,
    setState: setInput,
    resetState,
  } = useCalculatorUrlState(cloudRiQuerySchema, DEFAULT_CLOUD_RI_INPUT);
  const [selectedPreset, setSelectedPreset] = useState<PresetId | undefined>(
    "growthMix",
  );
  const activePreset =
    hasInitialQuery && selectedPreset === "growthMix" ? undefined : selectedPreset;

  const shareParams = useMemo(
    () => ({
      monthlyOnDemandSpendUsd: input.monthlyOnDemandSpendUsd,
      coveragePercent: input.coveragePercent,
      commitmentTerm: input.commitmentTerm,
      utilizationPercent: input.utilizationPercent,
    }),
    [input],
  );

  useDebouncedUrlSync(shareParams);
  const result = useMemo(() => calculateCloudRiSavings(input), [input]);

  const updateField = <K extends keyof CloudRiSavingsInput>(
    key: K,
    value: CloudRiSavingsInput[K],
  ) => {
    setSelectedPreset(undefined);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const maxAnnual = Math.max(
    0.0001,
    result.annualOnDemandSpend,
    result.annualCommittedTotal,
  );

  return (
    <CalculatorShell
      ariaLabel="Cloud FinOps ROI & Reserved Instance Savings Calculator"
      title="Cloud Spend & Commitment Strategy"
      onReset={() => {
        setSelectedPreset("growthMix");
        resetState();
      }}
      presets={
        <PresetButtonGroup<PresetId>
          label="FinOps presets"
          selectedId={activePreset}
          onSelect={(id) => {
            setSelectedPreset(id);
            setInput(PRESETS[id]);
          }}
          options={[
            { id: "startup1Yr", label: "Seed ($8K/mo, 1-Yr)" },
            { id: "growthMix", label: "Growth ($15K/mo, 70% Cov)" },
            { id: "enterprise3Yr", label: "Enterprise ($75K/mo, 3-Yr)" },
          ]}
        />
      }
      inputs={
        <>
          <SliderInputPair
            id="ri-spend"
            label="Monthly On-Demand Cloud Compute Spend"
            value={input.monthlyOnDemandSpendUsd}
            min={0}
            max={500_000}
            step={1_000}
            prefix="$"
            helperText="Baseline monthly AWS EC2/RDS, GCP, or Azure compute bill before commitments."
            onChange={(v) => updateField("monthlyOnDemandSpendUsd", v)}
          />

          <div className="space-y-1.5">
            <label
              htmlFor="ri-term"
              className="block text-sm font-medium text-slate-900"
            >
              Commitment Term &amp; Payment Option
            </label>
            <select
              id="ri-term"
              value={input.commitmentTerm}
              onChange={(e) =>
                updateField("commitmentTerm", e.target.value as CommitmentTerm)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25"
            >
              {COMMITMENT_TERMS.map((key) => {
                const item = COMMITMENT_DISCOUNTS[key];
                return (
                  <option key={key} value={key}>
                    {item.label} (~{item.discountPercent}% off)
                  </option>
                );
              })}
            </select>
          </div>

          <SliderInputPair
            id="ri-coverage"
            label="Target Commitment Coverage"
            value={input.coveragePercent}
            min={0}
            max={100}
            step={5}
            suffix="%"
            helperText="FinOps best practice is 65%–80% coverage, leaving peak bursts on-demand."
            onChange={(v) => updateField("coveragePercent", v)}
          />

          <SliderInputPair
            id="ri-utilization"
            label="Expected Commitment Utilization"
            value={input.utilizationPercent}
            min={30}
            max={100}
            step={1}
            suffix="%"
            helperText="Percentage of reserved capacity actively used (below break-even causes net loss)."
            onChange={(v) => updateField("utilizationPercent", v)}
          />
        </>
      }
      results={
        <>
          <div className="space-y-3">
            <ResultMetricCard
              label={
                result.annualNetSavings >= 0
                  ? "Projected Annual Net Savings"
                  : "Projected Annual Net Loss (Over-Committed)"
              }
              value={
                result.annualNetSavings >= 0
                  ? `${formatUSD(result.annualNetSavings, { whole: true })}/yr`
                  : `-${formatUSD(Math.abs(result.annualNetSavings), { whole: true })}/yr`
              }
              sublabel={`3-year impact: ${formatUSD(result.threeYearProjectedSavings, { whole: true })} · Effective discount: ${formatPercent(result.effectiveBlendedDiscountPercent)}`}
              variant={result.annualNetSavings >= 0 ? "positive" : "primary"}
            />

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs font-medium text-slate-600">
                  Break-Even Utilization
                </p>
                <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-slate-900">
                  {formatPercent(result.breakEvenUtilizationPercent)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs font-medium text-slate-600">
                  Unused Waste / Yr
                </p>
                <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-slate-900">
                  {formatUSD(result.unusedCommitmentWasteAnnual, { whole: true })}
                </p>
              </div>
            </div>

            <BreakdownTable
              caption="Annual on-demand vs. committed cloud compute spend"
              rows={[
                {
                  id: "ondemand",
                  label: "100% On-Demand Annual Spend",
                  amount: `${formatUSD(result.annualOnDemandSpend, { whole: true })}/yr`,
                  sharePercent: (result.annualOnDemandSpend / maxAnnual) * 100,
                },
                {
                  id: "committed",
                  label: `${result.termLabel} (${input.coveragePercent}% Cov)`,
                  detail: `Utilization: ${input.utilizationPercent}% · Headline discount: ${result.headlineDiscountPercent}%`,
                  amount: `${formatUSD(result.annualCommittedTotal, { whole: true })}/yr`,
                  sharePercent: (result.annualCommittedTotal / maxAnnual) * 100,
                  highlight: result.annualNetSavings >= 0,
                },
              ]}
            />
          </div>

          <ShareEstimateButton params={shareParams} />
        </>
      }
      footer="Uses typical AWS Compute Savings Plans / Reserved Instance discount benchmarks (36%–62%). GCP Committed Use Discounts (CUDs) and Azure Reservations follow similar curves."
    />
  );
}
