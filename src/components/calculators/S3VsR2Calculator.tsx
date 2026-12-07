"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_S3_VS_R2_INPUT,
  calculateS3VsR2,
  s3VsR2QuerySchema,
  type S3VsR2Input,
} from "@/lib/calculators/aws-s3-vs-cloudflare-r2";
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

type PresetId = "saasAssets" | "mediaApp" | "aiDataset";

const PRESETS: Record<PresetId, S3VsR2Input> = {
  saasAssets: {
    storageGb: 500,
    monthlyEgressGb: 1_500,
    classAOperationsMillions: 1,
    classBOperationsMillions: 10,
  },
  mediaApp: {
    storageGb: 2_000,
    monthlyEgressGb: 5_000,
    classAOperationsMillions: 2,
    classBOperationsMillions: 20,
  },
  aiDataset: {
    storageGb: 10_000,
    monthlyEgressGb: 25_000,
    classAOperationsMillions: 5,
    classBOperationsMillions: 80,
  },
};

export function S3VsR2Calculator() {
  const {
    state: input,
    hasInitialQuery,
    setState: setInput,
    resetState,
  } = useCalculatorUrlState(s3VsR2QuerySchema, DEFAULT_S3_VS_R2_INPUT);
  const [selectedPreset, setSelectedPreset] = useState<PresetId | undefined>(
    "mediaApp",
  );
  const activePreset =
    hasInitialQuery && selectedPreset === "mediaApp" ? undefined : selectedPreset;

  const shareParams = useMemo(
    () => ({
      storageGb: input.storageGb,
      monthlyEgressGb: input.monthlyEgressGb,
      classAOperationsMillions: input.classAOperationsMillions,
      classBOperationsMillions: input.classBOperationsMillions,
    }),
    [input],
  );

  useDebouncedUrlSync(shareParams);
  const result = useMemo(() => calculateS3VsR2(input), [input]);

  const updateField = <K extends keyof S3VsR2Input>(
    key: K,
    value: S3VsR2Input[K],
  ) => {
    setSelectedPreset(undefined);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const maxCost = Math.max(0.0001, result.s3Total, result.r2Total);

  return (
    <CalculatorShell
      ariaLabel="AWS S3 vs. Cloudflare R2 Storage & Egress Calculator"
      title="Storage, Egress & API Operations"
      onReset={() => {
        setSelectedPreset("mediaApp");
        resetState();
      }}
      presets={
        <PresetButtonGroup<PresetId>
          label="Storage presets"
          selectedId={activePreset}
          onSelect={(id) => {
            setSelectedPreset(id);
            setInput(PRESETS[id]);
          }}
          options={[
            { id: "saasAssets", label: "SaaS Uploads (500GB / 1.5TB)" },
            { id: "mediaApp", label: "Media App (2TB / 5TB Egress)" },
            { id: "aiDataset", label: "AI Dataset & CDN (10TB / 25TB)" },
          ]}
        />
      }
      inputs={
        <>
          <SliderInputPair
            id="s3r2-storage"
            label="Total Stored Data"
            value={input.storageGb}
            min={0}
            max={50_000}
            step={100}
            suffix="GB"
            helperText="AWS S3 Standard: $0.023/GB · Cloudflare R2: $0.015/GB (10GB free)."
            onChange={(v) => updateField("storageGb", v)}
          />

          <SliderInputPair
            id="s3r2-egress"
            label="Monthly Outbound Internet Egress"
            value={input.monthlyEgressGb}
            min={0}
            max={100_000}
            step={250}
            suffix="GB"
            helperText="AWS S3 charges $0.09/GB after 100GB free. Cloudflare R2 charges $0.00/GB."
            onChange={(v) => updateField("monthlyEgressGb", v)}
          />

          <SliderInputPair
            id="s3r2-class-a"
            label="Class A Write Operations (PUT / POST / LIST)"
            value={input.classAOperationsMillions}
            min={0}
            max={100}
            step={0.5}
            suffix="M"
            helperText="Millions of write/list operations per month (R2 includes 1M free)."
            onChange={(v) => updateField("classAOperationsMillions", v)}
          />

          <SliderInputPair
            id="s3r2-class-b"
            label="Class B Read Operations (GET / HEAD)"
            value={input.classBOperationsMillions}
            min={0}
            max={500}
            step={1}
            suffix="M"
            helperText="Millions of read operations per month (R2 includes 10M free)."
            onChange={(v) => updateField("classBOperationsMillions", v)}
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
              value={`${formatUSD(result.monthlySavings)}/mo`}
              sublabel={`${formatPercent(result.savingsPercent)} cheaper · ${formatUSD(result.annualSavings, { whole: true })}/year saved`}
              variant="positive"
            />

            <BreakdownTable
              caption="AWS S3 vs. Cloudflare R2 monthly cost comparison"
              rows={[
                {
                  id: "r2",
                  label: "Cloudflare R2",
                  detail: `Storage ${formatUSD(result.r2StorageCost)} + Ops ${formatUSD(result.r2OpsCost)} + $0.00 Egress`,
                  amount: `${formatUSD(result.r2Total)}/mo`,
                  sharePercent: (result.r2Total / maxCost) * 100,
                  highlight: result.cheaperProvider === "Cloudflare R2",
                },
                {
                  id: "s3",
                  label: "AWS S3 Standard (us-east-1)",
                  detail: `Storage ${formatUSD(result.s3StorageCost)} + Ops ${formatUSD(result.s3OpsCost)} + Egress ${formatUSD(result.s3EgressCost)}`,
                  amount: `${formatUSD(result.s3Total)}/mo`,
                  sharePercent: (result.s3Total / maxCost) * 100,
                  highlight: result.cheaperProvider === "AWS S3",
                },
              ]}
            />
          </div>

          <ShareEstimateButton params={shareParams} />
        </>
      }
      footer="Compares AWS S3 Standard (us-east-1 direct internet egress) vs. Cloudflare R2 Standard. R2 is S3 API-compatible and charges zero egress fees."
    />
  );
}
