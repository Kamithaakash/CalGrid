"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_WORKERS_VS_LAMBDA_INPUT,
  calculateWorkersVsLambda,
  workersVsLambdaQuerySchema,
  type WorkersVsLambdaInput,
} from "@/lib/calculators/cloudflare-workers-vs-aws-lambda";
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

type PresetId = "apiProxy" | "saasBackend" | "heavyEdge";

const PRESETS: Record<PresetId, WorkersVsLambdaInput> = {
  apiProxy: {
    monthlyRequestsMillions: 20,
    avgCpuMs: 4,
    avgWallDurationMs: 80,
    lambdaMemoryMb: 256,
    monthlyEgressGb: 200,
    includeApiGateway: true,
  },
  saasBackend: {
    monthlyRequestsMillions: 50,
    avgCpuMs: 8,
    avgWallDurationMs: 120,
    lambdaMemoryMb: 512,
    monthlyEgressGb: 500,
    includeApiGateway: true,
  },
  heavyEdge: {
    monthlyRequestsMillions: 200,
    avgCpuMs: 12,
    avgWallDurationMs: 250,
    lambdaMemoryMb: 1_024,
    monthlyEgressGb: 2_000,
    includeApiGateway: true,
  },
};

export function WorkersVsLambdaCalculator() {
  const {
    state: input,
    hasInitialQuery,
    setState: setInput,
    resetState,
  } = useCalculatorUrlState(
    workersVsLambdaQuerySchema,
    DEFAULT_WORKERS_VS_LAMBDA_INPUT,
  );
  const [selectedPreset, setSelectedPreset] = useState<PresetId | undefined>(
    "saasBackend",
  );
  const activePreset =
    hasInitialQuery && selectedPreset === "saasBackend"
      ? undefined
      : selectedPreset;

  const shareParams = useMemo(
    () => ({
      monthlyRequestsMillions: input.monthlyRequestsMillions,
      avgCpuMs: input.avgCpuMs,
      avgWallDurationMs: input.avgWallDurationMs,
      lambdaMemoryMb: input.lambdaMemoryMb,
      monthlyEgressGb: input.monthlyEgressGb,
      includeApiGateway: input.includeApiGateway ? 1 : 0,
    }),
    [input],
  );

  useDebouncedUrlSync(shareParams);

  const result = useMemo(() => calculateWorkersVsLambda(input), [input]);

  const updateField = <K extends keyof WorkersVsLambdaInput>(
    key: K,
    value: WorkersVsLambdaInput[K],
  ) => {
    setSelectedPreset(undefined);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const maxCost = Math.max(0.0001, result.workersTotal, result.lambdaTotal);

  return (
    <CalculatorShell
      ariaLabel="Cloudflare Workers vs. AWS Lambda Cost Calculator"
      title="Serverless Workload Parameters"
      onReset={() => {
        setSelectedPreset("saasBackend");
        resetState();
      }}
      presets={
        <PresetButtonGroup<PresetId>
          label="Traffic presets"
          selectedId={activePreset}
          onSelect={(id) => {
            setSelectedPreset(id);
            setInput(PRESETS[id]);
          }}
          options={[
            { id: "apiProxy", label: "API Proxy (20M req/mo)" },
            { id: "saasBackend", label: "SaaS Backend (50M req/mo)" },
            { id: "heavyEdge", label: "High-Scale API (200M req/mo)" },
          ]}
        />
      }
      inputs={
        <>
          <SliderInputPair
            id="wvl-requests"
            label="Monthly Requests (Millions)"
            value={input.monthlyRequestsMillions}
            min={0}
            max={500}
            step={5}
            suffix="M"
            helperText="Total HTTP or event invocations executed per month."
            onChange={(v) => updateField("monthlyRequestsMillions", v)}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SliderInputPair
              id="wvl-cpu-ms"
              label="Avg Active CPU Time (Workers)"
              value={input.avgCpuMs}
              min={1}
              max={100}
              step={1}
              suffix="ms"
              helperText="Workers bills ONLY active CPU execution time (not I/O wait)."
              onChange={(v) => updateField("avgCpuMs", v)}
            />
            <SliderInputPair
              id="wvl-wall-ms"
              label="Avg Wall Duration (Lambda)"
              value={input.avgWallDurationMs}
              min={10}
              max={2_000}
              step={10}
              suffix="ms"
              helperText="Lambda bills total wall-clock duration including upstream DB/API waits."
              onChange={(v) => updateField("avgWallDurationMs", v)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SliderInputPair
              id="wvl-memory"
              label="AWS Lambda Memory"
              value={input.lambdaMemoryMb}
              min={128}
              max={4_096}
              step={128}
              suffix="MB"
              helperText="Allocated RAM per Lambda invocation (determines GB-seconds)."
              onChange={(v) => updateField("lambdaMemoryMb", v)}
            />
            <SliderInputPair
              id="wvl-egress"
              label="Monthly Outbound Egress"
              value={input.monthlyEgressGb}
              min={0}
              max={10_000}
              step={50}
              suffix="GB"
              helperText="Workers has $0 egress; AWS charges $0.09/GB after 100GB free."
              onChange={(v) => updateField("monthlyEgressGb", v)}
            />
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <input
              type="checkbox"
              checked={input.includeApiGateway}
              onChange={(e) => updateField("includeApiGateway", e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus-visible:ring-2 focus-visible:ring-blue-600"
            />
            <span className="text-sm">
              <span className="font-medium text-slate-900">
                Include AWS HTTP API Gateway ($1.00 / 1M requests)
              </span>
              <span className="block text-xs text-slate-600">
                Standard HTTPS routing layer for Lambda; uncheck if using Lambda Function URLs directly.
              </span>
            </span>
          </label>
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
              caption="Cloudflare Workers vs. AWS Lambda monthly cost breakdown"
              rows={[
                {
                  id: "workers",
                  label: "Cloudflare Workers Paid",
                  detail: `Base ${formatUSD(result.workersBase)} + Req ${formatUSD(result.workersRequestOverage)} + CPU ${formatUSD(result.workersCpuOverage)} + $0 Egress`,
                  amount: `${formatUSD(result.workersTotal)}/mo`,
                  sharePercent: (result.workersTotal / maxCost) * 100,
                  highlight: result.cheaperProvider === "Cloudflare Workers",
                },
                {
                  id: "lambda",
                  label: "AWS Lambda Stack (us-east-1)",
                  detail: `Req ${formatUSD(result.lambdaRequestCost)} + GB-s ${formatUSD(result.lambdaComputeCost)} + GW ${formatUSD(result.lambdaApiGatewayCost)} + Egress ${formatUSD(result.lambdaEgressCost)}`,
                  amount: `${formatUSD(result.lambdaTotal)}/mo`,
                  sharePercent: (result.lambdaTotal / maxCost) * 100,
                  highlight: result.cheaperProvider === "AWS Lambda",
                },
              ]}
            />
          </div>

          <ShareEstimateButton params={shareParams} />
        </>
      }
      footer="Uses 2026 Cloudflare Workers Paid ($5/mo, 10M req & 30M CPU-ms included) and AWS Lambda us-east-1 x86 pricing including AWS always-free monthly allowances."
    />
  );
}
