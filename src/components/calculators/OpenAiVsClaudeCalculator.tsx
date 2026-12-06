"use client";

import { useMemo, useState } from "react";
import { CLAUDE_MODELS, OPENAI_MODELS } from "@/data/pricing-rates";
import {
  DEFAULT_OPENAI_VS_CLAUDE_INPUT,
  calculateOpenAiVsClaude,
  openaiVsClaudeQuerySchema,
  type ClaudeModelId,
  type OpenAiModelId,
  type OpenAiVsClaudeInput,
} from "@/lib/calculators/openai-vs-claude-api-cost";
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

type PresetId = "support" | "coding" | "heavy";

const PRESETS: Record<PresetId, OpenAiVsClaudeInput> = {
  support: {
    openaiModelId: "gpt-4o-mini",
    claudeModelId: "claude-3.5-haiku",
    dailyRequests: 25_000,
    avgInputTokens: 1_200,
    avgOutputTokens: 300,
    cacheHitPercent: 40,
  },
  coding: {
    openaiModelId: "gpt-4.1",
    claudeModelId: "claude-sonnet-4",
    dailyRequests: 15_000,
    avgInputTokens: 1_800,
    avgOutputTokens: 500,
    cacheHitPercent: 30,
  },
  heavy: {
    openaiModelId: "gpt-4o",
    claudeModelId: "claude-opus-4",
    dailyRequests: 5_000,
    avgInputTokens: 6_000,
    avgOutputTokens: 1_200,
    cacheHitPercent: 50,
  },
};

export function OpenAiVsClaudeCalculator() {
  const {
    state: input,
    hasInitialQuery,
    setState: setInput,
    resetState,
  } = useCalculatorUrlState(
    openaiVsClaudeQuerySchema,
    DEFAULT_OPENAI_VS_CLAUDE_INPUT,
  );
  const [selectedPreset, setSelectedPreset] = useState<PresetId | undefined>(
    "coding",
  );
  const activePreset =
    hasInitialQuery && selectedPreset === "coding" ? undefined : selectedPreset;

  const shareParams = useMemo(
    () => ({
      openaiModelId: input.openaiModelId,
      claudeModelId: input.claudeModelId,
      dailyRequests: input.dailyRequests,
      avgInputTokens: input.avgInputTokens,
      avgOutputTokens: input.avgOutputTokens,
      cacheHitPercent: input.cacheHitPercent,
    }),
    [input],
  );

  useDebouncedUrlSync(shareParams);

  const result = useMemo(() => calculateOpenAiVsClaude(input), [input]);

  const updateField = <K extends keyof OpenAiVsClaudeInput>(
    key: K,
    value: OpenAiVsClaudeInput[K],
  ) => {
    setSelectedPreset(undefined);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const maxMonthly = Math.max(
    0.0001,
    result.openai.monthlyTotal,
    result.claude.monthlyTotal,
    result.geminiReferenceMonthly,
  );

  return (
    <CalculatorShell
      ariaLabel="OpenAI vs. Claude API Cost Calculator"
      title="Model Pair & Traffic Volume"
      onReset={() => {
        setSelectedPreset("coding");
        resetState();
      }}
      presets={
        <PresetButtonGroup<PresetId>
          label="Comparison presets"
          selectedId={activePreset}
          onSelect={(id) => {
            setSelectedPreset(id);
            setInput(PRESETS[id]);
          }}
          options={[
            { id: "support", label: "Budget (Mini vs. Haiku)" },
            { id: "coding", label: "Flagship (GPT-4.1 vs. Sonnet 4)" },
            { id: "heavy", label: "Reasoning (GPT-4o vs. Opus 4)" },
          ]}
        />
      }
      inputs={
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="openai-model-select"
                className="block text-sm font-medium text-slate-900"
              >
                OpenAI Model
              </label>
              <select
                id="openai-model-select"
                value={input.openaiModelId}
                onChange={(e) =>
                  updateField("openaiModelId", e.target.value as OpenAiModelId)
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25"
              >
                {OPENAI_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} (${m.inputPer1M}/${m.outputPer1M})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="claude-model-select"
                className="block text-sm font-medium text-slate-900"
              >
                Anthropic Claude Model
              </label>
              <select
                id="claude-model-select"
                value={input.claudeModelId}
                onChange={(e) =>
                  updateField("claudeModelId", e.target.value as ClaudeModelId)
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25"
              >
                {CLAUDE_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} (${m.inputPer1M}/${m.outputPer1M})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <SliderInputPair
            id="ovc-daily-requests"
            label="Daily API Requests"
            value={input.dailyRequests}
            min={0}
            max={250_000}
            step={500}
            formattedValue={`${formatCompactNumber(result.monthlyRequests)} / mo`}
            helperText="Total requests per day across your production application."
            onChange={(v) => updateField("dailyRequests", v)}
          />

          <SliderInputPair
            id="ovc-input-tokens"
            label="Average Input Tokens per Request"
            value={input.avgInputTokens}
            min={0}
            max={50_000}
            step={100}
            suffix="tok"
            formattedValue={`${formatCompactNumber(result.monthlyInputTokens)} / mo`}
            helperText="Prompt, system instructions, and conversation history sent per request."
            onChange={(v) => updateField("avgInputTokens", v)}
          />

          <SliderInputPair
            id="ovc-output-tokens"
            label="Average Output Tokens per Request"
            value={input.avgOutputTokens}
            min={0}
            max={16_000}
            step={50}
            suffix="tok"
            formattedValue={`${formatCompactNumber(result.monthlyOutputTokens)} / mo`}
            helperText="Completion tokens returned by the model. Output tokens typically cost 4x–5x input tokens."
            onChange={(v) => updateField("avgOutputTokens", v)}
          />

          <SliderInputPair
            id="ovc-cache-hit"
            label="Prompt Cache Hit Rate"
            value={input.cacheHitPercent}
            min={0}
            max={95}
            step={5}
            suffix="%"
            helperText="Share of input tokens served via prompt caching (OpenAI 50%–75% off; Claude 90% off)."
            onChange={(v) => updateField("cacheHitPercent", v)}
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
                  : `${result.cheaperProvider} Saves You`
              }
              value={
                result.cheaperProvider === "Tie"
                  ? "$0.00/mo"
                  : `${formatUSD(result.monthlyDifference)}/mo`
              }
              sublabel={
                result.cheaperProvider === "Tie"
                  ? "Both selected models produce an identical monthly bill"
                  : `${formatPercent(result.savingsPercent)} cheaper (${formatUSD(result.annualDifference, { whole: true })}/year)`
              }
              variant={result.cheaperProvider === "Tie" ? "primary" : "positive"}
            />

            <BreakdownTable
              caption="OpenAI vs. Claude side-by-side monthly cost comparison"
              rows={[
                {
                  id: "openai",
                  label: `OpenAI ${result.openai.model.name}`,
                  detail: `${formatUnitUSD(result.openai.costPer1kRequests)} / 1K req · In ${formatUSD(result.openai.uncachedInputCost + result.openai.cachedInputCost)} + Out ${formatUSD(result.openai.outputCost)}`,
                  amount: `${formatUSD(result.openai.monthlyTotal)}/mo`,
                  sharePercent: (result.openai.monthlyTotal / maxMonthly) * 100,
                  highlight: result.cheaperProvider === "OpenAI",
                },
                {
                  id: "claude",
                  label: `Anthropic ${result.claude.model.name}`,
                  detail: `${formatUnitUSD(result.claude.costPer1kRequests)} / 1K req · In ${formatUSD(result.claude.uncachedInputCost + result.claude.cachedInputCost)} + Out ${formatUSD(result.claude.outputCost)}`,
                  amount: `${formatUSD(result.claude.monthlyTotal)}/mo`,
                  sharePercent: (result.claude.monthlyTotal / maxMonthly) * 100,
                  highlight: result.cheaperProvider === "Anthropic",
                },
                {
                  id: "gemini-ref",
                  label: "Gemini 2.5 Flash (Benchmark)",
                  detail: "Reference Google API alternative for identical token volume",
                  amount: `${formatUSD(result.geminiReferenceMonthly)}/mo`,
                  sharePercent: (result.geminiReferenceMonthly / maxMonthly) * 100,
                },
              ]}
            />
          </div>

          <ShareEstimateButton params={shareParams} />
        </>
      }
      footer="Uses published 2026 standard USD API rates per 1M tokens. Prompt cache read discounts are applied to the cached share of input tokens."
    />
  );
}
