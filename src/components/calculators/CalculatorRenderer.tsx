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
    default:
      return null;
  }
}
