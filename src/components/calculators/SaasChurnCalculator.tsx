"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_SAAS_CHURN_INPUT,
  calculateSaasChurn,
  saasChurnQuerySchema,
  type SaasChurnInput,
} from "@/lib/calculators/saas-churn-mrr";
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

type PresetId = "b2cHighChurn" | "smbSaas" | "enterpriseNrr";

const PRESETS: Record<PresetId, SaasChurnInput> = {
  b2cHighChurn: {
    startingMrrUsd: 15_000,
    monthlyNewMrrUsd: 3_000,
    monthlyChurnPercent: 8,
    monthlyExpansionPercent: 0.5,
  },
  smbSaas: {
    startingMrrUsd: 25_000,
    monthlyNewMrrUsd: 4_000,
    monthlyChurnPercent: 5,
    monthlyExpansionPercent: 1.5,
  },
  enterpriseNrr: {
    startingMrrUsd: 100_000,
    monthlyNewMrrUsd: 12_000,
    monthlyChurnPercent: 1.5,
    monthlyExpansionPercent: 3.0,
  },
};

export function SaasChurnCalculator() {
  const {
    state: input,
    hasInitialQuery,
    setState: setInput,
    resetState,
  } = useCalculatorUrlState(saasChurnQuerySchema, DEFAULT_SAAS_CHURN_INPUT);
  const [selectedPreset, setSelectedPreset] = useState<PresetId | undefined>(
    "smbSaas",
  );
  const activePreset =
    hasInitialQuery && selectedPreset === "smbSaas" ? undefined : selectedPreset;

  const shareParams = useMemo(
    () => ({
      startingMrrUsd: input.startingMrrUsd,
      monthlyNewMrrUsd: input.monthlyNewMrrUsd,
      monthlyChurnPercent: input.monthlyChurnPercent,
      monthlyExpansionPercent: input.monthlyExpansionPercent,
    }),
    [input],
  );

  useDebouncedUrlSync(shareParams);
  const result = useMemo(() => calculateSaasChurn(input), [input]);

  const updateField = <K extends keyof SaasChurnInput>(
    key: K,
    value: SaasChurnInput[K],
  ) => {
    setSelectedPreset(undefined);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const maxMrr = Math.max(
    0.0001,
    result.month12MrrZeroChurn,
    result.month12MrrWithChurn,
  );

  return (
    <CalculatorShell
      ariaLabel="SaaS Churn & MRR Impact Calculator"
      title="MRR Growth & Churn Rates"
      onReset={() => {
        setSelectedPreset("smbSaas");
        resetState();
      }}
      presets={
        <PresetButtonGroup<PresetId>
          label="SaaS stage presets"
          selectedId={activePreset}
          onSelect={(id) => {
            setSelectedPreset(id);
            setInput(PRESETS[id]);
          }}
          options={[
            { id: "b2cHighChurn", label: "Consumer SaaS (8% Churn)" },
            { id: "smbSaas", label: "SMB SaaS (5% Churn)" },
            { id: "enterpriseNrr", label: "Enterprise (1.5% Churn, Net Negative)" },
          ]}
        />
      }
      inputs={
        <>
          <SliderInputPair
            id="churn-start-mrr"
            label="Starting Monthly Recurring Revenue (MRR)"
            value={input.startingMrrUsd}
            min={0}
            max={500_000}
            step={1_000}
            prefix="$"
            helperText="Current baseline MRR at Month 0."
            onChange={(v) => updateField("startingMrrUsd", v)}
          />

          <SliderInputPair
            id="churn-new-mrr"
            label="New MRR Added per Month"
            value={input.monthlyNewMrrUsd}
            min={0}
            max={100_000}
            step={500}
            prefix="$"
            helperText="New subscription MRR acquired each month."
            onChange={(v) => updateField("monthlyNewMrrUsd", v)}
          />

          <SliderInputPair
            id="churn-rate"
            label="Monthly Gross Revenue Churn Rate"
            value={input.monthlyChurnPercent}
            min={0}
            max={25}
            step={0.5}
            suffix="%"
            helperText="Percentage of MRR lost to cancellations and downgrades each month."
            onChange={(v) => updateField("monthlyChurnPercent", v)}
          />

          <SliderInputPair
            id="churn-expansion"
            label="Monthly Expansion MRR Rate"
            value={input.monthlyExpansionPercent}
            min={0}
            max={15}
            step={0.5}
            suffix="%"
            helperText="Upsells, seat additions, and usage expansion from existing customers."
            onChange={(v) => updateField("monthlyExpansionPercent", v)}
          />
        </>
      }
      results={
        <>
          <div className="space-y-3">
            <ResultMetricCard
              label="12-Month Cumulative Revenue Lost to Churn"
              value={formatUSD(result.cumulativeRevenueLostToChurn, { whole: true })}
              sublabel={`Month-12 ARR gap: ${formatUSD(result.impliedArrLostAtMonth12, { whole: true })} · Annualized churn: ${formatPercent(result.annualizedChurnPercent)}`}
              variant="primary"
            />

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs font-medium text-slate-600">Annual NRR</p>
                <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-slate-900">
                  {formatPercent(result.netRevenueRetentionPercent)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs font-medium text-slate-600">
                  Avg Customer Life
                </p>
                <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-slate-900">
                  {result.avgCustomerLifetimeMonths > 0
                    ? `${result.avgCustomerLifetimeMonths} mo`
                    : "∞"}
                </p>
              </div>
            </div>

            <BreakdownTable
              caption="12-month MRR trajectory with churn vs. zero-churn baseline"
              rows={[
                {
                  id: "zero-churn",
                  label: "Month-12 MRR (0% Churn Baseline)",
                  detail: `12-mo cumulative: ${formatUSD(result.cumulative12MonthRevenueZeroChurn, { whole: true })}`,
                  amount: `${formatUSD(result.month12MrrZeroChurn, { whole: true })}/mo`,
                  sharePercent: (result.month12MrrZeroChurn / maxMrr) * 100,
                },
                {
                  id: "with-churn",
                  label: `Month-12 MRR (${input.monthlyChurnPercent}% Churn)`,
                  detail: `12-mo cumulative: ${formatUSD(result.cumulative12MonthRevenueWithChurn, { whole: true })}`,
                  amount: `${formatUSD(result.month12MrrWithChurn, { whole: true })}/mo`,
                  sharePercent: (result.month12MrrWithChurn / maxMrr) * 100,
                  highlight: true,
                },
              ]}
            />
          </div>

          <ShareEstimateButton params={shareParams} />
        </>
      }
      footer="Models compounding monthly churn and expansion over 12 consecutive months. Net Revenue Retention (NRR) above 100% indicates net-negative churn."
    />
  );
}
