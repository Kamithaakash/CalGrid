/**
 * Centralized benchmark pricing constants for CalcGrid.site.
 * All rates are in USD ($) per standard unit (e.g., per 1M tokens, per minute, per GB-month).
 * Update PRICING_LAST_UPDATED whenever provider tiers are refreshed.
 */

export const PRICING_LAST_UPDATED = "2026-12";
export const PRICING_LAST_UPDATED_ISO = "2026-12-06";
export const PRICING_UPDATED_BADGE = "Updated Dec 2026";

export interface LlmModelRate {
  id: string;
  provider: "Google" | "OpenAI" | "Anthropic";
  name: string;
  /** USD per 1,000,000 uncached input tokens */
  inputPer1M: number;
  /** USD per 1,000,000 cached input tokens */
  cachedInputPer1M: number;
  /** USD per 1,000,000 output tokens */
  outputPer1M: number;
  /** Optional batch API discount multiplier (e.g. 0.5 = 50% off) */
  batchMultiplier: number;
  /** Context cache storage cost per 1M tokens per hour (USD), 0 if write-only */
  cacheStoragePer1MPerHour: number;
  /** Cache write multiplier relative to base input rate (e.g. 1.25 for Anthropic 5m cache, 1.0 for Gemini/OpenAI) */
  cacheWriteMultiplier: number;
  /** Short tier label */
  tier: "Budget / High-Throughput" | "Flagship / Reasoning" | "Ultra-Low Latency";
}

export const GEMINI_MODELS: readonly LlmModelRate[] = [
  {
    id: "gemini-2.5-flash-lite",
    provider: "Google",
    name: "Gemini 2.5 Flash-Lite",
    inputPer1M: 0.1,
    cachedInputPer1M: 0.025,
    outputPer1M: 0.4,
    batchMultiplier: 0.5,
    cacheStoragePer1MPerHour: 1.0,
    cacheWriteMultiplier: 1.0,
    tier: "Ultra-Low Latency",
  },
  {
    id: "gemini-2.5-flash",
    provider: "Google",
    name: "Gemini 2.5 Flash",
    inputPer1M: 0.3,
    cachedInputPer1M: 0.075,
    outputPer1M: 2.5,
    batchMultiplier: 0.5,
    cacheStoragePer1MPerHour: 1.0,
    cacheWriteMultiplier: 1.0,
    tier: "Budget / High-Throughput",
  },
  {
    id: "gemini-2.5-pro",
    provider: "Google",
    name: "Gemini 2.5 Pro (<=200K)",
    inputPer1M: 1.25,
    cachedInputPer1M: 0.3125,
    outputPer1M: 10.0,
    batchMultiplier: 0.5,
    cacheStoragePer1MPerHour: 4.5,
    cacheWriteMultiplier: 1.0,
    tier: "Flagship / Reasoning",
  },
] as const;

export const OPENAI_MODELS: readonly LlmModelRate[] = [
  {
    id: "gpt-4o-mini",
    provider: "OpenAI",
    name: "GPT-4o mini",
    inputPer1M: 0.15,
    cachedInputPer1M: 0.075,
    outputPer1M: 0.6,
    batchMultiplier: 0.5,
    cacheStoragePer1MPerHour: 0,
    cacheWriteMultiplier: 1.0,
    tier: "Ultra-Low Latency",
  },
  {
    id: "gpt-4.1",
    provider: "OpenAI",
    name: "GPT-4.1",
    inputPer1M: 2.0,
    cachedInputPer1M: 0.5,
    outputPer1M: 8.0,
    batchMultiplier: 0.5,
    cacheStoragePer1MPerHour: 0,
    cacheWriteMultiplier: 1.0,
    tier: "Flagship / Reasoning",
  },
  {
    id: "gpt-4o",
    provider: "OpenAI",
    name: "GPT-4o",
    inputPer1M: 2.5,
    cachedInputPer1M: 1.25,
    outputPer1M: 10.0,
    batchMultiplier: 0.5,
    cacheStoragePer1MPerHour: 0,
    cacheWriteMultiplier: 1.0,
    tier: "Flagship / Reasoning",
  },
] as const;

export const CLAUDE_MODELS: readonly LlmModelRate[] = [
  {
    id: "claude-3.5-haiku",
    provider: "Anthropic",
    name: "Claude 3.5 Haiku",
    inputPer1M: 0.8,
    cachedInputPer1M: 0.08,
    outputPer1M: 4.0,
    batchMultiplier: 0.5,
    cacheStoragePer1MPerHour: 0,
    cacheWriteMultiplier: 1.25,
    tier: "Budget / High-Throughput",
  },
  {
    id: "claude-sonnet-4",
    provider: "Anthropic",
    name: "Claude Sonnet 4",
    inputPer1M: 3.0,
    cachedInputPer1M: 0.3,
    outputPer1M: 15.0,
    batchMultiplier: 0.5,
    cacheStoragePer1MPerHour: 0,
    cacheWriteMultiplier: 1.25,
    tier: "Flagship / Reasoning",
  },
  {
    id: "claude-opus-4",
    provider: "Anthropic",
    name: "Claude Opus 4",
    inputPer1M: 15.0,
    cachedInputPer1M: 1.5,
    outputPer1M: 75.0,
    batchMultiplier: 0.5,
    cacheStoragePer1MPerHour: 0,
    cacheWriteMultiplier: 1.25,
    tier: "Flagship / Reasoning",
  },
] as const;

export const ALL_LLM_MODELS: readonly LlmModelRate[] = [
  ...GEMINI_MODELS,
  ...OPENAI_MODELS,
  ...CLAUDE_MODELS,
] as const;

/**
 * AI Voice Agent per-minute benchmark rates (USD per active call minute).
 */
export const VOICE_AGENT_RATES = {
  orchestration: {
    selfHosted: { label: "Self-Hosted / LiveKit OSS", perMinute: 0.005 },
    vapi: { label: "Vapi Platform", perMinute: 0.05 },
    bland: { label: "Bland AI Managed", perMinute: 0.09 },
  },
  stt: {
    deepgramNova: { label: "Deepgram Nova-2", perMinute: 0.0043 },
    assemblyAi: { label: "AssemblyAI Streaming", perMinute: 0.006 },
    whisperApi: { label: "OpenAI Whisper API", perMinute: 0.006 },
  },
  llm: {
    geminiFlash: { label: "Gemini 2.5 Flash (~1.2K tok/min)", perMinute: 0.002 },
    gpt4oMini: { label: "GPT-4o mini (~1.2K tok/min)", perMinute: 0.003 },
    gpt4o: { label: "GPT-4o (~1.2K tok/min)", perMinute: 0.025 },
    claudeSonnet: { label: "Claude Sonnet 4 (~1.2K tok/min)", perMinute: 0.032 },
  },
  tts: {
    deepgramAura: { label: "Deepgram Aura", perMinute: 0.015 },
    openaiTts: { label: "OpenAI TTS", perMinute: 0.018 },
    elevenLabs: { label: "ElevenLabs Flash/Turbo", perMinute: 0.045 },
  },
  telephony: {
    twilioUs: { label: "Twilio US Voice", perMinute: 0.014 },
    telnyxUs: { label: "Telnyx US SIP", perMinute: 0.007 },
    webRtc: { label: "Browser WebRTC (No PSTN)", perMinute: 0.0 },
  },
  realtimeComparison: {
    openaiRealtimeMini: { label: "OpenAI Realtime Mini", perMinute: 0.06 },
    openaiRealtimeFull: { label: "OpenAI Realtime (Full)", perMinute: 0.24 },
  },
} as const;

/**
 * RAG & Vector Database benchmark rates (USD, US-East cloud regions).
 */
export const VECTOR_DB_RATES = {
  pinecone: {
    name: "Pinecone Serverless",
    storagePerGbMonth: 0.33,
    readUnitsPer1M: 8.25,
    writeUnitsPer1M: 2.0,
    baseMonthlyFee: 0,
  },
  qdrant: {
    name: "Qdrant Cloud",
    storagePerGbMonth: 0.42,
    ramPerGbMonth: 6.5,
    baseMonthlyFee: 25,
  },
  weaviate: {
    name: "Weaviate Serverless",
    per1MVectorDimensionsMonth: 0.095,
    baseMonthlyFee: 25,
  },
  neonPgvector: {
    name: "Neon Postgres (pgvector)",
    storagePerGbMonth: 0.35,
    computePerCuHour: 0.16,
    baseMonthlyFee: 19,
  },
} as const;
