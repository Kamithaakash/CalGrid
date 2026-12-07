"use client";

import { useMemo, useState } from "react";
import { ALL_LLM_MODELS, GPU_HOSTING_RATES } from "@/data/pricing-rates";
import {
  CLOUD_API_IDS,
  DEFAULT_GPU_VS_API_INPUT,
  calculateGpuVsApi,
  gpuVsApiQuerySchema,
  type CloudApiId,
  type GpuId,
  type GpuVsApiInput,
} from "@/lib/calculators/self-hosted-llm-gpu-vs-api";
import {
  formatNumber,
  formatPercent,
  formatUSD,
} from "@/lib/formatters";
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

type PresetId = "startup" | "growth" | "highScale";

const PRESETS: Record<PresetId, GpuVsApiInput> = {
  startup: {
    gpuId: "a100_80",
    gpuCount: 1,
    activeHoursPerDay: 24,
    cloudModelId: "gemini-2.5-flash",
    monthlyInputMillions: 150,
    monthlyOutputMillions: 40,
    devopsMonthlyOverheadUsd: 300,
  },
  growth: {
    gpuId: "h100_80",
    gpuCount: 1,
    activeHoursPerDay: 24,
    cloudModelId: "gpt-4.1",
    monthlyInputMillions: 500,
    monthlyOutputMillions: 150,
    devopsMonthlyOverheadUsd: 400,
  },
  highScale: {
    gpuId: "h100_2x",
    gpuCount: 1,
    activeHoursPerDay: 24,
    cloudModelId: "claude-sonnet-4",
    monthlyInputMillions: 2_000,
    monthlyOutputMillions: 600,
    devopsMonthlyOverheadUsd: 1_200,
  },
};

const CLOUD_MODELS = ALL_LLM_MODELS.filter((m) =>
  (CLOUD_API_IDS as readonly string[]).includes(m.id),
);

export function GpuVsApiCalculator() {
  const {
    state: input,
    hasInitialQuery,
    setState: setInput,
    resetState,
  } = useCalculatorUrlState(gpuVsApiQuerySchema, DEFAULT_GPU_VS_API_INPUT);
  const [selectedPreset, setSelectedPreset] = useState<PresetId | undefined>(
    "growth",
  );
  const activePreset =
    hasInitialQuery && selectedPreset === "growth" ? undefined : selectedPreset;

  const shareParams = useMemo(
    () => ({
      gpuId: input.gpuId,
      gpuCount: input.gpuCount,
      activeHoursPerDay: input.activeHoursPerDay,
      cloudModelId: input.cloudModelId,
      monthlyInputMillions: input.monthlyInputMillions,
      monthlyOutputMillions: input.monthlyOutputMillions,
      devopsMonthlyOverheadUsd: input.devopsMonthlyOverheadUsd,
    }),
    [input],
  );

  useDebouncedUrlSync(shareParams);

  const result = useMemo(() => calculateGpuVsApi(input), [input]);

  const updateField = <K extends keyof GpuVsApiInput>(
    key: K,
    value: GpuVsApiInput[K],
  ) => {
    setSelectedPreset(undefined);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const maxCost = Math.max(
    0.0001,
    result.gpuTotalMonthly,
    result.cloudApiMonthly,
  );

  return (
    <CalculatorShell
      ariaLabel="Self-Hosted GPU vs. Cloud API Break-Even Calculator"
      title="GPU Cluster & Monthly Token Volume"
      onReset={() => {
        setSelectedPreset("growth");
        resetState();
      }}
      presets={
        <PresetButtonGroup<PresetId>
          label="Break-even presets"
          selectedId={activePreset}
          onSelect={(id) => {
            setSelectedPreset(id);
            setInput(PRESETS[id]);
          }}
          options={[
            { id: "startup", label: "Low Volume (Cloud Wins)" },
            { id: "growth", label: "Mid Scale (1× H100 vs. GPT-4.1)" },
            { id: "highScale", label: "High Scale (2× H100 vs. Sonnet 4)" },
          ]}
        />
      }
      inputs={
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="gpu-instance-select"
                className="block text-sm font-medium text-slate-900"
              >
                Self-Hosted GPU Instance
              </label>
              <select
                id="gpu-instance-select"
                value={input.gpuId}
                onChange={(e) => updateField("gpuId", e.target.value as GpuId)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25"
              >
                {Object.entries(GPU_HOSTING_RATES).map(([key, item]) => (
                  <option key={key} value={key}>
                    {item.label} (${item.hourlyUsd}/hr)
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="cloud-api-select"
                className="block text-sm font-medium text-slate-900"
              >
                Cloud API Benchmark
              </label>
              <select
                id="cloud-api-select"
                value={input.cloudModelId}
                onChange={(e) =>
                  updateField("cloudModelId", e.target.value as CloudApiId)
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25"
              >
                {CLOUD_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.provider} {m.name} (${m.inputPer1M}/${m.outputPer1M})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SliderInputPair
              id="gpu-count"
              label="Number of GPU Nodes"
              value={input.gpuCount}
              min={1}
              max={16}
              step={1}
              helperText="Redundant replicas for availability or throughput."
              onChange={(v) => updateField("gpuCount", v)}
            />
            <SliderInputPair
              id="gpu-hours"
              label="Active GPU Hours / Day"
              value={input.activeHoursPerDay}
              min={1}
              max={24}
              step={1}
              suffix="hrs"
              helperText="24 hrs for always-on production; 8–12 hrs for scheduled batch."
              onChange={(v) => updateField("activeHoursPerDay", v)}
            />
          </div>

          <SliderInputPair
            id="gpu-in-millions"
            label="Monthly Input Tokens (Millions)"
            value={input.monthlyInputMillions}
            min={0}
            max={5_000}
            step={25}
            suffix="M"
            helperText="Total monthly prompt/context tokens processed."
            onChange={(v) => updateField("monthlyInputMillions", v)}
          />

          <SliderInputPair
            id="gpu-out-millions"
            label="Monthly Output Tokens (Millions)"
            value={input.monthlyOutputMillions}
            min={0}
            max={2_000}
            step={10}
            suffix="M"
            helperText="Total monthly completion tokens generated."
            onChange={(v) => updateField("monthlyOutputMillions", v)}
          />

          <SliderInputPair
            id="gpu-devops"
            label="Monthly MLOps / Storage Overhead"
            value={input.devopsMonthlyOverheadUsd}
            min={0}
            max={5_000}
            step={50}
            prefix="$"
            helperText="Load balancers, container registries, monitoring, and engineering maintenance buffer."
            onChange={(v) => updateField("devopsMonthlyOverheadUsd", v)}
          />
        </>
      }
      results={
        <>
          <div className="space-y-3">
            <ResultMetricCard
              label={
                result.cheaperOption === "Tie"
                  ? "Monthly Break-Even"
                  : `${result.cheaperOption} Saves`
              }
              value={`${formatUSD(result.monthlySavings)}/mo`}
              sublabel={`${formatUSD(result.annualSavings, { whole: true })}/year · Break-even at ~${formatNumber(result.breakEvenOutputMillions, 1)}M output tok/mo`}
              variant="positive"
            />

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs font-medium text-slate-600">
                  GPU Output Capacity
                </p>
                <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-slate-900">
                  {formatNumber(result.gpuCapacityOutputMillions, 0)}M/mo
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="text-xs font-medium text-slate-600">
                  Est. GPU Utilization
                </p>
                <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-slate-900">
                  {formatPercent(result.estimatedUtilizationPercent)}
                </p>
              </div>
            </div>

            <BreakdownTable
              caption="Self-hosted GPU vs. Cloud API monthly cost comparison"
              rows={[
                {
                  id: "gpu-total",
                  label: `Self-Hosted (${result.gpuLabel})`,
                  detail: `Compute ${formatUSD(result.gpuComputeMonthly)} + MLOps ${formatUSD(input.devopsMonthlyOverheadUsd)}`,
                  amount: `${formatUSD(result.gpuTotalMonthly)}/mo`,
                  sharePercent: (result.gpuTotalMonthly / maxCost) * 100,
                  highlight: result.cheaperOption === "Self-Hosted GPU",
                },
                {
                  id: "cloud-total",
                  label: `Cloud API (${result.cloudModelName})`,
                  detail: `${input.monthlyInputMillions}M in + ${input.monthlyOutputMillions}M out tokens`,
                  amount: `${formatUSD(result.cloudApiMonthly)}/mo`,
                  sharePercent: (result.cloudApiMonthly / maxCost) * 100,
                  highlight: result.cheaperOption === "Cloud API",
                },
              ]}
            />
          </div>

          <ShareEstimateButton params={shareParams} />
        </>
      }
      footer="GPU hourly rates reflect 2026 RunPod/Lambda on-demand USD pricing. Reserved 1-year GPU commitments can lower hardware spend by an additional 25%–35%."
    />
  );
}
