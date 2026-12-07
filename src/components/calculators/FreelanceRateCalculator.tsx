"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_FREELANCE_RATE_INPUT,
  calculateFreelanceRate,
  freelanceRateQuerySchema,
  type FreelanceRateInput,
} from "@/lib/calculators/freelance-developer-rate";
import { formatNumber, formatUSD } from "@/lib/formatters";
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

type PresetId = "midLevel" | "seniorUs" | "staffFractional";

const PRESETS: Record<PresetId, FreelanceRateInput> = {
  midLevel: {
    targetAnnualTakeHomeUsd: 95_000,
    usTaxBufferPercent: 28,
    monthlyOverheadUsd: 800,
    billableHoursPerWeek: 30,
    vacationWeeksPerYear: 4,
    retainerHoursPerMonth: 40,
    retainerDiscountPercent: 10,
  },
  seniorUs: {
    targetAnnualTakeHomeUsd: 140_000,
    usTaxBufferPercent: 30,
    monthlyOverheadUsd: 1_200,
    billableHoursPerWeek: 28,
    vacationWeeksPerYear: 4,
    retainerHoursPerMonth: 40,
    retainerDiscountPercent: 10,
  },
  staffFractional: {
    targetAnnualTakeHomeUsd: 220_000,
    usTaxBufferPercent: 35,
    monthlyOverheadUsd: 1_800,
    billableHoursPerWeek: 24,
    vacationWeeksPerYear: 6,
    retainerHoursPerMonth: 32,
    retainerDiscountPercent: 5,
  },
};

export function FreelanceRateCalculator() {
  const {
    state: input,
    hasInitialQuery,
    setState: setInput,
    resetState,
  } = useCalculatorUrlState(
    freelanceRateQuerySchema,
    DEFAULT_FREELANCE_RATE_INPUT,
  );
  const [selectedPreset, setSelectedPreset] = useState<PresetId | undefined>(
    "seniorUs",
  );
  const activePreset =
    hasInitialQuery && selectedPreset === "seniorUs" ? undefined : selectedPreset;

  const shareParams = useMemo(
    () => ({
      targetAnnualTakeHomeUsd: input.targetAnnualTakeHomeUsd,
      usTaxBufferPercent: input.usTaxBufferPercent,
      monthlyOverheadUsd: input.monthlyOverheadUsd,
      billableHoursPerWeek: input.billableHoursPerWeek,
      vacationWeeksPerYear: input.vacationWeeksPerYear,
      retainerHoursPerMonth: input.retainerHoursPerMonth,
      retainerDiscountPercent: input.retainerDiscountPercent,
    }),
    [input],
  );

  useDebouncedUrlSync(shareParams);
  const result = useMemo(() => calculateFreelanceRate(input), [input]);

  const updateField = <K extends keyof FreelanceRateInput>(
    key: K,
    value: FreelanceRateInput[K],
  ) => {
    setSelectedPreset(undefined);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <CalculatorShell
      ariaLabel="Freelance Developer Hourly-to-Retainer Calculator"
      title="Income Goal, Taxes & Billable Capacity"
      onReset={() => {
        setSelectedPreset("seniorUs");
        resetState();
      }}
      presets={
        <PresetButtonGroup<PresetId>
          label="Developer seniority presets"
          selectedId={activePreset}
          onSelect={(id) => {
            setSelectedPreset(id);
            setInput(PRESETS[id]);
          }}
          options={[
            { id: "midLevel", label: "Mid-Level ($95K Net)" },
            { id: "seniorUs", label: "Senior US Dev ($140K Net)" },
            { id: "staffFractional", label: "Staff / Fractional CTO ($220K)" },
          ]}
        />
      }
      inputs={
        <>
          <SliderInputPair
            id="fr-takehome"
            label="Target Annual Take-Home Income (After Tax)"
            value={input.targetAnnualTakeHomeUsd}
            min={30_000}
            max={500_000}
            step={5_000}
            prefix="$"
            helperText="Net personal income you want to keep after US self-employment/income taxes and expenses."
            onChange={(v) => updateField("targetAnnualTakeHomeUsd", v)}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SliderInputPair
              id="fr-tax"
              label="Self-Employment & Income Tax Buffer"
              value={input.usTaxBufferPercent}
              min={10}
              max={50}
              step={1}
              suffix="%"
              helperText="US federal + 15.3% SE tax + state typically averages 28%–35%."
              onChange={(v) => updateField("usTaxBufferPercent", v)}
            />
            <SliderInputPair
              id="fr-overhead"
              label="Monthly Business Overhead"
              value={input.monthlyOverheadUsd}
              min={0}
              max={10_000}
              step={100}
              prefix="$"
              helperText="Health insurance, SaaS tools, AI subscriptions, accounting, laptop."
              onChange={(v) => updateField("monthlyOverheadUsd", v)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SliderInputPair
              id="fr-billable-hrs"
              label="Billable Hours / Week"
              value={input.billableHoursPerWeek}
              min={10}
              max={45}
              step={1}
              suffix="hrs"
              helperText="Realistic solo billable time after sales, admin, and invoicing is 24–30 hrs/wk."
              onChange={(v) => updateField("billableHoursPerWeek", v)}
            />
            <SliderInputPair
              id="fr-vacation"
              label="Unpaid Vacation & Sick Weeks / Yr"
              value={input.vacationWeeksPerYear}
              min={0}
              max={16}
              step={1}
              suffix="wks"
              helperText="Holidays, PTO, and sick days (4–6 weeks typical)."
              onChange={(v) => updateField("vacationWeeksPerYear", v)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SliderInputPair
              id="fr-retainer-hrs"
              label="Monthly Retainer Block"
              value={input.retainerHoursPerMonth}
              min={10}
              max={160}
              step={5}
              suffix="hrs"
              helperText="Committed monthly hours per retainer client."
              onChange={(v) => updateField("retainerHoursPerMonth", v)}
            />
            <SliderInputPair
              id="fr-retainer-disc"
              label="Retainer Commitment Discount"
              value={input.retainerDiscountPercent}
              min={0}
              max={25}
              step={1}
              suffix="%"
              helperText="Optional discount (5%–10%) in exchange for guaranteed recurring monthly billing."
              onChange={(v) => updateField("retainerDiscountPercent", v)}
            />
          </div>
        </>
      }
      results={
        <>
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <ResultMetricCard
                label="Minimum Billable Hourly Rate"
                value={`${formatUSD(result.minimumHourlyRateUsd)}/hr`}
                sublabel={`8-hour day rate: ${formatUSD(result.recommendedDayRateUsd, { whole: true })}/day · ${formatNumber(result.billableHoursPerYear)} billable hrs/yr`}
                variant="primary"
              />
              <ResultMetricCard
                label={`Recommended Monthly Retainer (${input.retainerHoursPerMonth} hrs)`}
                value={`${formatUSD(result.monthlyRetainerUsd, { whole: true })}/mo`}
                sublabel={`Effective retainer rate: ${formatUSD(result.effectiveRetainerHourlyUsd)}/hr`}
                variant="positive"
              />
            </div>

            <BreakdownTable
              caption="Annual gross revenue target breakdown"
              rows={[
                {
                  id: "net",
                  label: "Target Net Take-Home",
                  amount: formatUSD(input.targetAnnualTakeHomeUsd, { whole: true }),
                },
                {
                  id: "tax",
                  label: `Tax Reserve (${input.usTaxBufferPercent}%)`,
                  amount: formatUSD(result.annualTaxReserveUsd, { whole: true }),
                },
                {
                  id: "overhead",
                  label: "Annual Business Overhead",
                  amount: formatUSD(result.annualOverheadUsd, { whole: true }),
                },
              ]}
              totalLabel="Required Annual Gross Revenue"
              totalAmount={formatUSD(result.requiredGrossRevenueUsd, { whole: true })}
            />
          </div>

          <ShareEstimateButton params={shareParams} />
        </>
      }
      footer="Estimates are for planning purposes and not tax advice. Consult a CPA for exact US quarterly estimated tax and S-Corp election calculations."
    />
  );
}
