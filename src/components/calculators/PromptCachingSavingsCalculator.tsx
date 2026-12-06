"use client";

import { useMemo, useState } from "react";
import { ALL_LLM_MODELS } from "@/data/pricing-rates";
import {
  CACHING_MODEL_IDS,
  DEFAULT_PROMPT_CACHING_INPUT,
  calculatePromptCachingSavings,
  promptCachingQuerySchema,
  type CachingModelId,
  type PromptCachingInput,
} from "@/lib/calculators/llm-prompt-caching-savings";
import {
  formatCompactNumber,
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

type PresetId = "agentTools" | "ragSystemPrompt" | "codebaseReview";

const PRESETS: Record<PresetId, PromptCachingInput> = {
  agentTools: {
    modelId: "claude-sonnet-4",
    sharedPrefixTokens: 12_000,
    dynamicInputTokens: 600,
    outputTokens: 450,
    requestsPerHour: 250,
    activeHoursPerDay: 14,
    cacheHitPercent: 85,
    cacheRefreshesPerHour: 2,
  },
  ragSystemPrompt: {
    modelId: "gemini-2.5-pro",
    sharedPrefixTokens: 40_000,
    dynamicInputTokens: 800,
    outputTokens: 600,
    requestsPerHour: 180,
    activeHoursPerDay: 16,
    cacheHitPercent: 90,
    cacheRefreshesPerHour: 1,
  },
  codebaseReview: {
    modelId: "gpt-4.1",
    sharedPrefixTokens: 25_000,
    dynamicInputTokens: 1_500,
    outputTokens: 900,
    requestsPerHour: 120,
    activeHoursPerDay: 10,
    cacheHitPercent: 80,
    cacheRefreshesPerHour: 3,
  },
};

const SUPPORTED_MODELS = ALL_LLM_MODELS.filter((m) =>
  (CACHING_MODEL_IDS as readonly string[]).includes(m.id),
);

export function PromptCachingSavingsCalculator() {
  const {
    state: input,
    hasInitialQuery,
    setState: setInput,
    resetState,
  } = useCalculatorUrlState(
    promptCachingQuerySchema,
    DEFAULT_PROMPT_CACHING_INPUT,
  );
  const [selectedPreset, setSelectedPreset] = useState<PresetId | undefined>(
    "agentTools",
  );
  const activePreset =
    hasInitialQuery && selectedPreset === "agentTools"
      ? undefined
      : selectedPreset;

  const shareParams = useMemo(
    () => ({
      modelId: input.modelId,
      sharedPrefixTokens: input.sharedPrefixTokens,
      dynamicInputTokens: input.dynamicInputTokens,
      outputTokens: input.outputTokens,
      requestsPerHour: input.requestsPerHour,
      activeHoursPerDay: input.activeHoursPerDay,
      cacheHitPercent: input.cacheHitPercent,
      cacheRefreshesPerHour: input.cacheRefreshesPerHour,
    }),
    [input],
  );

  useDebouncedUrlSync(shareParams);

  const result = useMemo(() => calculatePromptCachingSavings(input), [input]);

  const updateField = <K extends keyof PromptCachingInput>(
    key: K,
    value: PromptCachingInput[K],
  ) => {
    setSelectedPreset(undefined);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const maxCost = Math.max(
    0.0001,
    result.uncachedMonthlyTotal,
    result.cachedMonthlyTotal,
  );

  return (
    <CalculatorShell
      ariaLabel="LLM Prompt Caching Savings Calculator"
      title="Cached Prefix & Traffic Profile"
      onReset={() => {
        setSelectedPreset("agentTools");
        resetState();
      }}
      presets={
        <PresetButtonGroup<PresetId>
          label="Caching workload presets"
          selectedId={activePreset}
          onSelect={(id) => {
            setSelectedPreset(id);
            setInput(PRESETS[id]);
          }}
          options={[
            { id: "agentTools", label: "Tool-Use Agent (Claude Sonnet 4)" },
            { id: "ragSystemPrompt", label: "Large Context (Gemini 2.5 Pro)" },
            { id: "codebaseReview", label: "Code Review (GPT-4.1)" },
          ]}
        />
      }
      inputs={
        <>
          <div className="space-y-1.5">
            <label
              htmlFor="cache-model-select"
              className="block text-sm font-medium text-slate-900"
            >
              LLM Provider &amp; Model
            </label>
            <select
              id="cache-model-select"
              value={input.modelId}
              onChange={(e) =>
                updateField("modelId", e.target.value as CachingModelId)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25"
            >
              {SUPPORTED_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.provider} {m.name} — Base ${m.inputPer1M}/1M · Cached $
                  {m.cachedInputPer1M}/1M
                </option>
              ))}
            </select>
          </div>

          <SliderInputPair
            id="cache-prefix-tokens"
            label="Shared Cacheable Prefix Tokens"
            value={input.sharedPrefixTokens}
            min={1_024}
            max={150_000}
            step={1_024}
            suffix="tok"
            helperText="Static system prompt, tool schemas, or shared document prefix reused across requests (min 1,024 tokens)."
            onChange={(v) => updateField("sharedPrefixTokens", v)}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SliderInputPair
              id="cache-dynamic-tokens"
              label="Dynamic User Input Tokens"
              value={input.dynamicInputTokens}
              min={0}
              max={20_000}
              step={100}
              suffix="tok"
              helperText="Uncached per-request user message tokens."
              onChange={(v) => updateField("dynamicInputTokens", v)}
            />
            <SliderInputPair
              id="cache-output-tokens"
              label="Output Tokens per Request"
              value={input.outputTokens}
              min={0}
              max={16_000}
              step={50}
              suffix="tok"
              helperText="Generated completion tokens per request."
              onChange={(v) => updateField("outputTokens", v)}
            />
          </div>

          <SliderInputPair
            id="cache-requests-hour"
            label="Requests per Active Hour"
            value={input.requestsPerHour}
            min={0}
            max={10_000}
            step={25}
            formattedValue={`${formatCompactNumber(result.monthlyRequests)} / mo`}
            helperText="Higher hourly request density amortizes cache write and TTL storage costs faster."
            onChange={(v) => updateField("requestsPerHour", v)}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SliderInputPair
              id="cache-active-hours"
              label="Active Hours per Day"
              value={input.activeHoursPerDay}
              min={1}
              max={24}
              step={1}
              suffix="hrs"
              helperText="Hours per day your cache stays warm."
              onChange={(v) => updateField("activeHoursPerDay", v)}
            />
            <SliderInputPair
              id="cache-hit-percent"
              label="Cache Hit Rate"
              value={input.cacheHitPercent}
              min={0}
              max={99}
              step={1}
              suffix="%"
              helperText="Percentage of requests that hit the warm prefix cache."
              onChange={(v) => updateField("cacheHitPercent", v)}
            />
          </div>

          <SliderInputPair
            id="cache-refreshes"
            label="Cache Refreshes (Writes) per Hour"
            value={input.cacheRefreshesPerHour}
            min={1}
            max={12}
            step={1}
            suffix="/hr"
            helperText="How often the cached prefix expires or updates per hour (impacts Anthropic 1.25x cache write fees)."
            onChange={(v) => updateField("cacheRefreshesPerHour", v)}
          />
        </>
      }
      results={
        <>
          <div className="space-y-3">
            <ResultMetricCard
              label={
                result.isNetPositive
                  ? "Net Monthly Caching Savings"
                  : "Net Monthly Impact (Below Break-Even)"
              }
              value={
                result.isNetPositive
                  ? `${formatUSD(result.monthlySavings)}/mo`
                  : `-${formatUSD(Math.abs(result.monthlySavings))}/mo`
              }
              sublabel={
                result.isNetPositive
                  ? `${formatPercent(result.savingsPercent)} bill reduction · ${formatUSD(result.annualSavings, { whole: true })}/year saved`
                  : `Increase traffic above ${formatNumber(result.breakEvenRequestsPerHour)} req/hr to break even`
              }
              variant={result.isNetPositive ? "positive" : "primary"}
            />

            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>Break-Even Traffic Threshold</span>
                <span className="font-mono text-sm font-bold tabular-nums text-slate-900">
                  {result.breakEvenRequestsPerHour > 0
                    ? `${formatNumber(result.breakEvenRequestsPerHour)} req/hr`
                    : "N/A"}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Minimum hourly requests required to offset cache write surcharges
                and hourly TTL storage fees.
              </p>
            </div>

            <BreakdownTable
              caption="Uncached vs. cached monthly LLM spend"
              rows={[
                {
                  id: "uncached-baseline",
                  label: "Without Prompt Caching",
                  detail: "100% of shared prefix billed at standard input rate",
                  amount: `${formatUSD(result.uncachedMonthlyTotal)}/mo`,
                  sharePercent: (result.uncachedMonthlyTotal / maxCost) * 100,
                },
                {
                  id: "cached-total",
                  label: "With Prompt Caching Enabled",
                  detail: `Reads ${formatUSD(result.cacheReadCost)} + Overhead ${formatUSD(result.cacheWriteAndStorageCost)} + Dynamic/Out ${formatUSD(result.dynamicAndOutputCost)}`,
                  amount: `${formatUSD(result.cachedMonthlyTotal)}/mo`,
                  sharePercent: (result.cachedMonthlyTotal / maxCost) * 100,
                  highlight: result.isNetPositive,
                },
              ]}
            />
          </div>

          <ShareEstimateButton params={shareParams} />
        </>
      }
      footer="Models Anthropic 1.25x cache write surcharge + 90% read discount, Gemini 75% read discount + hourly storage fee, and OpenAI automatic prompt caching discounts."
    />
  );
}
