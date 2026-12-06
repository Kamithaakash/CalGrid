"use client";

import { GeminiApiPricingCalculator } from "./GeminiApiPricingCalculator";
import { OpenAiVsClaudeCalculator } from "./OpenAiVsClaudeCalculator";
import { AiVoiceAgentCalculator } from "./AiVoiceAgentCalculator";
import { VectorDatabaseCalculator } from "./VectorDatabaseCalculator";
import { PromptCachingSavingsCalculator } from "./PromptCachingSavingsCalculator";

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
    default:
      return null;
  }
}
