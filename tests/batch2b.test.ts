import assert from "node:assert/strict";
import test from "node:test";
import { BATCH_2B_CALCULATORS } from "../src/data/guides/batch-2b";
import {
  DEFAULT_S3_VS_R2_INPUT,
  calculateS3VsR2,
  s3VsR2QuerySchema,
} from "../src/lib/calculators/aws-s3-vs-cloudflare-r2";
import {
  DEFAULT_VIDEO_STREAMING_INPUT,
  calculateVideoStreamingCost,
  videoStreamingQuerySchema,
} from "../src/lib/calculators/video-streaming-bandwidth";
import {
  DEFAULT_K8S_VS_PAAS_INPUT,
  calculateK8sVsPaas,
  k8sVsPaasQuerySchema,
} from "../src/lib/calculators/kubernetes-vs-paas-cost";
import {
  DEFAULT_AI_SAAS_MARGIN_INPUT,
  calculateAiSaasMargin,
  aiSaasMarginQuerySchema,
} from "../src/lib/calculators/ai-saas-gross-margin";
import {
  DEFAULT_STRIPE_FEE_INPUT,
  calculateStripeFee,
  stripeFeeQuerySchema,
} from "../src/lib/calculators/stripe-fee";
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

test("11. S3 vs. Cloudflare R2 engine handles defaults, zero, and bounds", () => {
  const normal = calculateS3VsR2(DEFAULT_S3_VS_R2_INPUT);
  assertFiniteNonNegative(normal.s3Total, "s3Total");
  assertFiniteNonNegative(normal.r2Total, "r2Total");
  assert.equal(normal.cheaperProvider, "Cloudflare R2");
  assert.equal(normal.r2EgressCost, 0);

  const parsed = parseQueryParams(
    new URLSearchParams("storageGb=-10&monthlyEgressGb=99999999"),
    s3VsR2QuerySchema,
    DEFAULT_S3_VS_R2_INPUT,
  );
  assert.equal(parsed.storageGb, 0);
  assert.equal(parsed.monthlyEgressGb, 1_000_000);
});

test("12. Video Streaming Bandwidth engine handles defaults, zero, and bounds", () => {
  const normal = calculateVideoStreamingCost(DEFAULT_VIDEO_STREAMING_INPUT);
  assert.equal(normal.providers.length, 3);
  assert.equal(normal.cheapestProvider.id, "cloudflareStream");

  const zero = calculateVideoStreamingCost({
    storedVideoMinutes: 0,
    monthlyWatchedMinutes: 0,
    newMinutesUploadedMonthly: 0,
    avgBitrateMbps: 5,
  });
  assert.equal(zero.cheapestProvider.monthlyTotal, 0);

  const parsed = parseQueryParams(
    new URLSearchParams("avgBitrateMbps=999&storedVideoMinutes=-5"),
    videoStreamingQuerySchema,
    DEFAULT_VIDEO_STREAMING_INPUT,
  );
  assert.equal(parsed.avgBitrateMbps, 50);
  assert.equal(parsed.storedVideoMinutes, 0);
});

test("13. Kubernetes vs. Managed PaaS engine handles defaults and zero ops", () => {
  const normal = calculateK8sVsPaas(DEFAULT_K8S_VS_PAAS_INPUT);
  assert.equal(normal.platforms.length, 3);
  assert.equal(normal.cheapestAllIn.id, "railway");

  const parsed = parseQueryParams(
    new URLSearchParams("totalVcpus=0&devopsHoursPerMonth=-10"),
    k8sVsPaasQuerySchema,
    DEFAULT_K8S_VS_PAAS_INPUT,
  );
  assert.equal(parsed.totalVcpus, 1);
  assert.equal(parsed.devopsHoursPerMonth, 0);
});

test("14. AI SaaS Gross Margin engine handles defaults, zero users, and bounds", () => {
  const normal = calculateAiSaasMargin(DEFAULT_AI_SAAS_MARGIN_INPUT);
  assert.equal(normal.mrr, 14_500);
  assert.ok(normal.grossMarginPercent > 80);
  assert.ok(normal.breakEvenRequestsPerUser > 1_000);

  const parsed = parseQueryParams(
    new URLSearchParams("modelId=<script>&subscriptionPriceUsd=-5"),
    aiSaasMarginQuerySchema,
    DEFAULT_AI_SAAS_MARGIN_INPUT,
  );
  assert.equal(parsed.modelId, DEFAULT_AI_SAAS_MARGIN_INPUT.modelId);
  assert.equal(parsed.subscriptionPriceUsd, 1);
});

test("15. Stripe Fee engine handles forward, reverse pass-through, and ACH $5 cap", () => {
  const normal = calculateStripeFee(DEFAULT_STRIPE_FEE_INPUT);
  assert.equal(normal.stripeFeeUsd, 3.2);
  assert.equal(normal.netPayoutUsd, 96.8);
  assert.equal(normal.chargeToReceiveExactUsd, 103.3);

  const achCap = calculateStripeFee({
    amountUsd: 2_500,
    cardType: "stripeAch",
    includeStripeBilling: false,
    monthlyTransactions: 10,
  });
  assert.equal(achCap.stripeFeeUsd, 5);
  assert.equal(achCap.chargeToReceiveExactUsd, 2_505);

  const parsed = parseQueryParams(
    new URLSearchParams("cardType=bad&amountUsd=-100&includeStripeBilling=1"),
    stripeFeeQuerySchema,
    DEFAULT_STRIPE_FEE_INPUT,
  );
  assert.equal(parsed.cardType, DEFAULT_STRIPE_FEE_INPUT.cardType);
  assert.equal(parsed.amountUsd, 0);
  assert.equal(parsed.includeStripeBilling, true);
});

test("Batch 2B anti-thin-content check: >= 800 words, >= 5 FAQs, <= 60 char metaTitle", () => {
  assert.equal(BATCH_2B_CALCULATORS.length, 5);

  for (const calc of BATCH_2B_CALCULATORS) {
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
