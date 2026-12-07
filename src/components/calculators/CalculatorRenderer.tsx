"use client";

import { GeminiApiPricingCalculator } from "./GeminiApiPricingCalculator";
import { OpenAiVsClaudeCalculator } from "./OpenAiVsClaudeCalculator";
import { AiVoiceAgentCalculator } from "./AiVoiceAgentCalculator";
import { VectorDatabaseCalculator } from "./VectorDatabaseCalculator";
import { PromptCachingSavingsCalculator } from "./PromptCachingSavingsCalculator";
import { ImageVideoApiCalculator } from "./ImageVideoApiCalculator";
import { GpuVsApiCalculator } from "./GpuVsApiCalculator";
import { WorkersVsLambdaCalculator } from "./WorkersVsLambdaCalculator";
import { VercelOverageCalculator } from "./VercelOverageCalculator";
import { NeonVsSupabaseCalculator } from "./NeonVsSupabaseCalculator";
import { S3VsR2Calculator } from "./S3VsR2Calculator";
import { VideoStreamingCalculator } from "./VideoStreamingCalculator";
import { K8sVsPaasCalculator } from "./K8sVsPaasCalculator";
import { AiSaasMarginCalculator } from "./AiSaasMarginCalculator";
import { StripeFeeCalculator } from "./StripeFeeCalculator";
import { SaasChurnCalculator } from "./SaasChurnCalculator";
import { FreelanceRateCalculator } from "./FreelanceRateCalculator";
import { ColdEmailCalculator } from "./ColdEmailCalculator";
import { ShopifyMarginCalculator } from "./ShopifyMarginCalculator";
import { CloudRiSavingsCalculator } from "./CloudRiSavingsCalculator";

export interface CalculatorRendererProps {
  slug: string;
}

export function CalculatorRenderer({ slug }: CalculatorRendererProps) {
  switch (slug) {
    case "gemini-api-pricing-calculator":
      return <GeminiApiPricingCalculator />;
    case "openai-vs-claude-api-cost":
      return <OpenAiVsClaudeCalculator />;
    case "ai-voice-agent-cost-calculator":
      return <AiVoiceAgentCalculator />;
    case "vector-database-cost-calculator":
      return <VectorDatabaseCalculator />;
    case "llm-prompt-caching-savings-calculator":
      return <PromptCachingSavingsCalculator />;
    case "ai-image-video-api-cost-calculator":
      return <ImageVideoApiCalculator />;
    case "self-hosted-llm-gpu-vs-api-cost":
      return <GpuVsApiCalculator />;
    case "cloudflare-workers-vs-aws-lambda-cost":
      return <WorkersVsLambdaCalculator />;
    case "vercel-bandwidth-overage-calculator":
      return <VercelOverageCalculator />;
    case "neon-vs-supabase-pricing-calculator":
      return <NeonVsSupabaseCalculator />;
    case "aws-s3-vs-cloudflare-r2-cost":
      return <S3VsR2Calculator />;
    case "video-streaming-bandwidth-cost-calculator":
      return <VideoStreamingCalculator />;
    case "kubernetes-vs-paas-cost-calculator":
      return <K8sVsPaasCalculator />;
    case "ai-saas-gross-margin-calculator":
      return <AiSaasMarginCalculator />;
    case "stripe-fee-calculator":
      return <StripeFeeCalculator />;
    case "saas-churn-mrr-calculator":
      return <SaasChurnCalculator />;
    case "freelance-developer-rate-calculator":
      return <FreelanceRateCalculator />;
    case "cold-email-infrastructure-cost-calculator":
      return <ColdEmailCalculator />;
    case "shopify-profit-margin-calculator":
      return <ShopifyMarginCalculator />;
    case "cloud-reserved-instance-savings-calculator":
      return <CloudRiSavingsCalculator />;
    default:
      return null;
  }
}
