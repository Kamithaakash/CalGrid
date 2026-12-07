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

/**
 * AI Image & Video Generation API benchmark rates (USD per image / per video second).
 */
export const IMAGE_VIDEO_API_RATES = {
  imageModels: {
    fluxSchnell: { label: "Flux.1 Schnell", perImage: 0.003, tier: "Fast / Draft" },
    fluxPro: { label: "Flux 1.1 Pro", perImage: 0.04, tier: "Photorealistic" },
    gptImageMedium: { label: "OpenAI gpt-image-1 (Medium)", perImage: 0.042, tier: "General Purpose" },
    gptImageHigh: { label: "OpenAI gpt-image-1 (High)", perImage: 0.167, tier: "Studio Quality" },
    midjourneyApi: { label: "Midjourney / Ideogram API", perImage: 0.06, tier: "Design & Typography" },
  },
  videoModels: {
    runwayGen4: { label: "Runway Gen-4 Turbo", perSecond: 0.05, tier: "Commercial Fast" },
    klingPro: { label: "Kling 2.0 Pro (1080p)", perSecond: 0.14, tier: "Cinematic" },
    googleVeo: { label: "Google Veo 3 (with Audio)", perSecond: 0.35, tier: "Flagship Cinema" },
    openaiSora: { label: "OpenAI Sora 2 (1080p)", perSecond: 0.4, tier: "Flagship Video" },
  },
} as const;

/**
 * Self-Hosted GPU rental benchmark rates (RunPod / Lambda Cloud on-demand USD/hr)
 * with realistic sustained batching throughput (output tokens/sec under production load).
 */
export const GPU_HOSTING_RATES = {
  rtx4090: {
    label: "1× RTX 4090 (24GB VRAM)",
    hourlyUsd: 0.59,
    sustainedTokensPerSec: 120,
    recommendedModels: "8B–14B quantized (Llama / Qwen)",
  },
  a100_80: {
    label: "1× A100 80GB SXM",
    hourlyUsd: 1.69,
    sustainedTokensPerSec: 320,
    recommendedModels: "32B–70B FP8/AWQ",
  },
  h100_80: {
    label: "1× H100 80GB SXM",
    hourlyUsd: 2.99,
    sustainedTokensPerSec: 680,
    recommendedModels: "70B FP8 high-throughput vLLM",
  },
  h100_2x: {
    label: "2× H100 80GB SXM Cluster",
    hourlyUsd: 5.98,
    sustainedTokensPerSec: 1_300,
    recommendedModels: "70B–120B low-latency production",
  },
} as const;

/**
 * Cloudflare Workers vs. AWS Lambda benchmark rates (USD, us-east-1).
 */
export const SERVERLESS_COMPUTE_RATES = {
  cloudflareWorkers: {
    baseMonthlyUsd: 5.0,
    includedRequests: 10_000_000,
    perMillionRequestsUsd: 0.3,
    includedCpuMs: 30_000_000,
    perMillionCpuMsUsd: 0.02,
    egressPerGbUsd: 0.0,
  },
  awsLambda: {
    freeRequests: 1_000_000,
    perMillionRequestsUsd: 0.2,
    freeGbSeconds: 400_000,
    perGbSecondUsd: 0.0000166667,
    apiGatewayPerMillionUsd: 1.0,
    freeEgressGb: 100,
    egressPerGbUsd: 0.09,
  },
} as const;

/**
 * Vercel Pro plan overage benchmark rates (USD).
 */
export const VERCEL_PRO_RATES = {
  seatMonthlyUsd: 20,
  includedFastDataTransferGb: 1_000,
  overageFastDataTransferPerGbUsd: 0.15,
  includedEdgeRequests: 10_000_000,
  overageEdgeRequestsPer1MUsd: 2.0,
  includedFunctionGbHours: 1_000,
  overageFunctionGbHourUsd: 0.18,
  includedImageTransformations: 5_000,
  overageImagePer1kUsd: 0.05,
} as const;

/**
 * Serverless Postgres benchmark rates: Neon vs. Supabase (USD).
 */
export const SERVERLESS_POSTGRES_RATES = {
  neon: {
    baseMonthlyUsd: 19,
    includedStorageGb: 10,
    storageOveragePerGbUsd: 0.35,
    includedCuHours: 300,
    cuHourOverageUsd: 0.16,
    includedBranches: 10,
    extraBranchMonthlyUsd: 1.5,
  },
  supabase: {
    baseMonthlyUsd: 25,
    includedComputeCreditUsd: 10,
    includedStorageGb: 8,
    storageOveragePerGbUsd: 0.125,
    includedEgressGb: 250,
    egressOveragePerGbUsd: 0.09,
    computeTiers: {
      micro: { label: "Micro (1GB RAM)", monthlyUsd: 10 },
      small: { label: "Small (2GB RAM)", monthlyUsd: 15 },
      medium: { label: "Medium (4GB RAM)", monthlyUsd: 60 },
      large: { label: "Large (8GB RAM)", monthlyUsd: 110 },
      xlarge: { label: "XL (16GB RAM)", monthlyUsd: 210 },
    },
  },
} as const;

/**
 * Object storage benchmark rates: AWS S3 Standard (us-east-1) vs. Cloudflare R2 (USD).
 */
export const OBJECT_STORAGE_RATES = {
  awsS3: {
    storagePerGbMonth: 0.023,
    classAPer1M: 5.0,
    classBPer1M: 0.4,
    freeEgressGb: 100,
    egressPerGb: 0.09,
  },
  cloudflareR2: {
    freeStorageGb: 10,
    storagePerGbMonth: 0.015,
    freeClassA: 1_000_000,
    classAPer1M: 4.5,
    freeClassB: 10_000_000,
    classBPer1M: 0.36,
    egressPerGb: 0.0,
  },
} as const;

/**
 * Video streaming & CDN benchmark rates (USD).
 */
export const VIDEO_STREAMING_RATES = {
  cloudflareStream: {
    storagePer1kMinutes: 5.0,
    deliveryPer1kMinutes: 1.0,
  },
  mux: {
    storagePer1kMinutes: 3.0,
    deliveryPer1kMinutes1080p: 1.2,
    encodingPer1kNewMinutes: 15.0,
  },
  awsCloudFront: {
    s3StoragePerGb: 0.023,
    egressPerGb: 0.085,
  },
} as const;

/**
 * Kubernetes (EKS/GKE) vs. Managed PaaS (Render / Railway) benchmark rates (USD).
 */
export const K8S_VS_PAAS_RATES = {
  kubernetes: {
    controlPlaneMonthlyUsd: 73.0,
    albAndNatMonthlyUsd: 55.0,
    vcpuMonthlyUsd: 26.0,
    ramGbMonthlyUsd: 3.5,
    egressPerGbUsd: 0.09,
  },
  render: {
    vcpuMonthlyUsd: 36.0,
    ramGbMonthlyUsd: 7.0,
    includedEgressGb: 100,
    egressPerGbUsd: 0.1,
  },
  railway: {
    vcpuMonthlyUsd: 20.0,
    ramGbMonthlyUsd: 10.0,
    egressPerGbUsd: 0.1,
    baseProUsd: 20.0,
  },
} as const;

/**
 * Payment gateway fee benchmark rates (USD).
 */
export const PAYMENT_GATEWAY_RATES = {
  stripeUsDomestic: { label: "Stripe US Domestic Card", percent: 2.9, fixedUsd: 0.3, capUsd: null },
  stripeInternational: { label: "Stripe International Card", percent: 4.4, fixedUsd: 0.3, capUsd: null },
  stripeIntlFx: { label: "Stripe International + FX Conversion", percent: 5.4, fixedUsd: 0.3, capUsd: null },
  stripeAch: { label: "Stripe ACH Direct Debit (US)", percent: 0.8, fixedUsd: 0.0, capUsd: 5.0 },
  stripeBillingAddonPercent: 0.7,
  paypalStandard: { label: "PayPal Standard US", percent: 3.49, fixedUsd: 0.49 },
  merchantOfRecord: { label: "Paddle / Lemon Squeezy (MoR)", percent: 5.0, fixedUsd: 0.5 },
} as const;
