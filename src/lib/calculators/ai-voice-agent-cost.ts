import { z } from "zod";
import { VOICE_AGENT_RATES } from "@/data/pricing-rates";
import { roundTo, safeDivide, safeNumber } from "@/lib/formatters";
import { clampedNumberParam, enumParam } from "@/lib/validation/query-params";

export const ORCHESTRATION_IDS = ["selfHosted", "vapi", "bland"] as const;
export const STT_IDS = ["deepgramNova", "assemblyAi", "whisperApi"] as const;
export const VOICE_LLM_IDS = [
  "geminiFlash",
  "gpt4oMini",
  "gpt4o",
  "claudeSonnet",
] as const;
export const TTS_IDS = ["deepgramAura", "openaiTts", "elevenLabs"] as const;
export const TELEPHONY_IDS = ["twilioUs", "telnyxUs", "webRtc"] as const;

export type OrchestrationId = (typeof ORCHESTRATION_IDS)[number];
export type SttId = (typeof STT_IDS)[number];
export type VoiceLlmId = (typeof VOICE_LLM_IDS)[number];
export type TtsId = (typeof TTS_IDS)[number];
export type TelephonyId = (typeof TELEPHONY_IDS)[number];

export interface VoiceAgentInput {
  monthlyCalls: number;
  avgCallMinutes: number;
  orchestrationId: OrchestrationId;
  sttId: SttId;
  llmId: VoiceLlmId;
  ttsId: TtsId;
  telephonyId: TelephonyId;
}

export const DEFAULT_VOICE_AGENT_INPUT: VoiceAgentInput = {
  monthlyCalls: 2_500,
  avgCallMinutes: 4,
  orchestrationId: "vapi",
  sttId: "deepgramNova",
  llmId: "gpt4oMini",
  ttsId: "elevenLabs",
  telephonyId: "twilioUs",
};

export const voiceAgentQuerySchema = z.object({
  monthlyCalls: clampedNumberParam(0, 500_000, DEFAULT_VOICE_AGENT_INPUT.monthlyCalls),
  avgCallMinutes: clampedNumberParam(0, 120, DEFAULT_VOICE_AGENT_INPUT.avgCallMinutes),
  orchestrationId: enumParam(
    ORCHESTRATION_IDS,
    DEFAULT_VOICE_AGENT_INPUT.orchestrationId,
  ),
  sttId: enumParam(STT_IDS, DEFAULT_VOICE_AGENT_INPUT.sttId),
  llmId: enumParam(VOICE_LLM_IDS, DEFAULT_VOICE_AGENT_INPUT.llmId),
  ttsId: enumParam(TTS_IDS, DEFAULT_VOICE_AGENT_INPUT.ttsId),
  telephonyId: enumParam(TELEPHONY_IDS, DEFAULT_VOICE_AGENT_INPUT.telephonyId),
});

export interface VoiceLayerBreakdown {
  id: string;
  layer: string;
  providerLabel: string;
  perMinute: number;
  monthlyCost: number;
  sharePercent: number;
}

export interface VoiceAgentResult {
  totalMinutes: number;
  costPerMinute: number;
  costPerCall: number;
  monthlyTotal: number;
  annualTotal: number;
  layers: VoiceLayerBreakdown[];
  realtimeMiniMonthly: number;
  realtimeFullMonthly: number;
}

export function calculateVoiceAgentCost(
  input: VoiceAgentInput,
): VoiceAgentResult {
  const calls = Math.max(0, safeNumber(input.monthlyCalls, 0));
  const avgMinutes = Math.max(0, safeNumber(input.avgCallMinutes, 0));
  const totalMinutes = calls * avgMinutes;

  const orch = VOICE_AGENT_RATES.orchestration[input.orchestrationId];
  const stt = VOICE_AGENT_RATES.stt[input.sttId];
  const llm = VOICE_AGENT_RATES.llm[input.llmId];
  const tts = VOICE_AGENT_RATES.tts[input.ttsId];
  const tel = VOICE_AGENT_RATES.telephony[input.telephonyId];

  const rawLayers = [
    { id: "orchestration", layer: "Orchestration", providerLabel: orch.label, perMinute: orch.perMinute },
    { id: "stt", layer: "Speech-to-Text (STT)", providerLabel: stt.label, perMinute: stt.perMinute },
    { id: "llm", layer: "LLM Inference", providerLabel: llm.label, perMinute: llm.perMinute },
    { id: "tts", layer: "Text-to-Speech (TTS)", providerLabel: tts.label, perMinute: tts.perMinute },
    { id: "telephony", layer: "Telephony / SIP", providerLabel: tel.label, perMinute: tel.perMinute },
  ];

  const costPerMinute = rawLayers.reduce((sum, item) => sum + item.perMinute, 0);
  const monthlyTotal = totalMinutes * costPerMinute;
  const costPerCall = avgMinutes * costPerMinute;

  const layers: VoiceLayerBreakdown[] = rawLayers.map((item) => {
    const layerMonthly = item.perMinute * totalMinutes;
    return {
      ...item,
      perMinute: roundTo(item.perMinute, 4),
      monthlyCost: roundTo(layerMonthly, 2),
      sharePercent: roundTo(safeDivide(item.perMinute * 100, costPerMinute, 0), 1),
    };
  });

  const telephonyPerMin = tel.perMinute;
  const realtimeMiniMonthly =
    totalMinutes *
    (VOICE_AGENT_RATES.realtimeComparison.openaiRealtimeMini.perMinute +
      telephonyPerMin);
  const realtimeFullMonthly =
    totalMinutes *
    (VOICE_AGENT_RATES.realtimeComparison.openaiRealtimeFull.perMinute +
      telephonyPerMin);

  return {
    totalMinutes: Math.round(totalMinutes),
    costPerMinute: roundTo(costPerMinute, 4),
    costPerCall: roundTo(costPerCall, 4),
    monthlyTotal: roundTo(monthlyTotal, 2),
    annualTotal: roundTo(monthlyTotal * 12, 2),
    layers,
    realtimeMiniMonthly: roundTo(realtimeMiniMonthly, 2),
    realtimeFullMonthly: roundTo(realtimeFullMonthly, 2),
  };
}
