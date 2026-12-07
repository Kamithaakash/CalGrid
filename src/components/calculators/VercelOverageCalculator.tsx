"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_VERCEL_OVERAGE_INPUT,
  calculateVercelOverage,
  vercelOverageQuerySchema,
  type VercelOverageInput,
} from "@/lib/calculators/vercel-bandwidth-overage";
import { formatUSD } from "@/lib/formatters";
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

type PresetId = "indie" | "growingSaas" | "viralSpike";

const PRESETS: Record<PresetId, VercelOverageInput> = {
  indie: {
    teamSeats: 1,
    monthlyBandwidthGb: 800,
    monthlyEdgeRequestsMillions: 8,
    monthlyFunctionGbHours: 400,
    monthlyImageTransformationsK: 5,
  },
  growingSaas: {
    teamSeats: 3,
    monthlyBandwidthGb: 2_500,
    monthlyEdgeRequestsMillions: 25,
    monthlyFunctionGbHours: 1_400,
    monthlyImageTransformationsK: 20,
  },
  viralSpike: {
    teamSeats: 5,
    monthlyBandwidthGb: 12_000,
    monthlyEdgeRequestsMillions: 120,
    monthlyFunctionGbHours: 4_500,
    monthlyImageTransformationsK: 150,
  },
};

export function VercelOverageCalculator() {
  const {
    state: input,
    hasInitialQuery,
    setState: setInput,
    resetState,
  } = useCalculatorUrlState(
    vercelOverageQuerySchema,
    DEFAULT_VERCEL_OVERAGE_INPUT,
  );
  const [selectedPreset, setSelectedPreset] = useState<PresetId | undefined>(
    "growingSaas",
  );
  const activePreset =
    hasInitialQuery && selectedPreset === "growingSaas"
      ? undefined
      : selectedPreset;

  const shareParams = useMemo(
    () => ({
      teamSeats: input.teamSeats,
      monthlyBandwidthGb: input.monthlyBandwidthGb,
      monthlyEdgeRequestsMillions: input.monthlyEdgeRequestsMillions,
      monthlyFunctionGbHours: input.monthlyFunctionGbHours,
      monthlyImageTransformationsK: input.monthlyImageTransformationsK,
    }),
    [input],
  );

  useDebouncedUrlSync(shareParams);

  const result = useMemo(() => calculateVercelOverage(input), [input]);

  const updateField = <K extends keyof VercelOverageInput>(
    key: K,
    value: VercelOverageInput[K],
  ) => {
    setSelectedPreset(undefined);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const totalForShare = Math.max(0.0001, result.monthlyTotal);

  return (
    <CalculatorShell
      ariaLabel="Vercel Bandwidth & Edge Function Overage Calculator"
      title="Vercel Pro Usage & Team Size"
      onReset={() => {
        setSelectedPreset("growingSaas");
        resetState();
      }}
      presets={
        <PresetButtonGroup<PresetId>
          label="Traffic scenarios"
          selectedId={activePreset}
          onSelect={(id) => {
            setSelectedPreset(id);
            setInput(PRESETS[id]);
          }}
          options={[
            { id: "indie", label: "Within Pro Limits (800GB)" },
            { id: "growingSaas", label: "Growing SaaS (2.5TB)" },
            { id: "viralSpike", label: "Viral Traffic Spike (12TB)" },
          ]}
        />
      }
      inputs={
        <>
          <SliderInputPair
            id="vc-seats"
            label="Vercel Pro Team Seats"
            value={input.teamSeats}
            min={1}
            max={30}
            step={1}
            helperText="$20/month per committing team member on Vercel Pro."
            onChange={(v) => updateField("teamSeats", v)}
          />

          <SliderInputPair
            id="vc-bandwidth"
            label="Monthly Fast Data Transfer (Bandwidth)"
            value={input.monthlyBandwidthGb}
            min={0}
            max={25_000}
            step={100}
            suffix="GB"
            helperText="1,000 GB (1 TB) included on Pro; overage billed at $0.15/GB ($150/TB)."
            onChange={(v) => updateField("monthlyBandwidthGb", v)}
          />

          <SliderInputPair
            id="vc-edge-req"
            label="Monthly Edge Requests (Millions)"
            value={input.monthlyEdgeRequestsMillions}
            min={0}
            max={250}
            step={5}
            suffix="M"
            helperText="10M Edge Requests included on Pro; overage billed at $2.00 per 1M requests."
            onChange={(v) => updateField("monthlyEdgeRequestsMillions", v)}
          />

          <SliderInputPair
            id="vc-fn-gbhrs"
            label="Function Duration (GB-Hours)"
            value={input.monthlyFunctionGbHours}
            min={0}
            max={15_000}
            step={100}
            suffix="GBh"
            helperText="1,000 GB-Hours included on Pro; overage billed at $0.18 per GB-Hour."
            onChange={(v) => updateField("monthlyFunctionGbHours", v)}
          />

          <SliderInputPair
            id="vc-img-opt"
            label="Image Transformations (Thousands)"
            value={input.monthlyImageTransformationsK}
            min={0}
            max={1_000}
            step={5}
            suffix="K"
            helperText="5K transformations included; overage billed at $0.05 per 1K transformations."
            onChange={(v) => updateField("monthlyImageTransformationsK", v)}
          />
        </>
      }
      results={
        <>
          <div className="space-y-3">
            <ResultMetricCard
              label="Estimated Vercel Pro Monthly Bill"
              value={formatUSD(result.monthlyTotal)}
              sublabel={`Seats ${formatUSD(result.seatsCost)} + Overages ${formatUSD(result.totalOverageCost)} · ${formatUSD(result.annualTotal, { whole: true })}/yr`}
              variant="primary"
            />

            <ResultMetricCard
              label="Potential Savings on Cloudflare Pages"
              value={`${formatUSD(result.annualSavingsOnCloudflare, { whole: true })}/yr`}
              sublabel={`Static export on Cloudflare Pages has $0 unlimited bandwidth (~${formatUSD(result.cloudflarePagesComparisonMonthly)}/mo)`}
              variant="positive"
            />

            <BreakdownTable
              caption="Vercel Pro monthly base and overage breakdown"
              rows={[
                {
                  id: "seats",
                  label: `Team Seats (${input.teamSeats} × $20)`,
                  amount: formatUSD(result.seatsCost),
                  sharePercent: (result.seatsCost / totalForShare) * 100,
                },
                {
                  id: "bandwidth",
                  label: "Fast Data Transfer Overage",
                  detail: `${Math.max(0, input.monthlyBandwidthGb - 1_000)} GB above 1TB`,
                  amount: formatUSD(result.bandwidthOverageCost),
                  sharePercent: (result.bandwidthOverageCost / totalForShare) * 100,
                },
                {
                  id: "edge",
                  label: "Edge Requests Overage",
                  detail: `${Math.max(0, input.monthlyEdgeRequestsMillions - 10)}M above 10M`,
                  amount: formatUSD(result.edgeRequestsOverageCost),
                  sharePercent: (result.edgeRequestsOverageCost / totalForShare) * 100,
                },
                {
                  id: "functions",
                  label: "Function GB-Hours Overage",
                  detail: `${Math.max(0, input.monthlyFunctionGbHours - 1_000)} GB-hrs above 1,000`,
                  amount: formatUSD(result.functionOverageCost),
                  sharePercent: (result.functionOverageCost / totalForShare) * 100,
                },
                {
                  id: "images",
                  label: "Image Optimization Overage",
                  detail: `${Math.max(0, input.monthlyImageTransformationsK - 5)}K above 5K`,
                  amount: formatUSD(result.imageOverageCost),
                  sharePercent: (result.imageOverageCost / totalForShare) * 100,
                },
              ]}
              totalLabel="Total Monthly Invoice"
              totalAmount={formatUSD(result.monthlyTotal)}
            />
          </div>

          <ShareEstimateButton params={shareParams} />
        </>
      }
      footer="Based on Vercel Pro plan published 2026 USD rates (1TB Fast Data Transfer, 10M Edge Requests, and 1,000 GB-hrs included). Enterprise contracts offer custom volume discounts."
    />
  );
}
