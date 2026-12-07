import { PRICING_LAST_UPDATED_ISO, PRICING_UPDATED_BADGE } from "./pricing-rates";
import { AI_BATCH_1_CALCULATORS } from "./guides/ai-batch-1";
import { BATCH_2A_CALCULATORS } from "./guides/batch-2a";
import { BATCH_2B_CALCULATORS } from "./guides/batch-2b";
import { BATCH_3_CALCULATORS } from "./guides/batch-3";

export type CalculatorCategorySlug = "ai" | "cloud" | "saas";

export interface CategoryMeta {
  slug: CalculatorCategorySlug;
  name: string;
  shortName: string;
  metaTitle: string;
  metaDescription: string;
  intro: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface BenchmarkRow {
  provider: string;
  tier: string;
  rate: string;
  notes: string;
}

export interface GuideSection {
  heading: string;
  paragraphs: readonly string[];
  formula?: string;
  bullets?: readonly string[];
}

export interface CalculatorMeta {
  slug: string;
  category: CalculatorCategorySlug;
  title: string;
  shortTitle: string;
  metaTitle: string;
  metaDescription: string;
  summary: string;
  updatedLabel: string;
  lastModified: string;
  priority: number;
  /** Only published calculators are generated in SSG routes and sitemap.xml */
  published: boolean;
  relatedSlugs: readonly string[];
  benchmarks: readonly BenchmarkRow[];
  guideSections: readonly GuideSection[];
  faqs: readonly FaqItem[];
}

export const CATEGORIES: readonly CategoryMeta[] = [
  {
    slug: "ai",
    name: "AI API & LLM Token Calculators",
    shortName: "AI APIs",
    metaTitle: "AI API & LLM Cost Calculators (2026 Pricing)",
    metaDescription:
      "Compare Gemini, OpenAI, and Claude API pricing, voice agent per-minute costs, RAG vector database bills, and LLM prompt caching ROI.",
    intro:
      "Model real-world AI API spending before you ship. Every tool below uses current 2026 USD token and compute rates, runs 100% locally in your browser, and generates shareable scenario links for engineering and finance reviews.",
  },
  {
    slug: "cloud",
    name: "Cloud & Serverless Infrastructure Calculators",
    shortName: "Cloud",
    metaTitle: "Cloud & Serverless Cost Calculators (2026 Benchmarks)",
    metaDescription:
      "Estimate Cloudflare Workers vs. AWS Lambda, Vercel bandwidth overages, Serverless Postgres, and S3 vs. R2 storage egress bills.",
    intro:
      "Forecast cloud infrastructure bills across edge compute, object storage, serverless Postgres, and bandwidth egress before unexpected overages hit production.",
  },
  {
    slug: "saas",
    name: "SaaS & Agency Unit Economics Calculators",
    shortName: "SaaS",
    metaTitle: "SaaS & Agency Unit Economics Calculators",
    metaDescription:
      "Calculate AI SaaS gross margins, Stripe payment processing fees, MRR churn impact, and freelance developer retainer rates in USD.",
    intro:
      "Stress-test your SaaS pricing tiers, payment processing fees, churn sensitivity, and gross margins with deterministic, zero-signup financial estimators.",
  },
] as const;

/**
 * Master Strategy/Registry catalog of all 20 launch calculators:
 * AI (#1-7), Cloud (#8-13), and SaaS (#14-20).
 */
export const CALCULATORS: readonly CalculatorMeta[] = [
  ...AI_BATCH_1_CALCULATORS,
  ...BATCH_2A_CALCULATORS,
  ...BATCH_2B_CALCULATORS,
  ...BATCH_3_CALCULATORS,
];

/**
 * Policy & directory routes currently live on the site.
 * Expanded automatically as routes are added so sitemap.xml never lists 404s.
 */
export const PUBLISHED_STATIC_ROUTES: readonly {
  path: string;
  priority: number;
  changeFrequency: "weekly" | "monthly";
}[] = [
  { path: "/", priority: 1.0, changeFrequency: "weekly" },
  { path: "/calculators", priority: 0.9, changeFrequency: "weekly" },
  { path: "/calculators/ai", priority: 0.85, changeFrequency: "weekly" },
  { path: "/calculators/cloud", priority: 0.85, changeFrequency: "weekly" },
  { path: "/calculators/saas", priority: 0.85, changeFrequency: "weekly" },
  { path: "/about", priority: 0.5, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.5, changeFrequency: "monthly" },
  { path: "/privacy-policy", priority: 0.4, changeFrequency: "monthly" },
  { path: "/terms", priority: 0.4, changeFrequency: "monthly" },
];

export const DEFAULT_UPDATED_LABEL = PRICING_UPDATED_BADGE;
export const DEFAULT_LAST_MODIFIED = PRICING_LAST_UPDATED_ISO;

export function getAllCategories(): readonly CategoryMeta[] {
  return CATEGORIES;
}

export function getCategoryBySlug(slug: string): CategoryMeta | undefined {
  return CATEGORIES.find((category) => category.slug === slug);
}

export function getPublishedCalculators(): readonly CalculatorMeta[] {
  return CALCULATORS.filter((calc) => calc.published);
}

export function getCalculatorsByCategory(
  category: CalculatorCategorySlug,
): readonly CalculatorMeta[] {
  return CALCULATORS.filter(
    (calc) => calc.published && calc.category === category,
  );
}

export function getCalculatorBySlug(slug: string): CalculatorMeta | undefined {
  return CALCULATORS.find((calc) => calc.published && calc.slug === slug);
}

export function getRelatedCalculators(
  calculator: CalculatorMeta,
  limit = 4,
): readonly CalculatorMeta[] {
  const published = getPublishedCalculators();
  const bySlug = new Map(published.map((item) => [item.slug, item]));

  const explicit = calculator.relatedSlugs
    .map((slug) => bySlug.get(slug))
    .filter(
      (item): item is CalculatorMeta =>
        item !== undefined && item.slug !== calculator.slug,
    );

  if (explicit.length >= limit) {
    return explicit.slice(0, limit);
  }

  const sameCategoryFallback = published.filter(
    (item) =>
      item.slug !== calculator.slug &&
      item.category === calculator.category &&
      !explicit.some((existing) => existing.slug === item.slug),
  );

  return [...explicit, ...sameCategoryFallback].slice(0, limit);
}
