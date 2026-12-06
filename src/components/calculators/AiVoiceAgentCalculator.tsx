"use client";

import { useMemo, useState } from "react";
import { VOICE_AGENT_RATES } from "@/data/pricing-rates";
import {
  DEFAULT_VOICE_AGENT_INPUT,
  calculateVoiceAgentCost,
  voiceAgentQuerySchema,
  type OrchestrationId,
  type SttId,
  type TelephonyId,
  type TtsId,
  type VoiceAgentInput,
  type VoiceLlmId,
} from "@/lib/calculators/ai-voice-agent-cost";
import {
  formatCompactNumber,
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

type PresetId = "lean" | "vapiStandard" | "enterpriseSupport";

const PRESETS: Record<PresetId, VoiceAgentInput> = {
  lean: {
    monthlyCalls: 1_500,
    avgCallMinutes: 3,
    orchestrationId: "selfHosted",
    sttId: "deepgramNova",
    llmId: "geminiFlash",
    ttsId: "deepgramAura",
    telephonyId: "telnyxUs",
  },
  vapiStandard: {
    monthlyCalls: 2_500,
    avgCallMinutes: 4,
    orchestrationId: "vapi",
    sttId: "deepgramNova",
    llmId: "gpt4oMini",
    ttsId: "elevenLabs",
    telephonyId: "twilioUs",
  },
  enterpriseSupport: {
    monthlyCalls: 15_000,
    avgCallMinutes: 6,
    orchestrationId: "vapi",
    sttId: "deepgramNova",
    llmId: "gpt4o",
    ttsId: "elevenLabs",
    telephonyId: "twilioUs",
  },
};

export function AiVoiceAgentCalculator() {
  const {
    state: input,
    hasInitialQuery,
    setState: setInput,
    resetState,
  } = useCalculatorUrlState(voiceAgentQuerySchema, DEFAULT_VOICE_AGENT_INPUT);
  const [selectedPreset, setSelectedPreset] = useState<PresetId | undefined>(
    "vapiStandard",
  );
  const activePreset =
    hasInitialQuery && selectedPreset === "vapiStandard"
      ? undefined
      : selectedPreset;

  const shareParams = useMemo(
    () => ({
      monthlyCalls: input.monthlyCalls,
      avgCallMinutes: input.avgCallMinutes,
      orchestrationId: input.orchestrationId,
      sttId: input.sttId,
      llmId: input.llmId,
      ttsId: input.ttsId,
      telephonyId: input.telephonyId,
    }),
    [input],
  );

  useDebouncedUrlSync(shareParams);

  const result = useMemo(() => calculateVoiceAgentCost(input), [input]);

  const updateField = <K extends keyof VoiceAgentInput>(
    key: K,
    value: VoiceAgentInput[K],
  ) => {
    setSelectedPreset(undefined);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <CalculatorShell
      ariaLabel="AI Voice Agent Cost Per Minute Calculator"
      title="Call Volume & Voice Stack"
      onReset={() => {
        setSelectedPreset("vapiStandard");
        resetState();
      }}
      presets={
        <PresetButtonGroup<PresetId>
          label="Voice stack presets"
          selectedId={activePreset}
          onSelect={(id) => {
            setSelectedPreset(id);
            setInput(PRESETS[id]);
          }}
          options={[
            { id: "lean", label: "Lowest Cost (LiveKit + Deepgram)" },
            { id: "vapiStandard", label: "Vapi + ElevenLabs + Twilio" },
            { id: "enterpriseSupport", label: "High-Volume Support (15K calls)" },
          ]}
        />
      }
      inputs={
        <>
          <SliderInputPair
            id="voice-monthly-calls"
            label="Monthly Inbound / Outbound Calls"
            value={input.monthlyCalls}
            min={0}
            max={100_000}
            step={250}
            formattedValue={`${formatCompactNumber(result.totalMinutes)} min / mo`}
            helperText="Total voice calls handled per month."
            onChange={(v) => updateField("monthlyCalls", v)}
          />

          <SliderInputPair
            id="voice-avg-minutes"
            label="Average Call Duration"
            value={input.avgCallMinutes}
            min={0}
            max={60}
            step={0.5}
            suffix="min"
            helperText="Average connected call duration in minutes."
            onChange={(v) => updateField("avgCallMinutes", v)}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="voice-orchestration"
                className="block text-sm font-medium text-slate-900"
              >
                Orchestration Platform
              </label>
              <select
                id="voice-orchestration"
                value={input.orchestrationId}
                onChange={(e) =>
                  updateField(
                    "orchestrationId",
                    e.target.value as OrchestrationId,
                  )
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25"
              >
                {Object.entries(VOICE_AGENT_RATES.orchestration).map(
                  ([key, item]) => (
                    <option key={key} value={key}>
                      {item.label} ({formatUnitUSD(item.perMinute)}/min)
                    </option>
                  ),
                )}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="voice-stt"
                className="block text-sm font-medium text-slate-900"
              >
                Speech-to-Text (STT)
              </label>
              <select
                id="voice-stt"
                value={input.sttId}
                onChange={(e) => updateField("sttId", e.target.value as SttId)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25"
              >
                {Object.entries(VOICE_AGENT_RATES.stt).map(([key, item]) => (
                  <option key={key} value={key}>
                    {item.label} ({formatUnitUSD(item.perMinute)}/min)
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="voice-llm"
                className="block text-sm font-medium text-slate-900"
              >
                Conversational LLM
              </label>
              <select
                id="voice-llm"
                value={input.llmId}
                onChange={(e) =>
                  updateField("llmId", e.target.value as VoiceLlmId)
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25"
              >
                {Object.entries(VOICE_AGENT_RATES.llm).map(([key, item]) => (
                  <option key={key} value={key}>
                    {item.label} ({formatUnitUSD(item.perMinute)}/min)
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="voice-tts"
                className="block text-sm font-medium text-slate-900"
              >
                Text-to-Speech (TTS)
              </label>
              <select
                id="voice-tts"
                value={input.ttsId}
                onChange={(e) => updateField("ttsId", e.target.value as TtsId)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25"
              >
                {Object.entries(VOICE_AGENT_RATES.tts).map(([key, item]) => (
                  <option key={key} value={key}>
                    {item.label} ({formatUnitUSD(item.perMinute)}/min)
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="voice-telephony"
                className="block text-sm font-medium text-slate-900"
              >
                Telephony / SIP Carrier
              </label>
              <select
                id="voice-telephony"
                value={input.telephonyId}
                onChange={(e) =>
                  updateField("telephonyId", e.target.value as TelephonyId)
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:border-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/25"
              >
                {Object.entries(VOICE_AGENT_RATES.telephony).map(
                  ([key, item]) => (
                    <option key={key} value={key}>
                      {item.label} ({formatUnitUSD(item.perMinute)}/min)
                    </option>
                  ),
                )}
              </select>
            </div>
          </div>
        </>
      }
      results={
        <>
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <ResultMetricCard
                label="All-In Cost Per Minute"
                value={`${formatUnitUSD(result.costPerMinute)}/min`}
                sublabel={`${formatUnitUSD(result.costPerCall)} per ${input.avgCallMinutes}-minute call`}
                variant="primary"
              />
              <ResultMetricCard
                label="Estimated Monthly Total"
                value={formatUSD(result.monthlyTotal)}
                sublabel={`${formatCompactNumber(result.totalMinutes)} minutes/mo · ${formatUSD(result.annualTotal, { whole: true })}/yr`}
              />
            </div>

            <BreakdownTable
              caption="Voice agent per-minute and monthly layer breakdown"
              rows={result.layers.map((layer) => ({
                id: layer.id,
                label: layer.layer,
                detail: `${layer.providerLabel} (${formatUnitUSD(layer.perMinute)}/min)`,
                amount: formatUSD(layer.monthlyCost),
                sharePercent: layer.sharePercent,
              }))}
              totalLabel="Total Monthly Stack"
              totalAmount={formatUSD(result.monthlyTotal)}
            />

            <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-700">
              <p className="font-semibold uppercase tracking-wider text-slate-600">
                Native Speech-to-Speech Comparison
              </p>
              <div className="mt-2 space-y-1">
                <div className="flex justify-between">
                  <span>OpenAI Realtime Mini + Telephony</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {formatUSD(result.realtimeMiniMonthly)}/mo
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>OpenAI Realtime Full + Telephony</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {formatUSD(result.realtimeFullMonthly)}/mo
                  </span>
                </div>
              </div>
            </div>
          </div>

          <ShareEstimateButton params={shareParams} />
        </>
      }
      footer="Modular voice pipeline assumes ~1,200 LLM tokens/minute and ~750 TTS characters/minute. Actual TTS costs vary with speech rate and silence ratios."
    />
  );
}
