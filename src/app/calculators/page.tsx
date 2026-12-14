import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { getAllCategories, getPublishedCalculators } from "@/data/calculators";
import {
  buildBreadcrumbSchema,
  buildCanonicalUrl,
  serializeJsonLd,
} from "@/lib/schema";

export const metadata: Metadata = {
  title: "All Calculators Directory (AI, Cloud & SaaS)",
  description:
    "Browse every free, client-side AI API, cloud infrastructure, and SaaS unit economics calculator on CalcGrid.site with 2026 USD pricing benchmarks.",
  alternates: {
    canonical: buildCanonicalUrl("/calculators"),
  },
};

export default function AllCalculatorsPage() {
  const categories = getAllCategories();
  const published = getPublishedCalculators();

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "All Calculators", path: "/calculators" },
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />

      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs text-slate-600">
        <Link href="/" className="hover:text-blue-600">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
        <span className="font-medium text-slate-900">All Calculators</span>
      </nav>

      <header className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          All CalcGrid Calculators
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Every estimator on CalcGrid runs 100% in your browser using current
          2026 USD pricing rates, transparent formulas, and shareable scenario
          links.
        </p>
      </header>

      <section
        aria-label="Category hubs"
        className="no-scrollbar -mx-4 mt-6 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:mt-8 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
      >
        {categories.map((cat) => (
          <Link
            key={cat.slug}
            href={`/calculators/${cat.slug}`}
            className="inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-800 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          >
            {cat.name}
          </Link>
        ))}
      </section>

      <section aria-label="Published calculators" className="mt-10">
        <h2 className="text-lg font-semibold text-slate-900">
          Live Calculators ({published.length})
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {published.map((calc) => (
            <Link
              key={calc.slug}
              href={`/calculators/${calc.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:border-blue-300 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-700">
                    {calc.category}
                  </span>
                  <span className="text-xs text-slate-500">
                    {calc.updatedLabel}
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-semibold text-slate-900 group-hover:text-blue-700">
                  {calc.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {calc.summary}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-blue-600">
                Launch calculator
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
