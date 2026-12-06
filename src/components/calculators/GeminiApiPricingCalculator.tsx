"use client";

import { useMemo, useState } from "react";
import { GEMINI_MODELS } from "@/data/pricing-rates";
import {
  DEFAULT_GEMINI_INPUT,
  calculateGeminiPricing,
  geminiQuerySchema,
  type GeminiModelId,
  type GeminiPricingInput,
} from "@/lib/calculators/gemini-api-pricing";
import {
  formatCompactNumber,
  formatPercent,
  formatUSD,
  formatUnitUSD,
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

type PresetId = "prototype" | "saas" | "enterprise";

const PRESETS: Record<PresetId, Partial<GeminiPricingInput>> = {
  prototype: {
    modelId: "gemini-2.5-flash-lite",
    dailyRequests: 1_500,
    avgInputTokens: 1_200,
    avgOutputTokens: 350,
    cacheHitPercent: 20,
    cachedContextTokens: 4_000,
    cacheHoursPerDay: 8,
    useBatchApi: false,
  },
  saas: {
    modelId: "gemini-2.5-flash",
    dailyRequests: 10_000,
    avgInputTokens: 2_000,
    avgOutputTokens: 500,
    cacheHitPercent: 40,
    cachedContextTokens: 8_000,
    cacheHoursPerDay: 12,
    useBatchApi: false,
  },
  enterprise: {
    modelId: "gemini-2.5-pro",
    dailyRequests: 50_000,
    avgInputTokens: 4_500,
    avgOutputTokens: 900,
    cacheHitPercent: 65,
    cachedContextTokens: 32_000,
    cacheHoursPerDay: 24,
    useBatchApi: false,
  },
};

export function GeminiApiPricingCalculator() {
  const {
    state: input,
    hasInitialQuery,
    setState: setInput,
    resetState,
  } = useCalculatorUrlState(geminiQuerySchema, DEFAULT_GEMINI_INPUT);
  const [selectedPreset, setSelectedPreset] = useState<PresetId | undefined>(
    "saas",
  );
  const activePreset = hasInitialQuery && selectedPreset === "saas" ? undefined : selectedPreset;

  const shareParams = useMemo(
    () => ({
      modelId: input.modelId,
      dailyRequests: input.dailyRequests,
      avgInputTokens: input.avgInputTokens,
      avgOutputTokens: input.avgOutputTokens,
      cacheHitPercent: input.cacheHitPercent,
      cachedContextTokens: input.cachedContextTokens,
      cacheHoursPerDay: input.cacheHoursPerDay,
      useBatchApi: input.useBatchApi ? 1 : 0,
    }),
    [input],
  );

  useDebouncedUrlSync(shareParams);

  const result = useMemo(() => calculateGeminiPricing(input), [input]);

  const updateField = <K extends keyof GeminiPricingInput>(
    key: K,
    value: GeminiPricingInput[K],
  ) => {
    setSelectedPreset(undefined);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const handleSelectPreset = (id: PresetId) => {
    setSelectedPreset(id);
    setInput((prev) => ({ ...prev, ...PRESETS[id] }));
  };

  const handleReset = () => {
    setSelectedPreset("saas");
    resetState();
  };

  const totalForShare = Math.max(0.0001, result.monthlyTotal);

  return (
    <CalculatorShell
      ariaLabel="Gemini API Pricing Calculator"
      title="Workload Parameters"
      onReset={handleReset}
      presets={
        <PresetButtonGroup<PresetId>
          label="Quick traffic presets"
          selectedId={activePreset}
          onSelect={handleSelectPreset}
          options={[
            { id: "prototype", label: "Startup MVP (1.5K/day)" },
            { id: "saas", label: "Growth SaaS (10K/day)" },
            { id: "enterprise", label: "Scale Production (50K/day)" },
          ]}
        />
      }
      inputs={
        <>
          <div className="space-y-2">
            <label
              htmlFor="gemini-model"
              className="block text-sm font-medium text-slate-900"
            >
              Gemini Model Tier
            </label>
            <select
              id="gemini-model"
              value={input.modelId}
              onChange={(e) =>
                updateField("modelId", e.target.value as GeminiModelId)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25"
            >
              {GEMINI_MODELS.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name} — ${model.inputPer1M}/1M in · ${model.outputPer1M}/1M out
                </option>
              ))}
            </select>
          </div>

          <SliderInputPair
            id="gemini-daily-requests"
            label="Daily API Requests"
            value={input.dailyRequests}
            min={0}
            max={250_000}
            step={500}
            formattedValue={`${formatCompactNumber(result.monthlyRequests)} / mo`}
            helperText="Total requests per day across all users and background jobs (multiplied by 30 days)."
            onChange={(v) => updateField("dailyRequests", v)}
          />

          <SliderInputPair
            id="gemini-input-tokens"
            label="Average Input Tokens per Request"
            value={input.avgInputTokens}
            min={0}
            max={50_000}
            step={100}
            suffix="tok"
            formattedValue={`${formatCompactNumber(result.monthlyInputTokens)} / mo`}
            helperText="Includes system instructions, retrieved RAG context, and user prompt tokens."
            onChange={(v) => updateField("avgInputTokens", v)}
          />

          <SliderInputPair
            id="gemini-output-tokens"
            label="Average Output Tokens per Request"
            value={input.avgOutputTokens}
            min={0}
            max={16_000}
            step={50}
            suffix="tok"
            formattedValue={`${formatCompactNumber(result.monthlyOutputTokens)} / mo`}
            helperText="Generated completion tokens (including reasoning/thinking tokens when enabled)."
            onChange={(v) => updateField("avgOutputTokens", v)}
          />

          <SliderInputPair
            id="gemini-cache-hit"
            label="Context Cache Hit Rate"
            value={input.cacheHitPercent}
            min={0}
            max={95}
            step={5}
            suffix="%"
            helperText="Percentage of input tokens served from Gemini Context Caching at a 75% read discount."
            onChange={(v) => updateField("cacheHitPercent", v)}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SliderInputPair
              id="gemini-cached-context"
              label="Cached Context Size"
              value={input.cachedContextTokens}
              min={0}
              max={100_000}
              step={1_000}
              suffix="tok"
              helperText="Total tokens held in active cache storage."
              onChange={(v) => updateField("cachedContextTokens", v)}
            />
            <SliderInputPair
              id="gemini-cache-hours"
              label="Active Cache Hours / Day"
              value={input.cacheHoursPerDay}
              min={0}
              max={24}
              step={1}
              suffix="hrs"
              helperText="Hours per day cached context remains resident."
              onChange={(v) => updateField("cacheHoursPerDay", v)}
            />
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <input
              type="checkbox"
              checked={input.useBatchApi}
              onChange={(e) => updateField("useBatchApi", e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus-visible:ring-2 focus-visible:ring-blue-600"
            />
            <span className="text-sm">
              <span className="font-medium text-slate-900">
                Enable Batch API Mode (50% token discount)
              </span>
              <span className="block text-xs text-slate-600">
                For asynchronous workloads with a 24-hour turnaround window.
              </span>
            </span>
          </label>
        </>
      }
      results={
        <>
          <div className="space-y-3">
            <ResultMetricCard
              label="Estimated Monthly Bill"
              value={formatUSD(result.monthlyTotal)}
              sublabel={`${formatUSD(result.annualTotal, { whole: true })} projected per year · ${formatUnitUSD(result.costPer1kRequests)} per 1K requests`}
              variant="primary"
            />

            {result.monthlySavings > 0 ? (
              <ResultMetricCard
                label="Savings vs. Standard Uncached"
                value={`${formatUSD(result.monthlySavings)}/mo`}
                sublabel={`${formatPercent(result.savingsPercent)} reduction from caching${input.useBatchApi ? " + Batch API" : ""}`}
                variant="positive"
              />
            ) : null}

            <BreakdownTable
              caption="Gemini API monthly cost breakdown"
              rows={[
                {
                  id: "uncached-in",
                  label: "Uncached Input Tokens",
                  detail: `${formatCompactNumber(result.monthlyInputTokens - result.monthlyCachedTokens)} tokens`,
                  amount: formatUSD(result.uncachedInputCost),
                  sharePercent: (result.uncachedInputCost / totalForShare) * 100,
                },
                {
                  id: "cached-in",
                  label: "Cached Input Reads",
                  detail: `${formatCompactNumber(result.monthlyCachedTokens)} tokens`,
                  amount: formatUSD(result.cachedInputCost),
                  sharePercent: (result.cachedInputCost / totalForShare) * 100,
                },
                {
                  id: "cache-storage",
                  label: "Context Cache Storage",
                  detail: `${formatCompactNumber(input.cachedContextTokens)} tok × ${input.cacheHoursPerDay}h/day`,
                  amount: formatUSD(result.cacheStorageCost),
                  sharePercent: (result.cacheStorageCost / totalForShare) * 100,
                },
                {
                  id: "output",
                  label: "Output Tokens",
                  detail: `${formatCompactNumber(result.monthlyOutputTokens)} tokens`,
                  amount: formatUSD(result.outputCost),
                  sharePercent: (result.outputCost / totalForShare) * 100,
                },
              ]}
              totalLabel="Total Monthly Estimate"
              totalAmount={formatUSD(result.monthlyTotal)}
            />

            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                All Gemini Models (Same Workload)
              </p>
              <ul className="mt-2 space-y-1.5 text-sm">
                {result.comparisons.map((item) => (
                  <li
                    key={item.modelId}
                    className={`flex items-center justify-between rounded-md px-2 py-1 ${
                      item.modelId === input.modelId
                        ? "bg-blue-50 font-semibold text-blue-800"
                        : "text-slate-700"
                    }`}
                  >
                    <span>{item.modelName}</span>
                    <span className="font-mono tabular-nums">
                      {formatUSD(item.monthlyTotal)}/mo
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <ShareEstimateButton params={shareParams} />
        </>
      }
      footer="Rates reflect standard Google Gemini Developer API pay-as-you-go pricing in USD (30-day billing month). Context caching storage is billed per million token-hours."
    />
  );
}
