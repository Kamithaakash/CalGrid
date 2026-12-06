import assert from "node:assert/strict";
import test from "node:test";
import { AI_BATCH_1_CALCULATORS } from "../src/data/guides/ai-batch-1";
import {
  DEFAULT_GEMINI_INPUT,
  calculateGeminiPricing,
  geminiQuerySchema,
} from "../src/lib/calculators/gemini-api-pricing";
import {
  DEFAULT_OPENAI_VS_CLAUDE_INPUT,
  calculateOpenAiVsClaude,
  openaiVsClaudeQuerySchema,
} from "../src/lib/calculators/openai-vs-claude-api-cost";
import {
  DEFAULT_VOICE_AGENT_INPUT,
  calculateVoiceAgentCost,
  voiceAgentQuerySchema,
} from "../src/lib/calculators/ai-voice-agent-cost";
import {
  DEFAULT_VECTOR_DB_INPUT,
  calculateVectorDbCost,
  vectorDbQuerySchema,
} from "../src/lib/calculators/vector-database-cost";
import {
  DEFAULT_PROMPT_CACHING_INPUT,
  calculatePromptCachingSavings,
  promptCachingQuerySchema,
} from "../src/lib/calculators/llm-prompt-caching-savings";
import { parseQueryParams } from "../src/lib/validation/query-params";

function assertFiniteNonNegative(value: number, label: string) {
  assert.ok(Number.isFinite(value), `${label} must be finite, got ${value}`);
  assert.ok(value >= 0, `${label} must be >= 0, got ${value}`);
  assert.ok(!Object.is(value, -0), `${label} must not be -0`);
}

function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter((token) => token.length > 0).length;
}

test("1. Gemini API Pricing engine handles defaults, zero, negative, and extreme inputs", () => {
  const normal = calculateGeminiPricing(DEFAULT_GEMINI_INPUT);
  assertFiniteNonNegative(normal.monthlyTotal, "normal.monthlyTotal");
  assert.ok(normal.monthlyTotal > 0);
  assert.equal(normal.comparisons.length, 3);

  const zero = calculateGeminiPricing({
    ...DEFAULT_GEMINI_INPUT,
    dailyRequests: 0,
    avgInputTokens: 0,
    avgOutputTokens: 0,
    cachedContextTokens: 0,
  });
  assert.equal(zero.monthlyTotal, 0);
  assert.equal(zero.costPer1kRequests, 0);

  const hostile = calculateGeminiPricing({
    ...DEFAULT_GEMINI_INPUT,
    dailyRequests: -500,
    avgInputTokens: Number.NaN,
    avgOutputTokens: Number.POSITIVE_INFINITY,
    cacheHitPercent: 999,
  });
  assertFiniteNonNegative(hostile.monthlyTotal, "hostile.monthlyTotal");

  const parsed = parseQueryParams(
    new URLSearchParams(
      "modelId=<script>&dailyRequests=999999999999999&avgInputTokens=-50&useBatchApi=1",
    ),
    geminiQuerySchema,
    DEFAULT_GEMINI_INPUT,
  );
  assert.equal(parsed.modelId, DEFAULT_GEMINI_INPUT.modelId);
  assert.equal(parsed.dailyRequests, 5_000_000);
  assert.equal(parsed.avgInputTokens, 0);
  assert.equal(parsed.useBatchApi, true);
});

test("2. OpenAI vs. Claude engine handles defaults, zero, and malformed URL params", () => {
  const normal = calculateOpenAiVsClaude(DEFAULT_OPENAI_VS_CLAUDE_INPUT);
  assertFiniteNonNegative(normal.openai.monthlyTotal, "openai.monthlyTotal");
  assertFiniteNonNegative(normal.claude.monthlyTotal, "claude.monthlyTotal");
  assert.equal(normal.cheaperProvider, "OpenAI");

  const zero = calculateOpenAiVsClaude({
    ...DEFAULT_OPENAI_VS_CLAUDE_INPUT,
    dailyRequests: 0,
  });
  assert.equal(zero.openai.monthlyTotal, 0);
  assert.equal(zero.claude.monthlyTotal, 0);
  assert.equal(zero.cheaperProvider, "Tie");

  const parsed = parseQueryParams(
    new URLSearchParams("openaiModelId=bad&dailyRequests=<script>alert(1)</script>"),
    openaiVsClaudeQuerySchema,
    DEFAULT_OPENAI_VS_CLAUDE_INPUT,
  );
  assert.equal(parsed.openaiModelId, DEFAULT_OPENAI_VS_CLAUDE_INPUT.openaiModelId);
  assert.equal(parsed.dailyRequests, DEFAULT_OPENAI_VS_CLAUDE_INPUT.dailyRequests);
});

test("3. AI Voice Agent engine handles defaults, zero calls, and malformed URL params", () => {
  const normal = calculateVoiceAgentCost(DEFAULT_VOICE_AGENT_INPUT);
  assertFiniteNonNegative(normal.monthlyTotal, "voice.monthlyTotal");
  assert.equal(normal.layers.length, 5);
  assert.ok(normal.costPerMinute > 0.05 && normal.costPerMinute < 0.2);

  const zero = calculateVoiceAgentCost({
    ...DEFAULT_VOICE_AGENT_INPUT,
    monthlyCalls: 0,
  });
  assert.equal(zero.monthlyTotal, 0);
  assert.equal(zero.totalMinutes, 0);

  const parsed = parseQueryParams(
    new URLSearchParams("monthlyCalls=-100&avgCallMinutes=99999&ttsId=invalid"),
    voiceAgentQuerySchema,
    DEFAULT_VOICE_AGENT_INPUT,
  );
  assert.equal(parsed.monthlyCalls, 0);
  assert.equal(parsed.avgCallMinutes, 120);
  assert.equal(parsed.ttsId, DEFAULT_VOICE_AGENT_INPUT.ttsId);
});

test("4. RAG & Vector Database engine handles defaults, zero vectors, and malformed URL params", () => {
  const normal = calculateVectorDbCost(DEFAULT_VECTOR_DB_INPUT);
  assert.equal(normal.providers.length, 4);
  assert.ok(normal.rawStorageGb > 5 && normal.rawStorageGb < 7);
  assertFiniteNonNegative(normal.cheapestProvider.monthlyTotal, "cheapest");

  const zero = calculateVectorDbCost({
    ...DEFAULT_VECTOR_DB_INPUT,
    vectorCount: 0,
    monthlyQueries: 0,
    monthlyUpserts: 0,
  });
  assert.equal(zero.rawStorageGb, 0);
  assert.equal(zero.cheapestProvider.monthlyTotal, 0);

  const parsed = parseQueryParams(
    new URLSearchParams("vectorCount=999999999999&dimensions=9999"),
    vectorDbQuerySchema,
    DEFAULT_VECTOR_DB_INPUT,
  );
  assert.equal(parsed.vectorCount, 100_000_000);
  assert.equal(parsed.dimensions, DEFAULT_VECTOR_DB_INPUT.dimensions);
});

test("5. LLM Prompt Caching engine handles defaults, zero traffic, and malformed URL params", () => {
  const normal = calculatePromptCachingSavings(DEFAULT_PROMPT_CACHING_INPUT);
  assert.equal(normal.isNetPositive, true);
  assert.ok(normal.monthlySavings > 1000);
  assert.ok(normal.breakEvenRequestsPerHour >= 1);

  const zero = calculatePromptCachingSavings({
    ...DEFAULT_PROMPT_CACHING_INPUT,
    requestsPerHour: 0,
  });
  assert.equal(zero.uncachedMonthlyTotal, 0);
  assert.equal(zero.cachedMonthlyTotal, 0);

  const parsed = parseQueryParams(
    new URLSearchParams("sharedPrefixTokens=5&cacheHitPercent=500&modelId=xss"),
    promptCachingQuerySchema,
    DEFAULT_PROMPT_CACHING_INPUT,
  );
  assert.equal(parsed.sharedPrefixTokens, 1_024);
  assert.equal(parsed.cacheHitPercent, 99);
  assert.equal(parsed.modelId, DEFAULT_PROMPT_CACHING_INPUT.modelId);
});

test("6. Every Batch-1 calculator guide meets the >= 800-word anti-thin-content rule", () => {
  assert.equal(AI_BATCH_1_CALCULATORS.length, 5);

  for (const calc of AI_BATCH_1_CALCULATORS) {
    const parts: string[] = [
      calc.title,
      calc.summary,
      ...calc.guideSections.flatMap((section) => [
        section.heading,
        ...section.paragraphs,
        ...(section.bullets ?? []),
      ]),
      ...calc.benchmarks.flatMap((b) => [b.provider, b.tier, b.rate, b.notes]),
      ...calc.faqs.flatMap((f) => [f.question, f.answer]),
    ];

    const totalWords = countWords(parts.join(" "));
    assert.ok(
      totalWords >= 800,
      `Calculator "${calc.slug}" has only ${totalWords} words (minimum 800 required)`,
    );
    assert.ok(
      calc.faqs.length >= 5,
      `Calculator "${calc.slug}" must have at least 5 FAQs`,
    );
    assert.ok(
      calc.metaTitle.length <= 60,
      `Calculator "${calc.slug}" metaTitle is ${calc.metaTitle.length} chars (max 60)`,
    );
  }
});
