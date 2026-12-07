import assert from "node:assert/strict";
import test from "node:test";
import { BATCH_2A_CALCULATORS } from "../src/data/guides/batch-2a";
import {
  DEFAULT_IMAGE_VIDEO_INPUT,
  calculateImageVideoApiCost,
  imageVideoQuerySchema,
} from "../src/lib/calculators/ai-image-video-api-cost";
import {
  DEFAULT_GPU_VS_API_INPUT,
  calculateGpuVsApi,
  gpuVsApiQuerySchema,
} from "../src/lib/calculators/self-hosted-llm-gpu-vs-api";
import {
  DEFAULT_WORKERS_VS_LAMBDA_INPUT,
  calculateWorkersVsLambda,
  workersVsLambdaQuerySchema,
} from "../src/lib/calculators/cloudflare-workers-vs-aws-lambda";
import {
  DEFAULT_VERCEL_OVERAGE_INPUT,
  calculateVercelOverage,
  vercelOverageQuerySchema,
} from "../src/lib/calculators/vercel-bandwidth-overage";
import {
  DEFAULT_NEON_VS_SUPABASE_INPUT,
  calculateNeonVsSupabase,
  neonVsSupabaseQuerySchema,
} from "../src/lib/calculators/neon-vs-supabase-pricing";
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

test("6. AI Image & Video API engine handles defaults, zero, and malformed URL params", () => {
  const normal = calculateImageVideoApiCost(DEFAULT_IMAGE_VIDEO_INPUT);
  assertFiniteNonNegative(normal.monthlyTotal, "imageVideo.monthlyTotal");
  assert.equal(normal.monthlyTotal, 630);

  const zero = calculateImageVideoApiCost({
    ...DEFAULT_IMAGE_VIDEO_INPUT,
    monthlyImages: 0,
    monthlyVideos: 0,
  });
  assert.equal(zero.monthlyTotal, 0);

  const parsed = parseQueryParams(
    new URLSearchParams("imageModelId=<xss>&monthlyImages=-10&retryOverheadPercent=999"),
    imageVideoQuerySchema,
    DEFAULT_IMAGE_VIDEO_INPUT,
  );
  assert.equal(parsed.imageModelId, DEFAULT_IMAGE_VIDEO_INPUT.imageModelId);
  assert.equal(parsed.monthlyImages, 0);
  assert.equal(parsed.retryOverheadPercent, 200);
});

test("7. Self-Hosted GPU vs. Cloud API engine handles defaults, zero tokens, and bounds", () => {
  const normal = calculateGpuVsApi(DEFAULT_GPU_VS_API_INPUT);
  assertFiniteNonNegative(normal.gpuTotalMonthly, "gpuTotalMonthly");
  assertFiniteNonNegative(normal.cloudApiMonthly, "cloudApiMonthly");
  assert.equal(normal.cheaperOption, "Cloud API");

  const zero = calculateGpuVsApi({
    ...DEFAULT_GPU_VS_API_INPUT,
    monthlyInputMillions: 0,
    monthlyOutputMillions: 0,
  });
  assert.equal(zero.cloudApiMonthly, 0);

  const parsed = parseQueryParams(
    new URLSearchParams("gpuId=invalid&gpuCount=0&activeHoursPerDay=99"),
    gpuVsApiQuerySchema,
    DEFAULT_GPU_VS_API_INPUT,
  );
  assert.equal(parsed.gpuId, DEFAULT_GPU_VS_API_INPUT.gpuId);
  assert.equal(parsed.gpuCount, 1);
  assert.equal(parsed.activeHoursPerDay, 24);
});

test("8. Cloudflare Workers vs. AWS Lambda engine handles defaults, zero, and bounds", () => {
  const normal = calculateWorkersVsLambda(DEFAULT_WORKERS_VS_LAMBDA_INPUT);
  assertFiniteNonNegative(normal.workersTotal, "workersTotal");
  assertFiniteNonNegative(normal.lambdaTotal, "lambdaTotal");
  assert.equal(normal.cheaperProvider, "Cloudflare Workers");

  const zero = calculateWorkersVsLambda({
    ...DEFAULT_WORKERS_VS_LAMBDA_INPUT,
    monthlyRequestsMillions: 0,
    monthlyEgressGb: 0,
  });
  assert.equal(zero.workersTotal, 0);
  assert.equal(zero.lambdaTotal, 0);

  const parsed = parseQueryParams(
    new URLSearchParams("monthlyRequestsMillions=-50&includeApiGateway=0"),
    workersVsLambdaQuerySchema,
    DEFAULT_WORKERS_VS_LAMBDA_INPUT,
  );
  assert.equal(parsed.monthlyRequestsMillions, 0);
  assert.equal(parsed.includeApiGateway, false);
});

test("9. Vercel Bandwidth Overage engine handles defaults, within-limits, and bounds", () => {
  const normal = calculateVercelOverage(DEFAULT_VERCEL_OVERAGE_INPUT);
  assertFiniteNonNegative(normal.monthlyTotal, "vercel.monthlyTotal");
  assert.ok(normal.totalOverageCost > 300);

  const within = calculateVercelOverage({
    teamSeats: 1,
    monthlyBandwidthGb: 500,
    monthlyEdgeRequestsMillions: 5,
    monthlyFunctionGbHours: 100,
    monthlyImageTransformationsK: 2,
  });
  assert.equal(within.totalOverageCost, 0);
  assert.equal(within.monthlyTotal, 20);

  const parsed = parseQueryParams(
    new URLSearchParams("teamSeats=0&monthlyBandwidthGb=999999999"),
    vercelOverageQuerySchema,
    DEFAULT_VERCEL_OVERAGE_INPUT,
  );
  assert.equal(parsed.teamSeats, 1);
  assert.equal(parsed.monthlyBandwidthGb, 500_000);
});

test("10. Neon vs. Supabase Postgres engine handles defaults, zero storage, and bounds", () => {
  const normal = calculateNeonVsSupabase(DEFAULT_NEON_VS_SUPABASE_INPUT);
  assertFiniteNonNegative(normal.neonTotal, "neonTotal");
  assertFiniteNonNegative(normal.supabaseTotal, "supabaseTotal");
  assert.equal(normal.cheaperProvider, "Supabase");

  const parsed = parseQueryParams(
    new URLSearchParams("supabaseComputeTier=bad&storageGb=-10&neonBranches=0"),
    neonVsSupabaseQuerySchema,
    DEFAULT_NEON_VS_SUPABASE_INPUT,
  );
  assert.equal(
    parsed.supabaseComputeTier,
    DEFAULT_NEON_VS_SUPABASE_INPUT.supabaseComputeTier,
  );
  assert.equal(parsed.storageGb, 0);
  assert.equal(parsed.neonBranches, 1);
});

test("Batch 2A anti-thin-content check: >= 800 words, >= 5 FAQs, <= 60 char metaTitle", () => {
  assert.equal(BATCH_2A_CALCULATORS.length, 5);

  for (const calc of BATCH_2A_CALCULATORS) {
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
