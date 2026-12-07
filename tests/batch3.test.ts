import assert from "node:assert/strict";
import test from "node:test";
import { BATCH_3_CALCULATORS } from "../src/data/guides/batch-3";
import {
  DEFAULT_SAAS_CHURN_INPUT,
  calculateSaasChurn,
  saasChurnQuerySchema,
} from "../src/lib/calculators/saas-churn-mrr";
import {
  DEFAULT_FREELANCE_RATE_INPUT,
  calculateFreelanceRate,
  freelanceRateQuerySchema,
} from "../src/lib/calculators/freelance-developer-rate";
import {
  DEFAULT_COLD_EMAIL_INPUT,
  calculateColdEmailCost,
  coldEmailQuerySchema,
} from "../src/lib/calculators/cold-email-infrastructure";
import {
  DEFAULT_SHOPIFY_MARGIN_INPUT,
  calculateShopifyMargin,
  shopifyMarginQuerySchema,
} from "../src/lib/calculators/shopify-profit-margin";
import {
  DEFAULT_CLOUD_RI_INPUT,
  calculateCloudRiSavings,
  cloudRiQuerySchema,
} from "../src/lib/calculators/cloud-reserved-instance-savings";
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

test("16. SaaS Churn & MRR engine handles defaults, zero churn, and bounds", () => {
  const normal = calculateSaasChurn(DEFAULT_SAAS_CHURN_INPUT);
  assertFiniteNonNegative(normal.cumulativeRevenueLostToChurn, "lostToChurn");
  assert.equal(normal.annualizedChurnPercent, 46);
  assert.equal(normal.avgCustomerLifetimeMonths, 20);

  const zero = calculateSaasChurn({
    ...DEFAULT_SAAS_CHURN_INPUT,
    monthlyChurnPercent: 0,
  });
  assert.equal(zero.cumulativeRevenueLostToChurn, 0);

  const parsed = parseQueryParams(
    new URLSearchParams("startingMrrUsd=-100&monthlyChurnPercent=99"),
    saasChurnQuerySchema,
    DEFAULT_SAAS_CHURN_INPUT,
  );
  assert.equal(parsed.startingMrrUsd, 0);
  assert.equal(parsed.monthlyChurnPercent, 50);
});

test("17. Freelance Developer Rate engine handles defaults and bounds", () => {
  const normal = calculateFreelanceRate(DEFAULT_FREELANCE_RATE_INPUT);
  assert.equal(normal.billableHoursPerYear, 1_344);
  assert.ok(normal.minimumHourlyRateUsd > 150 && normal.minimumHourlyRateUsd < 170);

  const parsed = parseQueryParams(
    new URLSearchParams("billableHoursPerWeek=0&vacationWeeksPerYear=99"),
    freelanceRateQuerySchema,
    DEFAULT_FREELANCE_RATE_INPUT,
  );
  assert.equal(parsed.billableHoursPerWeek, 5);
  assert.equal(parsed.vacationWeeksPerYear, 26);
});

test("18. Cold Email Infrastructure engine handles defaults, zero volume, and bounds", () => {
  const normal = calculateColdEmailCost(DEFAULT_COLD_EMAIL_INPUT);
  assert.equal(normal.requiredInboxes, 29);
  assert.equal(normal.requiredDomains, 10);
  assertFiniteNonNegative(normal.monthlyTotalUsd, "coldEmail.monthlyTotalUsd");

  const zero = calculateColdEmailCost({
    ...DEFAULT_COLD_EMAIL_INPUT,
    dailySendVolume: 0,
  });
  assert.equal(zero.requiredInboxes, 0);
  assert.equal(zero.requiredDomains, 0);

  const parsed = parseQueryParams(
    new URLSearchParams("mailboxProvider=bad&emailsPerInboxPerDay=2"),
    coldEmailQuerySchema,
    DEFAULT_COLD_EMAIL_INPUT,
  );
  assert.equal(parsed.mailboxProvider, DEFAULT_COLD_EMAIL_INPUT.mailboxProvider);
  assert.equal(parsed.emailsPerInboxPerDay, 10);
});

test("19. Shopify Net Profit Margin engine handles defaults, ROAS, and bounds", () => {
  const normal = calculateShopifyMargin(DEFAULT_SHOPIFY_MARGIN_INPUT);
  assert.ok(normal.netProfitPerOrder > 15);
  assert.ok(normal.actualRoas > normal.breakEvenRoas);

  const parsed = parseQueryParams(
    new URLSearchParams("shopifyPlan=invalid&returnRatePercent=99"),
    shopifyMarginQuerySchema,
    DEFAULT_SHOPIFY_MARGIN_INPUT,
  );
  assert.equal(parsed.shopifyPlan, DEFAULT_SHOPIFY_MARGIN_INPUT.shopifyPlan);
  assert.equal(parsed.returnRatePercent, 50);
});

test("20. Cloud FinOps RI Savings engine handles defaults, utilization waste, and bounds", () => {
  const normal = calculateCloudRiSavings(DEFAULT_CLOUD_RI_INPUT);
  assert.ok(normal.annualNetSavings > 40_000);
  assert.equal(normal.breakEvenUtilizationPercent, 64);

  const underUtilized = calculateCloudRiSavings({
    ...DEFAULT_CLOUD_RI_INPUT,
    utilizationPercent: 50,
  });
  assert.ok(underUtilized.annualNetSavings < 0);

  const parsed = parseQueryParams(
    new URLSearchParams("commitmentTerm=bad&coveragePercent=200&utilizationPercent=1"),
    cloudRiQuerySchema,
    DEFAULT_CLOUD_RI_INPUT,
  );
  assert.equal(parsed.commitmentTerm, DEFAULT_CLOUD_RI_INPUT.commitmentTerm);
  assert.equal(parsed.coveragePercent, 100);
  assert.equal(parsed.utilizationPercent, 10);
});

test("Batch 3 anti-thin-content check: >= 800 words, >= 5 FAQs, <= 60 char metaTitle", () => {
  assert.equal(BATCH_3_CALCULATORS.length, 5);

  for (const calc of BATCH_3_CALCULATORS) {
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
