import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Cpu, Cloud, TrendingUp } from "lucide-react";
import { getPublishedCalculators } from "@/data/calculators";
import { buildCanonicalUrl } from "@/lib/schema";

export const metadata: Metadata = {
  title: "CalcGrid — Free AI API, Cloud & SaaS Cost Calculators",
  description:
    "Fast, privacy-first calculators for Gemini, OpenAI, Claude API pricing, AI voice agents, RAG vector databases, and SaaS unit economics. Updated for 2026.",
  alternates: {
    canonical: buildCanonicalUrl("/"),
  },
};

const CATEGORIES = [
  {
    href: "/calculators/ai",
    title: "AI API & LLM Token Calculators",
    description:
      "Compare Gemini, OpenAI, and Claude API bills, prompt caching savings, RAG vector database costs, and voice agent pricing.",
    icon: Cpu,
  },
  {
    href: "/calculators/cloud",
    title: "Cloud & Serverless Infrastructure",
    description:
      "Estimate Cloudflare Workers vs. AWS Lambda, Vercel bandwidth overages, Serverless Postgres, and S3 vs. R2 storage egress.",
    icon: Cloud,
  },
  {
    href: "/calculators/saas",
    title: "SaaS & Agency Unit Economics",
    description:
      "Model AI wrapper gross margins, Stripe payment gateway fees, MRR churn impact, and freelance developer retainer rates.",
    icon: TrendingUp,
  },
] as const;

export default function HomePage() {
  const allCalculators = getPublishedCalculators();
  const featuredCalculators = allCalculators.slice(0, 6);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-16">
      <section className="max-w-3xl">
        <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          Updated Dec 2026 Pricing Benchmarks
        </span>
        <h1 className="mt-3.5 text-3xl font-bold tracking-tight text-slate-900 sm:mt-4 sm:text-5xl">
          Fast, transparent cost calculators for AI, Cloud, and SaaS teams.
        </h1>
        <p className="mt-3.5 text-base leading-relaxed text-slate-600 sm:mt-4 sm:text-lg">
          Estimate real-world API bills, cloud infrastructure spend, and SaaS
          unit economics in seconds. Every calculator runs 100% locally in your
          browser with shareable URL scenarios and zero signup.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link
            href="/calculators/ai"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 sm:w-auto sm:py-2.5"
          >
            Explore AI API Calculators
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/calculators"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 sm:w-auto sm:py-2.5"
          >
            View All Tools ({allCalculators.length})
          </Link>
        </div>
      </section>

      {/* Flagship Calculators */}
      <section aria-label="Popular flagship calculators" className="mt-14">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-slate-900">
            Flagship AI Cost Calculators
          </h2>
          <Link
            href="/calculators"
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            See all &rarr;
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featuredCalculators.map((calc) => (
            <Link
              key={calc.slug}
              href={`/calculators/${calc.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-blue-300 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <div>
                <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                  {calc.updatedLabel}
                </span>
                <h3 className="mt-2.5 text-base font-semibold text-slate-900 group-hover:text-blue-700">
                  {calc.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {calc.summary}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-600">
                Calculate now
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Category Hubs */}
      <section aria-label="Calculator categories" className="mt-14">
        <h2 className="text-xl font-bold text-slate-900">
          Explore by Category
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-3">
          {CATEGORIES.map((category) => {
            const Icon = category.icon;
            return (
              <Link
                key={category.href}
                href={category.href}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/60 p-6 transition-all hover:border-blue-300 hover:bg-white hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-slate-900 group-hover:text-blue-700">
                    {category.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {category.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-blue-600">
                  Open hub
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
