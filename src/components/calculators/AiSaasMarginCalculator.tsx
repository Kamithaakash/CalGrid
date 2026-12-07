"use client";

import { useMemo, useState } from "react";
import { ALL_LLM_MODELS } from "@/data/pricing-rates";
import {
  DEFAULT_AI_SAAS_MARGIN_INPUT,
  SAAS_LLM_MODEL_IDS,
  calculateAiSaasMargin,
  aiSaasMarginQuerySchema,
  type AiSaasMarginInput,
  type SaasLlmModelId,
} from "@/lib/calculators/ai-saas-gross-margin";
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

type PresetId = "consumerApp" | "b2bPro" | "heavyAgent";

const PRESETS: Record<PresetId, AiSaasMarginInput> = {
  consumerApp: {
    subscriptionPriceUsd: 19,
    payingCustomers: 1_000,
    requestsPerUserMonth: 200,
    avgInputTokens: 1_200,
    avgOutputTokens: 350,
    modelId: "gemini-2.5-flash",
    infraCostPerUserUsd: 0.4,
  },
  b2bPro: {
    subscriptionPriceUsd: 29,
    payingCustomers: 500,
    requestsPerUserMonth: 250,
    avgInputTokens: 1_500,
    avgOutputTokens: 450,
    modelId: "gpt-4.1",
    infraCostPerUserUsd: 0.75,
  },
  heavyAgent: {
    subscriptionPriceUsd: 99,
    payingCustomers: 200,
    requestsPerUserMonth: 600,
    avgInputTokens: 4_000,
    avgOutputTokens: 800,
    modelId: "claude-sonnet-4",
    infraCostPerUserUsd: 2.0,
  },
};

const SAAS_MODELS = ALL_LLM_MODELS.filter((m) =>
  (SAAS_LLM_MODEL_IDS as readonly string[]).includes(m.id),
);

export function AiSaasMarginCalculator() {
  const {
    state: input,
    hasInitialQuery,
    setState: setInput,
    resetState,
  } = useCalculatorUrlState(
    aiSaasMarginQuerySchema,
    DEFAULT_AI_SAAS_MARGIN_INPUT,
  );
  const [selectedPreset, setSelectedPreset] = useState<PresetId | undefined>(
    "b2bPro",
  );
  const activePreset =
    hasInitialQuery && selectedPreset === "b2bPro" ? undefined : selectedPreset;

  const shareParams = useMemo(
    () => ({
      subscriptionPriceUsd: input.subscriptionPriceUsd,
      payingCustomers: input.payingCustomers,
      requestsPerUserMonth: input.requestsPerUserMonth,
      avgInputTokens: input.avgInputTokens,
      avgOutputTokens: input.avgOutputTokens,
      modelId: input.modelId,
      infraCostPerUserUsd: input.infraCostPerUserUsd,
    }),
    [input],
  );

  useDebouncedUrlSync(shareParams);
  const result = useMemo(() => calculateAiSaasMargin(input), [input]);

  const updateField = <K extends keyof AiSaasMarginInput>(
    key: K,
    value: AiSaasMarginInput[K],
  ) => {
    setSelectedPreset(undefined);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const mrrBase = Math.max(0.0001, result.mrr);

  return (
    <CalculatorShell
      ariaLabel="AI Wrapper SaaS Gross Margin Calculator"
      title="Subscription Pricing & User AI Usage"
      onReset={() => {
        setSelectedPreset("b2bPro");
        resetState();
      }}
      presets={
        <PresetButtonGroup<PresetId>
          label="SaaS tier presets"
          selectedId={activePreset}
          onSelect={(id) => {
            setSelectedPreset(id);
            setInput(PRESETS[id]);
          }}
          options={[
            { id: "consumerApp", label: "$19/mo App (Gemini Flash)" },
            { id: "b2bPro", label: "$29/mo Pro SaaS (GPT-4.1)" },
            { id: "heavyAgent", label: "$99/mo AI Agent (Sonnet 4)" },
          ]}
        />
      }
      inputs={
        <>
          <div className="space-y-1.5">
            <label
              htmlFor="saas-llm-model"
              className="block text-sm font-medium text-slate-900"
            >
              Underlying LLM Model
            </label>
            <select
              id="saas-llm-model"
              value={input.modelId}
              onChange={(e) =>
                updateField("modelId", e.target.value as SaasLlmModelId)
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25"
            >
              {SAAS_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.provider} {m.name} (${m.inputPer1M} in / ${m.outputPer1M} out)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SliderInputPair
              id="saas-price"
              label="Monthly Plan Price"
              value={input.subscriptionPriceUsd}
              min={5}
              max={500}
              step={1}
              prefix="$"
              helperText="Monthly subscription price per paying seat."
              onChange={(v) => updateField("subscriptionPriceUsd", v)}
            />
            <SliderInputPair
              id="saas-customers"
              label="Paying Subscribers"
              value={input.payingCustomers}
              min={1}
              max={25_000}
              step={50}
              helperText="Active monthly paying customers."
              onChange={(v) => updateField("payingCustomers", v)}
            />
          </div>

          <SliderInputPair
            id="saas-req-user"
            label="Avg AI Requests per User / Month"
            value={input.requestsPerUserMonth}
            min={0}
            max={5_000}
            step={25}
            helperText="Average monthly prompts executed per active subscriber."
            onChange={(v) => updateField("requestsPerUserMonth", v)}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SliderInputPair
              id="saas-in-tok"
              label="Avg Input Tokens / Request"
              value={input.avgInputTokens}
              min={0}
              max={30_000}
              step={100}
              suffix="tok"
              onChange={(v) => updateField("avgInputTokens", v)}
            />
            <SliderInputPair
              id="saas-out-tok"
              label="Avg Output Tokens / Request"
              value={input.avgOutputTokens}
              min={0}
              max={8_000}
              step={50}
              suffix="tok"
              onChange={(v) => updateField("avgOutputTokens", v)}
            />
          </div>

          <SliderInputPair
            id="saas-infra-user"
            label="Hosting / Vector DB Cost per User"
            value={input.infraCostPerUserUsd}
            min={0}
            max={25}
            step={0.25}
            prefix="$"
            helperText="Non-LLM variable COGS per user (database, storage, auth, email)."
            onChange={(v) => updateField("infraCostPerUserUsd", v)}
          />
        </>
      }
      results={
        <>
          <div className="space-y-3">
            <ResultMetricCard
              label="SaaS Gross Margin"
              value={formatPercent(result.grossMarginPercent)}
              sublabel={`${formatUSD(result.grossProfitPerUser)} net profit/user · ${formatUSD(result.monthlyGrossProfit, { whole: true })}/mo gross profit`}
              variant={result.grossMarginPercent >= 70 ? "positive" : "primary"}
            />

            <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-700">
              <div className="flex items-center justify-between">
                <span>Power-User Break-Even Cap</span>
                <span className="font-mono text-sm font-bold tabular-nums text-slate-900">
                  {formatNumber(result.breakEvenRequestsPerUser)} req/mo
                </span>
              </div>
              <p className="mt-1 text-slate-500">
                Any single subscriber exceeding this monthly request count becomes
                margin-negative on this plan.
              </p>
            </div>

            <BreakdownTable
              caption="AI SaaS monthly revenue and COGS breakdown"
              rows={[
                {
                  id: "mrr",
                  label: "Gross Monthly Revenue (MRR)",
                  detail: `${formatNumber(input.payingCustomers)} seats × ${formatUSD(input.subscriptionPriceUsd)}`,
                  amount: formatUSD(result.mrr),
                  sharePercent: 100,
                },
                {
                  id: "ai-cogs",
                  label: `LLM API COGS (${result.modelName})`,
                  detail: `${formatUSD(result.aiCostPerUser)} / user`,
                  amount: `-${formatUSD(result.totalAiCogs)}`,
                  sharePercent: (result.totalAiCogs / mrrBase) * 100,
                },
                {
                  id: "stripe",
                  label: "Stripe Fees (2.9% + $0.30)",
                  detail: `${formatUSD(result.stripeFeePerUser)} / user`,
                  amount: `-${formatUSD(result.totalStripeFees)}`,
                  sharePercent: (result.totalStripeFees / mrrBase) * 100,
                },
                {
                  id: "infra",
                  label: "Hosting & DB COGS",
                  detail: `${formatUSD(input.infraCostPerUserUsd)} / user`,
                  amount: `-${formatUSD(result.totalInfraCogs)}`,
                  sharePercent: (result.totalInfraCogs / mrrBase) * 100,
                },
              ]}
              totalLabel="Monthly Gross Profit"
              totalAmount={formatUSD(result.monthlyGrossProfit)}
            />
          </div>

          <ShareEstimateButton params={shareParams} />
        </>
      }
      footer="US SaaS benchmark: 75%+ gross margin is considered venture-grade; below 60% signals a need for model routing, prompt caching, or credit-based pricing."
    />
  );
}
