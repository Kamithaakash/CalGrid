import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import {
  getCalculatorsByCategory,
  getPublishedCalculators,
  type CategoryMeta,
} from "@/data/calculators";
import { buildBreadcrumbSchema, serializeJsonLd } from "@/lib/schema";

export interface CategoryHubViewProps {
  category: CategoryMeta;
}

export function CategoryHubView({ category }: CategoryHubViewProps) {
  const calculators = getCalculatorsByCategory(category.slug);
  const featuredFallback =
    calculators.length === 0 ? getPublishedCalculators() : [];

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Calculators", path: "/calculators" },
    { name: category.name, path: `/calculators/${category.slug}` },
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
        <Link href="/calculators" className="hover:text-blue-600">
          Calculators
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
        <span className="font-medium text-slate-900">{category.shortName}</span>
      </nav>

      <header className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {category.name}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          {category.intro}
        </p>
      </header>

      {calculators.length > 0 ? (
        <section aria-label={`${category.shortName} calculators`} className="mt-10">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {calculators.map((calc) => (
              <Link
                key={calc.slug}
                href={`/calculators/${calc.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:border-blue-300 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <div>
                  <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                    {calc.updatedLabel}
                  </span>
                  <h2 className="mt-3 text-lg font-semibold text-slate-900 group-hover:text-blue-700">
                    {calc.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {calc.summary}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-blue-600">
                  Open calculator
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : (
        <section className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-slate-900">
            New {category.shortName} Calculators Launching in Our Next Release
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            We are currently finalizing verified 2026 pricing datasets and
            technical guides for this category. In the meantime, explore our live
            AI API &amp; LLM cost calculators below.
          </p>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredFallback.map((calc) => (
              <Link
                key={calc.slug}
                href={`/calculators/${calc.slug}`}
                className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-blue-300"
              >
                <p className="font-semibold text-slate-900">{calc.shortTitle}</p>
                <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                  {calc.summary}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
